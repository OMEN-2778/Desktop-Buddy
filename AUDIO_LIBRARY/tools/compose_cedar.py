"""雪松镇 ·《沿着蓝色屋檐》. Original 6/8 theme, four arrangements, circular mix.
Run with Python, numpy, scipy and ffmpeg. No sampled instruments or source recordings.
"""
from pathlib import Path
import subprocess
import numpy as np
from scipy.signal import butter, sosfilt

ROOT = Path(__file__).resolve().parents[1]/'CEDAR'
R = 44100
rng = np.random.default_rng(228)
# eights in G major. pickup, question, reply, bridge and reprise
A = [
    [(71,2),(74,1),(76,2),(74,1)], [(69,3),(66,2),(67,1)],
    [(69,1),(71,1),(67,1),(64,2),(62,1)], [(60,2),(64,1),(67,3)],
    [(66,2),(67,1),(71,1),(74,2)], [(76,2),(71,1),(69,2),(67,1)],
    [(64,1),(66,1),(69,1),(74,2),(72,1)], [(71,4),(0,1),(69,1)]
]
B = [
    [(67,2),(76,1),(79,3)], [(78,1),(76,1),(74,1),(71,3)],
    [(72,2),(71,1),(69,2),(67,1)], [(66,3),(0,1),(62,1),(66,1)],
    [(67,1),(71,1),(74,1),(76,2),(79,1)], [(78,2),(74,1),(71,2),(67,1)],
    [(72,1),(71,1),(69,1),(64,2),(66,1)], [(69,3),(74,2),(72,1)]
]
CHORDS = [(43,59,62,69),(42,57,62,66),(40,55,59,66),(36,55,59,64),
          (47,54,59,62),(45,55,60,64),(38,54,60,64),(43,55,59,62)]
BRIDGE = [(36,55,60,64),(47,54,59,62),(45,55,60,64),(38,54,57,62),
          (40,55,59,66),(43,55,59,62),(45,55,60,64),(38,54,60,64)]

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

def write(path,y,loop=False):
    dest=ROOT/path
    dest.parent.mkdir(parents=True,exist_ok=True)
    if loop:
        dry=y.copy()
        for delay,level in [(.048,.16),(.091,.11),(.165,.09),(.32,.072),(.474,.065),(.7,.035)]:
            y+=np.roll(dry[:,::-1],int(R*delay),axis=0)*level
    y=np.tanh(y/max(.001,np.max(abs(y)))*1.18)*.87
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(R),'-ac','2',
                    '-i','pipe:0','-b:a','128k',str(dest)],check=True,input=y.astype('<f4').tobytes())

def put(y,t,sig,vol,pan):
    start=round(t*R)%len(y)
    z=sig[:,None]*vol*np.sqrt([1-pan,1+pan])
    m=min(len(z),len(y)-start)
    y[start:start+m]+=z[:m]
    if m<len(z):y[:len(z)-m]+=z[m:]

for season,bpm,lead,arp in [('spring',68,'wood','pluck'),('summer',84,'pluck','keys'),
                           ('autumn',61,'bow','keys'),('winter',56,'bell','pluck')]:
    e=20/bpm
    out=np.zeros((round(144*e*R),2))
    for i,(ch,line) in enumerate(zip(CHORDS+BRIDGE+CHORDS,A+B+A)):
        def play(t,n,length,inst,gain,pan=0):
            put(out,(6*i+t)*e+rng.uniform(-.008,.008),voice(n,e*length,inst),gain*rng.uniform(.91,1.06),pan)
        at=0
        for note,d in line:
            if note:
                play(at,note-(12 if season=='autumn' and i<8 else 0),d*.94,lead,.34,-.08)
                if i>=16:play(at,note+(12 if season!='winter' else -12),d*.74,'bell' if season!='winter' else 'wood',.083,.39)
            at+=d
        play(0,ch[0],3.9,'bass',.25)
        if season!='winter' or i>=8:play(3,ch[0]+7,2.1,'bass',.14)
        for j,k in enumerate([1,2,3,2,1,2]):
            if (season=='autumn' and j%3==1) or (season=='winter' and i<8 and j%2):continue
            play(j,ch[k],1.85,arp,.123 if j%3 else .156,(-.45,.38)[j%2])
        if season in ('autumn','winter') or i>=8:
            for j,note in enumerate(ch[1:]):play(.06*j,note-12 if j==0 else note,5.85,'bow',.072,j*.46-.46)
        if season in ('summer','spring'):
            for j in range(6):
                t=np.arange(int(.126*R))/R
                h=filtered(len(t),6200,12500)*np.exp(-30*t)
                put(out,(i*6+j)*e,h,.052 if season=='summer' else .018,.32)
                if season=='summer' and j in (0,3):
                    put(out,(i*6+j)*e,np.sin(400*t+6*(1-np.exp(-62*t)))*np.exp(-21*t),.25,0)
    write('BGM/'+season+'.mp3',out,True)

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
