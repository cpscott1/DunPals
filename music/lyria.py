"""Generate or edit DunPals music cues with Google's Lyria API (Lyria 4, 3.5, or 3 Clip)."""
import argparse, base64, getpass, json, os, re, sys
from pathlib import Path
from urllib import request, error

HERE = Path(__file__).resolve().parent
ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/interactions'
MODEL = 'lyria-4'
CLIP_MODEL = 'lyria-3-clip-preview'
VALID_MODELS = ('lyria-4', 'lyria-3.5', 'lyria-3-clip-preview')
AUDIO_MIMES = {'.mp3': 'audio/mp3', '.wav': 'audio/wav'}

sheet = (HERE / 'dunpals_22_cues_and_prompts.md').read_text()
sheet += '\n' + (HERE / 'regions.md').read_text()
prompts = {
    key.replace('battle_dice_*', 'battle_mix'): prompt
    for key, prompt in re.findall(r'^### [^\n]*?`([\w*]+)`.*?\n> (.+)$', sheet, re.M)
    if '[Insert' not in prompt
}


def extract(response, fmt='mp3'):
    for step in reversed(response.get('steps', [])):
        if step.get('type') != 'model_output':
            continue
        for part in reversed(step.get('content', [])):
            if part.get('type') == 'audio' and part.get('data'):
                data = base64.b64decode(part['data'], validate=True)
                if len(data) <= 10000:
                    continue
                if fmt == 'wav' and data.startswith(b'RIFF') and data[8:12] == b'WAVE':
                    return data
                if fmt == 'mp3' and (data.startswith(b'ID3') or (data[:1] == b'\xff' and data[1] & 224 == 224)):
                    return data
    raise ValueError(f'No usable {fmt.upper()} in response. Check the request in AI Studio before retrying.')


def extract_text(response):
    blocks = []
    for step in response.get('steps', []):
        if step.get('type') != 'model_output':
            continue
        for part in step.get('content', []):
            if part.get('type') == 'text' and part.get('text'):
                blocks.append(part['text'].strip())
    return '\n\n'.join(blocks)


def get_key():
    key = os.getenv('GEMINI_API_KEY') or os.getenv('GOOGLE_API_KEY')
    if not key and sys.stdin.isatty():
        key = getpass.getpass('Gemini API key (hidden, not saved): ').strip()
    if not key:
        sys.exit('No key supplied. No request sent.')
    return key


def resolve_prev_id(prev):
    if not prev:
        return None
    p = Path(prev)
    if p.is_file():
        meta = json.loads(p.read_text())
        if not meta.get('id'):
            sys.exit(f'No interaction "id" found in {p}.')
        return meta['id']
    return prev


def build_audio_ref(ref_path):
    p = Path(ref_path)
    if not p.is_file():
        sys.exit(f'Reference audio not found: {p}')
    mime = AUDIO_MIMES.get(p.suffix.lower())
    if not mime:
        sys.exit(f'Unsupported reference format "{p.suffix}". Use a purely instrumental .mp3 or .wav.')
    raw = p.read_bytes()
    if len(raw) > 14 * 1024 * 1024:
        sys.exit('Reference file exceeds ~14 MB inline limit. Compress to MP3 or upload via the Files API.')
    return {'type': 'audio', 'data': base64.b64encode(raw).decode('ascii'), 'mime_type': mime}


