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
# Player's 32 bars at 960 ticks per quarter. Each tuple is
# (onset within bar, melody, duration, optional lower harmony).
PPQ = 960
THEME = [
    [(0, 66, 1573, None), (1680, 69, 240, None), (1920, 71, 1775, 66), (3600, 69, 240, None)],
    [(0, 64, 1379, 61), (1920, 62, 444, None), (2400, 64, 437, None), (2880, 66, 240, None), (3120, 64, 720, None)],
    [(480, 67, 434, None), (960, 71, 874, 67), (2400, 74, 881, 71), (3360, 71, 459, None)],
    [(0, 69, 1819, 66), (2400, 69, 480, None), (2880, 66, 432, None), (3360, 64, 240, None), (3600, 66, 480, None)],
    [(0, 62, 451, None), (480, 64, 437, None), (960, 66, 1331, 62), (2880, 62, 830, 59)],
    [(0, 59, 240, None), (240, 57, 480, None), (720, 59, 480, None), (1440, 62, 449, 59), (2880, 66, 912, 62)],
    [(0, 64, 240, 61), (240, 62, 240, None), (480, 64, 480, None), (1920, 61, 842, 57), (2880, 59, 459, None), (3600, 61, 240, None)],
    [(0, 62, 1965, 57)],
    [(0, 66, 1594, 62), (1680, 69, 240, None), (1920, 71, 1986, 66), (3600, 69, 240, None)],
    [(0, 64, 1597, 61), (1920, 62, 447, 59), (2400, 64, 433, 61), (2880, 66, 240, None), (3120, 64, 240, None)],
    [(0, 66, 913, 62), (720, 69, 240, None), (960, 71, 907, 67), (1920, 74, 1841, 71), (3600, 71, 240, None)],
    [(0, 69, 1689, 66), (2400, 66, 480, 62), (2880, 64, 240, None), (3120, 62, 240, None), (3360, 64, 480, 61)],
    [(0, 62, 426, 59), (480, 64, 451, None), (960, 66, 1252, 62), (2880, 62, 879, None)],
    [(0, 59, 240, None), (240, 57, 240, None), (480, 59, 480, 55), (2880, 66, 879, 62)],
    [(0, 64, 304, 61), (240, 62, 240, None), (480, 64, 480, None), (1920, 61, 848, 57), (2880, 59, 440, 55), (3360, 61, 457, 57)],
    [(0, 62, 917, 54)],
    [(0, 71, 1621, 67), (1680, 74, 240, None), (1920, 76, 1563, 71), (3600, 74, 240, None)],
    [(0, 73, 2803, 69)],
    [(0, 67, 834, 62), (1440, 69, 450, 66), (1920, 71, 870, 67), (2880, 74, 447, 71), (3360, 76, 442, None)],
    [(0, 78, 1768, 74), (2400, 81, 480, 78), (2880, 78, 240, None), (3120, 74, 240, None), (3360, 76, 480, 73)],
    [(480, 71, 240, None), (960, 74, 862, 71), (1920, 71, 688, 67), (2400, 69, 240, None), (2880, 67, 836, 64)],
    [(0, 66, 850, 62), (1440, 64, 879, 59), (2400, 62, 894, 55)],
    [(0, 61, 1265, 57), (1440, 62, 441, None), (1920, 64, 848, 61), (2880, 61, 920, 57)],
    [(0, 66, 1949, 62), (2640, 64, 240, None), (2880, 62, 432, 57), (3360, 64, 416, None)],
    [(0, 66, 918, 62), (1440, 69, 431, None), (1920, 71, 1363, 66), (3360, 69, 427, None)],
    [(0, 64, 1334, 61), (1920, 62, 426, None), (2400, 64, 423, None), (2880, 66, 240, None), (3120, 64, 480, None)],
    [(480, 67, 458, None), (960, 71, 919, 67), (2400, 74, 836, 71), (3360, 71, 423, 67)],
    [(0, 69, 1680, 66), (2880, 66, 240, None), (3120, 64, 240, None), (3360, 66, 480, 62)],
    [(0, 62, 425, 59), (480, 64, 454, None), (960, 66, 1332, 62), (2880, 62, 835, 59)],
    [(0, 59, 368, None), (240, 57, 480, None), (720, 59, 480, None), (1440, 62, 427, 59), (1920, 67, 877, 64), (2880, 66, 832, 62)],
    [(0, 64, 287, 61), (240, 62, 240, None), (480, 64, 480, None), (1920, 61, 899, 57), (2880, 59, 663, 55), (3600, 61, 240, 57)],
    [(0, 62, 2381, 54)],
]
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
# A single soft line opposite the featured soloist. Use a separate channel
# so note-offs can never silence a unison elsewhere in the arrangement.
HARMONY = {'spring':(71,82,61), 'summer':(24,83,86),
           'autumn':(42,79,65), 'winter':(73,80,60)}


def score(season):
    bpm,leads,pluck,glint,room=TAKES[season]
    eighth=30/bpm
    rng=np.random.default_rng(421+int(bpm))
    # Instrument, pan, expression. Brass and synthetic pads are absent.
    tracks=[(0,61,99),(pluck,36,85),(glint,91,71),(45,81,80),(48,54,48),
            (32,63,92),(71,72,73),(73,44,66),(42,88,53),(0,68,60)]
    tracks.extend((inst,60,88 if inst in [0,25] else 70) for inst in leads)
    tracks.append(HARMONY[season])
    events=[]
    tick = 2*eighth*R/PPQ
    for bar,ch in enumerate(VERSE+VERSE+TURN+VERSE):
        section,i=divmod(bar,8)
        def note(track,pos,pitch,length,vel=66):
            start=(bar*8+pos)*eighth+rng.normal(0,.007)
            duration=length*eighth*rng.uniform(.92,1.02)
            events.append((round(start*R),track,int(pitch),int(vel+rng.uniform(-4,4))))
            events.append((round((start+duration)*R),track,int(pitch),0))
        for k,(offset,pitch,length,lower) in enumerate(THEME[bar]):
            at = (bar*4*PPQ+offset)*tick
            def exact(channel, key, ticks, velocity):
                events.extend([(round(at),channel,key,velocity),
                               (round(at+ticks*tick),channel,key,0)])
            if section==3 and i in (0,2,4) and length>=800:
                exact(13,pitch+12,round(length*.9),51)
            exact(10+section,pitch,length,75 if not k else 62 if length<=240 else 69)
            if lower is not None:
                # Release before a pickup even when the melody is legato.
                next_at = THEME[bar][k+1][0] if k+1<len(THEME[bar]) else 4*PPQ
                hold = round(min(length,next_at-offset)*(.78 if section==0 else .91))
                exact(14,lower,hold,(47,54,56,51)[section])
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
