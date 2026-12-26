"""雪松镇 ·《邮船靠岸以前》. Original 4/4 chamber score, four seasonal takes.
BGM: python compose_cedar.py (libfluidsynth, TimGM6mb, numpy, scipy, ffmpeg).
Optional BUDDY_SF2 points to a local GM instrument bank. No bank is shipped.
--sfx renders only the original effects and needs no SoundFont.
"""
import ctypes as C
import ctypes.util
import os
from pathlib import Path
import subprocess
import sys
import numpy as np
from scipy.signal import butter, sosfilt, oaconvolve

ROOT = Path(__file__).resolve().parents[1]/'CEDAR'
R = 44100
rng = np.random.default_rng(228)
# D, a descending bass against a rising answer. Entries are in eighths.
# Four independent phrases leave holes for the clarinet and strings.
A = [
 [(0,66,2),(3,69,1),(4,71,3),(7,69,1)],
 [(0,64,3),(4,62,1),(5,64,1),(6,66,1)],
 [(1,67,1),(2,71,2),(5,74,2),(7,71,1)],
 [(0,69,4),(6,66,1),(7,64,1)],
 [(0,62,1),(1,64,1),(2,66,3),(6,62,2)],
 [(0,59,2),(3,62,1),(4,67,2),(6,66,2)],
 [(0,64,3),(4,61,2),(6,59,1),(7,61,1)],
 [(0,62,4.7)]]
B = [
 [(0,71,2),(2,74,1),(3,76,3),(7,74,1)],
 [(0,73,3),(3,71,1),(4,69,2)],
 [(0,67,2),(3,69,1),(4,71,2),(6,74,1),(7,76,1)],
 [(0,78,4),(5,76,1),(6,74,2)],
 [(1,71,1),(2,74,2),(4,71,1),(5,69,1),(6,67,2)],
 [(0,66,2),(3,64,2),(5,62,2)],
 [(0,61,3),(3,62,1),(4,64,2),(6,69,1)],
 [(0,66,4.5),(6,62,1),(7,64,1)]]
VERSE=[(38,57,62,66,71),(37,57,61,64,71),(35,55,59,62,66),(33,54,57,62,66),
       (35,54,59,62,69),(31,55,59,62,66),(33,55,57,61,64),(38,54,57,62,64)]
TURN=[(31,55,59,62,66),(33,57,61,64,69),(35,55,59,62,66),(30,54,57,62,69),
      (28,55,59,62,66),(31,55,59,62,66),(33,55,57,61,64),(38,54,57,62,69)]
# General MIDI numbers, zero-based. Concert grand, nylon/steel guitars,
# pizzicato, bowed strings, woodwinds, upright bass, harp and celesta.
TAKES={
 'spring':(94,[73,0,71,0],24,46,.15),
 'summer':(106,[25,73,0,25],24,45,.11),
 'autumn':(86,[71,0,73,71],24,0,.19),
 'winter':(82,[0,71,73,0],46,8,.22)}
def score(season):
    bpm,leads,pluck,glint,room=TAKES[season]
    eighth=30/bpm
    rng=np.random.default_rng(421+int(bpm))
    # Instrument, pan, expression. Brass and synthetic pads are absent.
    tracks=[(0,61,99),(pluck,36,85),(glint,91,71),(45,81,80),(48,54,48),
            (32,63,92),(71,72,73),(73,44,66),(42,88,53),(0,68,60)]
    tracks.extend((inst,60,88 if inst in [0,25] else 70) for inst in leads)
    events=[]
    for bar,ch in enumerate(VERSE+VERSE+TURN+VERSE):
        section,i=divmod(bar,8)
        def note(track,pos,pitch,length,vel=66):
            start=(bar*8+pos)*eighth+rng.normal(0,.007)
            duration=length*eighth*rng.uniform(.92,1.02)
            events.append((round(start*R),track,int(pitch),int(vel+rng.uniform(-4,4))))
            events.append((round((start+duration)*R),track,int(pitch),0))
        melody=(B if section==2 else A)[i]
        if section==1 and i==7:melody=[(0,62,2),(2,66,2),(5,69,2)]
        if section==3 and i==7:melody=[(0,62,5.2)]
        for k,(pos,pitch,length) in enumerate(melody):
            if section==3 and i in (0,2,4) and length>=2:
                note(10+section,pos,pitch+12,length*.89,53)
            note(10+section,pos,pitch,length*.94,75 if not k else 68)
        # Bass steps around the tune. Only the busier takes walk into bar 1.
        note(5,0,ch[0]+(12 if ch[0]<31 else 0),3.5,69)
        if section or season!='winter':note(5,4,ch[0]+7 if i%2==0 else ch[0]+12,2.4,57)
        # Fingerpicked figures and lightly rolled chord stabs.
        for j,ix in enumerate([1,3,2,4,2,3,1,3]):
            if j in ([1,4,7] if season=='winter' else [2,5] if season=='summer' else [1,5,7]):continue
            note(1,j+.045*(j%2),ch[ix],1.61,56+(j%4==0)*9)
        if section in (1,2) or season in ('spring','summer'):
            for at in ([1.48,4.48,7] if season=='summer' else [2,5.5]):
                for j,p in enumerate(ch[1:4]):note(0,at+.055*j,p,.88,46+j*3)
        if i in [1,3,5,7]:
            for j,p in enumerate([ch[3],ch[2],ch[4]]):note(2,5.2+j*.95,p+12,1.35,50-j*3)
        if section in (1,2) or (season in ('winter','autumn') and i in (2,3,6,7)):
            note(8,.12,ch[2]-12,6.9,49)
            for j,p in enumerate([ch[1],ch[3]]):note(4,j*.18+.06,p,7.63,50+j*3)
        if section==2 or i in (4,6):
            for j in [1,3,6]:note(3,j,ch[2 if j==3 else 1],.78,56 if section else 45)
        if i in (1,3,7) and section!=2:
            wood=6 if leads[section]!=71 else 7
            for j,p in enumerate([ch[4],ch[3]]):note(wood,5+j*1.53,p+(12 if wood==7 else 0),1.42,46)
        if season=='summer' or (section in (1,2) and season!='winter'):
            for j in (0,4):note(9,j,36,.66,49 if j==0 else 41)
            for j in (2,6):note(9,j+.04,37,.55,39)
            for j in ([1,3,5,7] if season=='summer' else [3,7]):note(9,j+.08,42,.38,32)
    return tracks,events,round(256*R*eighth),room


