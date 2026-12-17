"""Upgrade DunPals in-game music cues from 30s Lyria 3 clips to 48 kHz Lyria 4 tracks.

Usage:
  python3 music/upgrade_lyria4.py                          # Upgrade all 11 active in-game cues
  python3 music/upgrade_lyria4.py menu_horizon battle_mix  # Upgrade only selected cues
  python3 music/upgrade_lyria4.py --dry-run                # Preview prompts & cost with no API calls
"""
import argparse, shutil, sys
from pathlib import Path
import lyria

ACTIVE_CUES = [
    'menu_horizon',
    'overworld_day',
    'overworld_night',
    'bloomfall',
    'emberwatch',
    'astrarium',
    'frostveil',
    'classroom',
    'battle_mix',
    'boss_moss_warden',
    'boss_cuddle_crown',
]

DURATIONS = {
    'menu_horizon': '75 seconds',
    'overworld_day': '90 seconds',
    'overworld_night': '75 seconds',
    'bloomfall': '75 seconds',
    'emberwatch': '75 seconds',
    'astrarium': '75 seconds',
    'frostveil': '75 seconds',
    'classroom': '60 seconds',
    'battle_mix': '75 seconds',
    'boss_moss_warden': '75 seconds',
    'boss_cuddle_crown': '90 seconds',
}


def is_already_lyria4(mp3_path):
    meta = mp3_path.with_suffix('.meta.json')
    if not meta.exists():
        return False
    return '"lyria-4"' in meta.read_text()


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('cues', nargs='*', help='Specific cue names to upgrade (default: all 11 active cues)')
    parser.add_argument('--dry-run', action='store_true', help='Show prompts and cost estimate without calling the API')
    parser.add_argument('--force', action='store_true', help='Regenerate even if a Lyria 4 .meta.json already exists')
    args = parser.parse_args()

    cues = args.cues or ACTIVE_CUES
    unknown = [c for c in cues if c not in lyria.prompts]
    if unknown:
        sys.exit(f'Unknown cue(s): {", ".join(unknown)}')

    mp3_dir = lyria.HERE.parent / 'audio' / 'mp3'
    backup_dir = lyria.HERE.parent / 'audio' / 'mp3_lyria3_backup'
    pending = [c for c in cues if args.force or not is_already_lyria4(mp3_dir / f'{c}.mp3')]

    if not pending:
        print('All requested cues are already upgraded to Lyria 4. Pass --force to regenerate.')
        return

    print(f'DunPals • Lyria 4 Upgrade ({len(pending)} track{"s" if len(pending) != 1 else ""}): {", ".join(pending)}')
    print(f'Estimated cost: US ${len(pending) * 0.10:.2f} ($0.10/request, 48 kHz stereo MP3).')
    print(f'Existing 30-second Lyria 3 files will be backed up to: {backup_dir}')

    if args.dry_run:
        for cue in pending:
            print()
            lyria.generate(cue, paid=False, model='lyria-4', duration=DURATIONS.get(cue, '75 seconds'))
        return

    print('Press Control-C to cancel, or enter your Gemini API key to start.')
    key = lyria.get_key()
    backup_dir.mkdir(parents=True, exist_ok=True)

    for i, cue in enumerate(pending, 1):
        target = mp3_dir / f'{cue}.mp3'
        print(f'\n[{i}/{len(pending)}] Upgrading {cue}...')
        if target.exists():
            backup = backup_dir / target.name
            if not backup.exists():
                shutil.copy2(target, backup)
                print(f'Backed up old take -> {backup}')
            target.unlink()
        lyria.generate(
            cue,
            paid=True,
            key=key,
            model='lyria-4',
            duration=DURATIONS.get(cue, '75 seconds'),
        )

    print('\nLyria 4 upgrade complete! Reload DunPals to hear the new 48 kHz tracks.')


if __name__ == '__main__':
    main()
