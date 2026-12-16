import librosa, numpy as np, time, json
base='/home/hatch/workspace/animation-studio/episodes/stealth-plane/'
for name in ['bed.wav','mix.wav','voice.wav']:
    t0=time.time(); y,sr=librosa.load(base+name,sr=22050,mono=True)
    tempo,beats=librosa.beat.beat_track(y=y,sr=sr)
    onsets=librosa.onset.onset_detect(y=y,sr=sr,units='time')
    rms=float(np.sqrt(np.mean(y**2)))
    print(name,'dur',round(len(y)/sr,1),'s tempo',np.round(np.atleast_1d(tempo),1),'beats',len(beats),'onsets',len(onsets),'first_onsets',np.round(onsets[:8],2),'rms',round(rms,4),'analysis_s',round(time.time()-t0,1))