def render(tracks,events,total):
    lib=C.CDLL(ctypes.util.find_library('fluidsynth') or 'libfluidsynth.so.3')
    ptr,I,S=C.c_void_p,C.c_int,C.c_char_p
    def bind(name,res,*args):
        f=getattr(lib,name)
        f.argtypes=args
        f.restype=res
        return f
    settings=bind('new_fluid_settings',ptr)()
    for key in ('synth.reverb.active','synth.chorus.active','synth.threadsafe-api'):
        bind('fluid_settings_setint',I,ptr,S,I)(settings,key.encode(),0)
    bind('fluid_settings_setnum',I,ptr,S,C.c_double)(settings,b'synth.sample-rate',R)
    synth=bind('new_fluid_synth',ptr,ptr)(settings)
    try:
        bank=os.environ.get('BUDDY_SF2','/usr/share/sounds/sf2/TimGM6mb.sf2')
        font=bind('fluid_synth_sfload',I,ptr,S,I)(synth,bank.encode(),1)
        if font<0:raise RuntimeError('Select a local SoundFont with BUDDY_SF2')
        play=bind('fluid_synth_noteon',I,ptr,I,I,I)
        stop=bind('fluid_synth_noteoff',I,ptr,I,I)
        cc=bind('fluid_synth_cc',I,ptr,I,I,I)
        select=bind('fluid_synth_program_select',I,ptr,I,I,I,I)
        write=bind('fluid_synth_write_float',I,ptr,I,ptr,I,I,ptr,I,I)
        for i,(program,pan,level) in enumerate(tracks):
            assert select(synth,i,font,128 if i==9 else 0,program)==0
            cc(synth,i,10,pan);cc(synth,i,11,level)
        # Pre-roll the end of the previous pass for seamless pedal and string tails.
        pre=5*R
        timeline=[(n+cycle*total,ch,p,v) for n,ch,p,v in events for cycle in (-1,0,1)
                  if -pre<=n+cycle*total<total]
        out=np.zeros((pre+total,2),np.float32)
        pos=0
        for n,ch,p,v in sorted(timeline)+[(total,0,0,0)]:
            at=n+pre
            if at>pos:write(synth,at-pos,out.ctypes.data,2*pos,2,out.ctypes.data,2*pos+1,2)
            if v:play(synth,ch,p,v)
            else:stop(synth,ch,p)
            pos=at
        # Join the tail to the matching 64 ms of pre-roll. This retains the
        # first piano transient without joining two arbitrary string phases.
        width=round(.064*R)
        w=np.sin(np.linspace(0,np.pi/2,width))[:,None]**2
        out[-width:]=out[-width:]*(1-w)+out[pre-width:pre]*w
        return out[pre:]
    finally:
        bind('delete_fluid_synth',None,ptr)(synth)
        bind('delete_fluid_settings',None,ptr)(settings)


