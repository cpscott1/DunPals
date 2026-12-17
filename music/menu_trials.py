"""Three isolated title auditions. Run locally with the same key prompt as the regional cues."""
import lyria, subprocess
from pathlib import Path

root=Path(__file__).resolve().parent.parent
themes={
'menu_horizon': 'Beyond the Rift. Cinematic jazz in D Dorian at 96 BPM. Close felt grand piano states the motif with space between phrases. A warm bowed cello answers over upright bass and understated brushed drums. Open into soaring restrained string harmonies halfway, then return to the piano. Quiet courage before a journey.',
'menu_twilight': 'Sunspire After Hours. Sophisticated late-evening jazz fusion, 88 BPM. Worn electric piano with spacious ninth chords, round fingerstyle bass, soft syncopated rim clicks and a breathy tenor saxophone answering the motif in short phrases. A city glowing at twilight. Cool, curious, confident. Avoid lounge clichés and busy solos.',
'menu_beacon': 'The Last Beacon. Expansive modern orchestral adventure at 80 BPM. Begin with low cellos and a distant warm French horn carrying the motif over a deep soft synth pulse. Introduce a flowing viola counterline and understated low toms. Resolve into a luminous suspended chord. Mysterious and hopeful, no trailer hits or bombast.'
}
def main():
    pending=[name for name in themes if not (root/'audio/mp3'/f'{name}.mp3').exists()]
    if pending:
        print(f'DunPals menu auditions • {len(pending)} paid Lyria clips remaining. Original music stays unchanged.',flush=True)
        key=lyria.get_key()
        for name in pending:
            lyria.prompts[name]=themes[name]+' Original fantasy RPG menu instrumental. Shared melodic idea D4 F4 A4 E4, then a long G4. Mature, spacious production with human timing. No vocals, music boxes, mallets, bells, ukulele, toy sounds or bouncy nursery rhythms.'
            lyria.generate(name,True,key)
    print('Menu auditions ready. Compare with headphones at a comfortable volume.')
    subprocess.run(['open',str(root/'Menu-Auditions.html')],check=True)
if __name__=='__main__': main()
