"""Generate only missing exploration and workshop music with Lyria 4."""
import lyria

def main(cues=None):
    if cues is None: cues=['overworld_day','overworld_night','classroom']
    folder=lyria.HERE.parent/'audio'/'mp3'
    missing=[cue for cue in cues if not (folder/(cue+'.mp3')).exists()]
    if not missing:
        print('All requested tracks already exist. No requests sent.')
        return
    print('DunPals • Lyria 4 tracks (48 kHz):',', '.join(missing))
    print(f'Up to {len(missing)} paid requests, estimated US ${len(missing)*.10:.2f}. Control-C to cancel.')
    key=lyria.get_key()
    for cue in missing:
        lyria.generate(cue,True,key,model='lyria-4')

if __name__=='__main__': main()