def generate(
    cue='title_theme',
    paid=False,
    key=None,
    *,
    model=MODEL,
    duration=None,
    fmt='mp3',
    ref=None,
    prev=None,
    custom_prompt=None,
    out_path=None,
):
    if model not in VALID_MODELS:
        sys.exit(f'Unknown model "{model}". Choose from: {", ".join(VALID_MODELS)}')
    if fmt == 'wav' and model == CLIP_MODEL:
        sys.exit('lyria-3-clip-preview only outputs MP3. Use lyria-4 or lyria-3.5 for WAV.')
    if ref and model != 'lyria-4':
        sys.exit('Instrumental audio references (--ref) require lyria-4.')
    if prev and model != 'lyria-4':
        sys.exit('Multi-turn editing (--prev) requires lyria-4.')

    if custom_prompt:
        prompt = custom_prompt.strip()
    else:
        if cue not in prompts:
            sys.exit(f'Unknown cue "{cue}". Use --prompt for custom text or pick a cue from the sheet.')
        default_dur = '30 seconds' if model == CLIP_MODEL else '90 seconds'
        dur_text = duration or default_dur
        prompt = f'{prompts[cue]} {dur_text}. Start on beat one, end at a loop boundary. No fade or spoken words.'
        if 'C major' in prompt:
            prompt += ' Signature motif C5 D5 E5 G5 A5 G5.'
        if 'A minor' in prompt:
            prompt += ' Signature motif A4 B4 C5 E5 F5 E5.'

    if out_path:
        out = Path(out_path)
        if not out.suffix:
            out = out.with_suffix('.' + fmt)
    else:
        stem = cue or 'custom_track'
        out = HERE.parent / 'audio' / fmt / f'{stem}.{fmt}'

    prev_id = resolve_prev_id(prev)
    payload = {'model': model}
    if ref:
        payload['input'] = [{'type': 'text', 'text': prompt}, build_audio_ref(ref)]
    else:
        payload['input'] = prompt
    if prev_id:
        payload['previous_interaction_id'] = prev_id
    if fmt == 'wav':
        payload['response_format'] = {'type': 'audio', 'mime_type': 'audio/wav'}

    print(f'Model:  {model} ({fmt.upper()})')
    if ref:
        print(f'Ref:    {ref}')
    if prev_id:
        print(f'Prev:   {prev_id}')
    print(f'Prompt: {prompt}')
    print(f'Output: {out}')

    if not paid:
        print('(Dry run — add --generate to send a paid request.)')
        return None
    if out.exists():
        sys.exit(f'Track exists at {out}. Move it or pass --out before generating another take.')

    key = key or get_key()
    out.parent.mkdir(parents=True, exist_ok=True)
    headers = {'Content-Type': 'application/json', 'x-goog-api-key': key}
    timeout = 180 if model == CLIP_MODEL else 300
    req = request.Request(ENDPOINT, json.dumps(payload).encode(), headers)

    try:
        with request.urlopen(req, timeout=timeout) as res:
            body = json.load(res)
            data = extract(body, fmt=fmt)
    except error.HTTPError as exc:
        detail = ''
        try:
            detail = exc.read().decode('utf-8', errors='replace')[:400]
        except Exception:
            pass
        if exc.code == 429:
            sys.exit('Google rate limit reached. Check quota and wait before rerunning. Saved tracks will be skipped.')
        sys.exit(f'Google returned HTTP {exc.code}. {detail or "Check key, billing, and model availability."}')
    except (ValueError, error.URLError, TimeoutError) as exc:
        sys.exit(str(exc))

    with out.open('xb') as f:
        f.write(data)

    interaction_id = body.get('id')
    song_plan = extract_text(body)
    if interaction_id or song_plan:
        meta_path = out.with_suffix('.meta.json')
        meta_path.write_text(
            json.dumps(
                {
                    'id': interaction_id,
                    'model': model,
                    'format': fmt,
                    'ref': str(ref) if ref else None,
                    'previous_interaction_id': prev_id,
                    'prompt': prompt,
                    'song_plan': song_plan,
                },
                indent=2,
            )
        )
        print(f'Saved metadata & song plan: {meta_path}')
        if interaction_id:
            print(f'Interaction ID (for --prev edits): {interaction_id}')
    print('Saved. Reload DunPals and turn Music on.')
    return out


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('cue', nargs='?', default='title_theme', help='Cue name from the prompt sheet (or omit with --prompt)')
    parser.add_argument('--model', choices=VALID_MODELS, default=MODEL, help='Lyria model (default: lyria-4)')
    parser.add_argument('--duration', help='Target length in prompt, e.g. "90 seconds" or "2 minutes"')
    parser.add_argument('--format', dest='fmt', choices=('mp3', 'wav'), default='mp3', help='Output audio format (default: mp3)')
    parser.add_argument('--ref', help='Purely instrumental .mp3 or .wav reference clip (Lyria 4 only)')
    parser.add_argument('--prev', help='Prior interaction ID or .meta.json path for multi-turn editing (Lyria 4 only)')
    parser.add_argument('--prompt', dest='custom_prompt', help='Custom prompt or edit instruction instead of the cue sheet')
    parser.add_argument('--out', dest='out_path', help='Custom output file path (avoids overwriting existing tracks)')
    parser.add_argument('--generate', action='store_true', help='Make one paid Lyria request ($0.10 for lyria-4)')
    args = parser.parse_args()
    generate(
        args.cue,
        args.generate,
        model=args.model,
        duration=args.duration,
        fmt=args.fmt,
        ref=args.ref,
        prev=args.prev,
        custom_prompt=args.custom_prompt,
        out_path=args.out_path,
    )


if __name__ == '__main__':
    main()