def mix(dry,wet):
    # Early wall reflections plus two decorrelated, damped rooms. All filters
    # run through the wrap point. No repeating delay or fade at the loop seam.
    rng=np.random.default_rng(803)
    n=len(dry)
    x=np.concatenate((dry[-2*R:],dry))
    x=sosfilt(butter(2,[47,13400],'band',fs=R,output='sos'),x,axis=0)
    for side in range(2):
        t=np.arange(int(R*1.6))/R
        tail=rng.normal(size=len(t))*np.exp(-t*4.1)*np.minimum(1,np.maximum(0,t-.018)*38)
        ir=sosfilt(butter(2,[195,4800],'band',fs=R,output='sos'),tail)
        ir/=np.linalg.norm(ir)
        for delay,gain in [(.019,.42),(.033,.36),(.051,.24),(.082,.16)]:
            ir[round(R*delay)+side*137]+=gain
        x[:,side]+=wet*oaconvolve(x[:,side]*.7+x[:,1-side]*.3,ir)[:len(x)]
    x=x[-n:]
    # Rebalance the particular GM samples without folding the panorama to mono.
    rms=np.sqrt(np.mean(x*x,axis=0))
    x*=(np.mean(rms)/rms)**.94
    level=np.sqrt(np.mean(x*x))
    return (.84*np.tanh(x*.094/level)).astype('<f4')


def albums():
    for name in ['winter','spring','summer','autumn']:
        tracks,events,n,room=score(name)
        y=mix(render(tracks,events,n),room)
        print(name,len(events)//2,'notes',round(n/R,2),'s peak',abs(y).max(),flush=True)
        subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(R),'-ac','2',
                        '-i','pipe:0','-b:a','192k',str(ROOT/'BGM'/(name+'.mp3'))],check=True,input=y.tobytes())


def filtered(n,lo,hi):
    return sosfilt(butter(2,[lo,hi],'band',fs=R,output='sos'),rng.normal(size=n))

def voice(note,d,kind):
    attack,release,decay,partials={
        'wood':(.04,.21,.8,[1,.21,.12,.035]),
        'bow':(.17,.45,.2,[1,.4,.21,.16,.071,.04]),
        'pluck':(.003,.19,4,[1,.53,.21,.19,.11,.035]),
        'keys':(.008,.33,2,[1,.31,.12,.06]),
        'bell':(.003,.72,2.45,[1,.32,.1,.065]),
        'bass':(.024,.24,1.6,[1,.24,.12])
    }[kind]
    t=np.arange(int((d+release)*R))/R
    f=440*2**((note-69)/12)
    slow=kind in ('bow','wood')
    p=2*np.pi*f*t+(.32 if slow else .032)*np.sin(32*t)*np.minimum(1,t*4)
    ratios=[1,2.004,3.01,4.19] if kind=='bell' else np.arange(1,len(partials)+1)
    sig=sum(a*np.sin(p*i)*np.exp(-t*(i-1)*(.23 if slow else 2)) for i,a in zip(ratios,partials))
    if kind=='bow':sig=.72*sig+.32*np.sin(p*1.003)+.22*np.sin(p*.996)
    if kind in ('pluck','wood'):sig+=filtered(len(t),900,5600)*.13*np.exp(-t*(40 if not slow else 3))
    return sig*np.exp(-t*decay)*np.minimum(1,t/attack)*np.minimum(1,np.maximum(0,(d+release-t)/release))**2

def write(path,y):
    dest=ROOT/path
    dest.parent.mkdir(parents=True,exist_ok=True)
    y=np.tanh(y/max(.001,np.max(abs(y)))*1.18)*.87
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(R),'-ac','2',
                    '-i','pipe:0','-b:a','128k',str(dest)],check=True,input=y.astype('<f4').tobytes())

def put(y,t,sig,vol,pan):
    start=round(t*R)%len(y)
    z=sig[:,None]*vol*np.sqrt([1-pan,1+pan])
    m=min(len(z),len(y)-start)
    y[start:start+m]+=z[:m]
    if m<len(z):y[:len(z)-m]+=z[m:]

def effects():
    for name,notes in {'catch':[71,74,81],'gate':[79,86],'craft':[64,71,76,78,83],
                       'gift':[74,79,83,90],'coin':[76,83],'miss':[59,52]}.items():
        out=np.zeros((round(R*1.5),2))
        for j,n in enumerate(notes):put(out,j*.091,voice(n,.26,'bell' if name!='miss' else 'pluck'),.4,.13*j-.25)
        write('SFX/cedar-'+name+'.mp3',out)
    for name,d in [('glide',.65),('step',.24),('reel',.56)]:
        t=np.arange(int(d*R))/R
        sig=filtered(len(t),270,4700)*np.sin(t*np.pi/d)**2
        if name=='reel':sig*=np.maximum(0,np.cos(164*t))**5
        if name=='step':sig=sig*.47+filtered(len(t),65,480)*np.sin(t*np.pi/d)**1.4
        write('SFX/cedar-'+name+'.mp3',np.stack([sig,sig],axis=1))


if __name__=="__main__":
    effects() if "--sfx" in sys.argv else albums()
