"""Audition only. python porch_sessions.py bank /path/to/GeneralUser-GS.sf2 then python porch_sessions.py all"""
import os,sys,subprocess,json,ast,tempfile
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io import wavfile
import compose_seaside_impression as gm
import build_infei_audio as farm
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT.parent/'prototype/music-preview/audio/porch'
OUT.mkdir(exist_ok=True)
CACHE=Path(os.environ.get('BUDDY_SAMPLE_CACHE','/tmp/porch-bank'))
CACHE.mkdir(exist_ok=True)
S=44100
def bank(font):
    # Isolate dry attacks, leave a rest after each release. No sample files shipped.
    gm.BAR=3
    for p in [0,4,11,24,25,26,28,32,33,45,46,71,73,12,5,8,48,22,27,66,42,21,10,13,47]:
        lo,hi=(28,58) if p in (32,33) else (43,91)
        events=[(0,bytes([192,p])),(0,bytes([176,91,0])),(0,bytes([176,93,0]))]
        for i,n in enumerate(range(lo,hi)):
            events.extend([(i*3,bytes([144,n,79])),(i*3+2.12,bytes([128,n,0]))])
        with tempfile.TemporaryDirectory() as d:
            f=Path(d)/'take.wav'
            gm.render(events,font,f,reverb=0,bars=hi-lo)
            a=wavfile.read(f)[1].mean(1).astype('f')
            for i,n in enumerate(range(lo,hi)):
                x=a[i*3*S:i*3*S+2*S].copy()
                x/=max(1,np.sqrt(np.mean(x[:16000]**2)))
                np.save(CACHE/f'{p}-{n}',x)
        print(p,flush=True)
if __name__=='__main__' and sys.argv[1]=='bank':
    bank(sys.argv[2]);sys.exit()

# lead pair, comp, answering instrument, bass, swing, space, drum intensity
styles={
'spring-day':(4,73,24,45,32,.14,.17,.82),
'spring-night':(0,4,26,11,33,.17,.23,.54),
'summer-day':(12,25,4,13,33,.11,.14,1),
'summer-night':(26,4,24,11,33,.2,.2,.72),
'autumn-day':(24,71,0,45,32,.15,.2,.84),
'autumn-night':(4,71,25,46,32,.19,.24,.55),
'winter-day':(0,24,4,45,32,.12,.15,.73),
'winter-night':(4,0,24,46,32,.16,.16,.51),
'boat-day':(73,24,4,45,33,.12,.16,.86),
'boat-night':(71,0,24,11,32,.14,.23,.62),
'harbor':(42,0,24,73,32,.16,.27,.76),
'valley-spring':(73,24,0,45,32,.12,.17,.81),
'valley-summer':(25,73,4,12,33,.14,.14,.96),
'valley-autumn':(71,24,25,0,32,.15,.21,.77),
'valley-winter':(11,0,24,45,32,.14,.18,.63),
'valley-night':(73,4,0,46,32,.18,.23,.47),
'airport':(4,26,0,11,33,.15,.16,.88),
'polluted':(4,71,0,26,33,.19,.26,.8),
'clean':(0,26,4,24,33,.14,.17,.92),
'repair':(12,4,26,45,33,.13,.12,.95),
'rain':(5,26,4,11,33,.18,.24,.86),
'parcel':(24,12,0,45,32,.13,.13,1),
'orbit':(11,4,5,46,33,.16,.29,.7),
'film':(71,0,24,42,32,.12,.22,.78)}
# Original 8-bar A and bridge, pitch:quarters expressed as eighth-note slots.
new={
'rain':(128,'F E A A D G C C D E F F B E A G',
'69 72 . 76 - 74 . 72|71 - . 68 . 71 74 .|72 - - 69 . 64 67 69|. 72 . 71 69 - . .|65 69 . 72 - 76 74 .|71 . 67 - 69 71 . 74|72 - 67 . 64 . 62 64|67 - - . . . 64 67',
'69 - 65 . 64 65 69 72|71 68 . 64 - 71 74 .|76 - 77 76 . 72 69 .|67 - . 65 - . . .|62 65 69 - . 71 74 .|76 74 71 . 68 - 64 .|69 - 72 76 - . 79 76|74 - . 71 67 - . .'),
'parcel':(116,'C A D G E A D G F G E A D D G G',
'64 . 67 69 . 67 64 .|72 - . 69 67 64 . .|65 . 69 72 . 74 72 69|71 - 67 . 62 . . 64|67 . 71 . 74 76 - 74|72 - . 69 . 64 60 64|65 . 62 65 69 . 72 .|71 69 67 - . 62 64 .',
'69 - 72 76 . 77 76 .|74 71 - 67 . 69 71 .|76 74 71 67 . 64 . .|69 - 72 . 76 - . 72|74 - 69 65 . 69 72 .|74 72 69 - 65 . 62 .|67 . 69 . 71 . 74 71|67 - . . . 62 64 65'),
'orbit':(124,'A F C G A F D E F G A C F D E E',
'76 - - . 72 . 71 69|67 - . 69 72 - . .|64 . 67 - 71 72 . 76|74 - - - . 71 . .|69 - 72 . 76 - 79 .|77 76 - . 72 - . 69|65 . 69 . 74 72 69 .|68 - - . . 71 74 .',
'77 - . 76 72 . 69 .|71 74 - . 79 - . .|81 - 79 76 . 72 - .|71 . 67 64 - . . .|65 69 72 . 76 - . 72|74 . 72 . 69 - 65 .|64 - . 68 71 . 74 .|76 - - - . . . .'),
'film':(92,'D G C F B E A A F G E A D G C E',
'62 - 65 69 . 72 - 69|67 . 71 74 - . 72 71|67 - . 64 62 64 67 .|69 - - . . 67 65 .|65 . 69 71 - 74 . 71|68 - . 64 71 68 64 .|60 64 . 67 69 - 71 72|69 - - . . . . .',
'72 . 76 77 - 76 . 72|71 - . 67 . 69 71 74|76 . 74 71 - . 67 .|72 - 69 64 . . 67 .|69 72 74 . 77 - 76 74|71 . 69 67 - . 62 .|64 67 . 71 72 - . .|71 - 68 64 - . . .')}
def literals(path,*names):
    found={}
    for n in ast.walk(ast.parse(path.read_text())):
        if isinstance(n,ast.Assign) and isinstance(n.targets[0],ast.Name) and n.targets[0].id in names:
            found[n.targets[0].id]=ast.literal_eval(n.value)
    return [found[k] for k in names]

def score(key):
    tune=[]; chords=[];src=ROOT/'SOURCE'
    if key.startswith('boat'):
        import compose_harbor_seasons as hs
        gm.EVENTS=[];gm.BPM=84;gm.EIGHTH=60/84/2;gm.BAR=gm.EIGHTH*6
        events=gm.compose() if key=='boat-day' else hs.compose(hs.CONFIGS[0])
        bpm=gm.BPM*4/3 # six eighths over four pulses, preserving elapsed time
        active={}
        for sec,data in events:
            ch=data[0]&15
            if ch not in [2,3,10]:continue
            t=sec*bpm/60
            if data[0]>>4==9:active[ch,data[1]]=t
            if data[0]>>4==8:
                start=active.pop((ch,data[1]))
                tune.append((start,data[1],t-start))
        chords=[gm.CHORDS[n] for n in gm.PROGRESSION] if key=='boat-day' else [hs.D[n] for n in hs.D_PROG]
        return bpm,chords,sorted(tune)
    if key in new:
        bpm,prog,a,b=new[key]
        harmony=dict(C=[36,52,55,59,62],A=[33,52,55,60,64],F=[41,52,57,60,67],G=[43,53,59,62,69],E=[40,52,56,62,71],B=[35,53,57,62,65],D=[38,53,57,60,64])
        if key=='parcel':harmony['E']=[40,55,59,62,66]
        # A, A' with displaced pickup, bridge, refrain, bridge reprise, coda
        for i,part in enumerate([a,a,b,a,b,a]):
            section=prog.split()[8:] if part==b else prog.split()[:8]
            chords.extend(harmony[x] for x in section)
            for j,row in enumerate(part.split('|')):
                tokens=row.split();assert len(tokens)==8
                for k,m in enumerate(tokens):
                    if m in '-.':continue
                    if i in (1,4) and j%2 and k>=6:continue
                    d=1
                    while k+d<8 and tokens[k+d]=='-':d+=1
                    tune.append((i*32+j*4+k*.5,int(m),d*.48))
        return bpm,chords,tune
    if key in ('clean','polluted'):
        data=json.loads((ROOT/'LIWEI'/f'lake-radio-{key}.json').read_text())
        return data['bpm'],[None]*40,[(n['start']/10000,n['pitch'],n['length']/10000) for n in data['tracks']['lead']]
    if key=='repair':
        ch,lead=literals(ROOT.parent/'tools/render_liwei_repair_audio.py','chords','lead')
        return 88,[[r,*v] for r,v in ch]*2,[(i*4+t,n,1.1) for i in range(16) for t,n in lead[i%8]]
    if key=='harbor':
        ch,mel=literals(src/'make_harbor_return.py','CH','THEME')
        return 68,ch*3,[(4*(i+j)+k/4,n-12*(i==0 and j<2),d) for i in (0,8,16) for j,k,n,d in mel if not(i==16 and j in (3,7))]
    if key=='airport':
        ch,mel=literals(ROOT/'tools/build_infei_audio.py','prog','tune')
        for i in (2,6):
            t=i*16
            for n,d in mel:tune.append((t,n,d));t+=d
        return 90,[[v[0]-24,*v] for v in ch]*8,tune
    if key.startswith('valley'):
        season=key.split('-')[1]
        bpm,tr=dict(spring=(96,0),summer=(106,2),autumn=(84,-2),winter=(72,0),night=(66,-5))[season]
        form=['A','A2','B','B2']*2 if season!='night' else ['B','B2','A','A2','B','B2']
        for j,part in enumerate(['A']+form):
            for name in farm.HARM[part]:
                c=[m+tr for m in farm.CH[name]]
                chords.append([c[0]-12,*[n+12 if n<53 else n for n in c]])
            if j:
                t=16*j
                for m,d in farm.MEL[part]:
                    tune.append((t,m+tr+12*((season=='winter')-(season=='night')),d));t+=d
        return bpm,chords,tune
    # Read the actual patched score, without invoking the legacy render loops.
    data={}
    path=src/('make_lofi_bgm_v2_long.py' if key.startswith('spring') else 'make_seasons_bgm.py')
    tree=ast.parse(path.read_text())
    for stmt in tree.body:
        if isinstance(stmt,ast.FunctionDef) and stmt.name in ('render','sine_note'):break
        exec(compile(ast.Module([stmt],type_ignores=[]),str(path),'exec'),data)
    bpm=dict(spring=80,summer=88,autumn=72,winter=60)[key.split('-')[0]]
    for name in data['prog']:
        r,v,_=data['CH'][name];chords.append([r,*[n+12 for n in v]])
    assert {(17,8,72),(18,14,79),(26,14,79)}<={(b,s,m) for b,s,m,d in data['melody']}
    return bpm,chords,sorted(((b-1)*4+(s+.28*(s%4==2))/4,m,d/4) for b,s,m,d in data['melody'])

from functools import lru_cache
def filt(x,f,kind='low',order=2):
    return signal.sosfilt(signal.butter(order,f,kind,fs=S,output='sos').astype('f'),x,axis=0)
@lru_cache(None)
def voice(p,n):
    if n<43 and p not in (32,33):return signal.resample_poly(voice(p,n+12),2,1)[:2*S]
    if n>90:return signal.resample_poly(voice(p,n-12),1,2)
    a=np.load(CACHE/f'{p}-{n}.npy')
    return filt(a,4200 if p in (11,12,73) else 7000)
def render(key):
    bpm,chords,mel=score(key)
    a,b,keys,fill,bass,swing,space,power=styles[key]
    # Boat arrangements were added after the first session. Keep those seeds stable.
    index=list(styles).index(key)
    if index>10:index-=2
    rng=np.random.default_rng(256+index)
    U=rng.uniform
    bars=len(chords);beat=60/bpm;N=round(S*bars*4*beat)
    main,low,kit,send=[np.zeros((N+3*S,2),'f') for _ in range(4)]
    def put(bus,t,x,g,pan):
        i=round(t*S)%N
        bus[i:i+len(x),0]+=x*(g*np.sqrt(1-pan))
        bus[i:i+len(x),1]+=x*(g*np.sqrt(1+pan))
    def play(p,m,t,d,g,pan=0,wet=.7):
        if not g:return
        isbass=p in (32,33)
        if isbass:
            while m<35:m+=12
        x=voice(p,m)
        length=min(len(x),round(S*(min(d*beat,1.56)+(.07 if isbass else .19))))
        y=x[:length].copy()
        fade=min(length//2,int(S*(.08 if isbass else .21)))
        y[-fade:]*=np.cos(np.linspace(0,1.57,fade))**2
        y[:150]*=np.linspace(0,1,150)
        if p in (71,73,42):y*=np.exp(-np.arange(length)/S*.64)
        if isbass:
            z=np.arange(length)/S
            y=.78*y+.37*np.sin(2*np.pi*440*2**((m-69)/12)*z)*np.minimum(1,z*90)*np.exp(-z*3)*np.minimum(1,(z[-1]-z)*25)
        pos=t*beat+U(-.005,.005)
        g*=U(.93,1.06)*(.77 if m>=79 else 1)
        put(low if isbass else main,pos,y,g,pan)
        if not isbass:put(send,pos,y,g*wet,pan)
    night='night' in key
    city=key in ('clean','polluted')
    # Phrased handoffs. Never quantise the melodic attacks.
    for t,m,d in mel:
        bar=int(t/4)
        alt=(bar//8)%2 if key in new else (bar>=bars//2 if key.startswith('valley') else (bar//8)%2)
        p=b if alt else a
        if key=='harbor':p=42 if bar<8 else 0 if bar<16 else 24
        play(p,m,t,d*.94,1.04 if t%1<.1 else .91,(-.075,.085)[alt],1)
        if (bar%8>=5 or (city and bar>=24)) and m>=68:
            play(4 if p!=4 else 0,m-12,t+.019,d*.74,.26,.29)
        if d>=1.4 or bar%4==3 and t%4>=2:
            play(fill,m-12 if m>=76 else m,t+.755,.52,.125,-.57,1.4)
    if city:
        src=json.loads((ROOT/'LIWEI'/f'lake-radio-{key}.json').read_text())
        for role,p,g,pan in [('reply',fill,.47,.36),('arp',46,.26,-.49),('keys',keys,.24,-.28),('pad',24,.135,.43),('bass',bass,.79,0)]:
            for n in src['tracks'][role]:
                t=n['start']/10000;d=n['length']/10000
                play(p,n['pitch'],t,min(d,1.17 if role=='bass' else 1.7),g,pan)
                if role=='bass' and d>2:play(p,n['pitch'],t+1.76,.46,.46)
    else:
        for i,c in enumerate(chords):
            r,*notes=c;t=4*i;part=i%8;drop=i in (bars//2,bars//2+1,bars-1)
            while r<35:r+=12
            while r>46:r-=12
            notes=sorted(n+12 if n<49 else n for n in notes)
            if len(notes)==3:notes.append(notes[0]+12)
            pattern=[(0,1.22,0,.83),(1.76,.44,7,.47),(2.53,.7,0,.64)]
            if i%2:pattern=[(0,.86,0,.79),(1.52,.61,0,.58),(2.78,.47,7,.52),(3.54,.29,12,.39)]
            if key in ('parcel','summer-day','repair'):pattern=[(0,.68,0,.85),(.78,.45,12,.46),(1.52,.49,7,.54),(2.52,.81,0,.72),(3.75,.19,7,.4)]
            if key=='harbor':pattern=[(0,1.38,0,.82),(2.25,.86,7,.5)]
            for x,d,n,g in pattern[:1] if drop else pattern:
                play(bass,r+n,t+x,d,g*(.84 if night else 1))
            if part in (3,7) and not drop:
                nr=chords[(i+1)%bars][0]
                play(bass,nr-1,t+3.78,.17,.38)
            rhythm=[(0,1.25), (1.5,.42), (2.76,.61)] if i%2==0 else [(.02,.76),(1.76,.51),(3,.46)]
            if key in ('rain','orbit','summer-night','airport'):rhythm=[(0,.72),(.78,.39),(2.53,.56),(3.75,.18)]
            if key in ('harbor','film','valley-spring','winter-night'):rhythm=[(0,1.5),(2.27,.91)]
            for x,d in rhythm[:1] if drop else rhythm:
                for j,n in enumerate(notes):
                    play(keys,n,t+x+j*U(.009,.025),d,.32 if x<.1 else .205,-.46+j*.105)
            # A response to the ends of phrases and a distinct plucked line for the orchard.
            pat=[.56,1.26,2.05,3.54] if part%2==0 else [.53,1.04,2.56,3.25]
            if key.startswith('valley') or key=='harbor':pat=[0,.54,1.03,1.54,2.03,2.56,3,3.54]
            if key=='orbit':pat=[.27,.78,1.27,1.78,2.27,2.78,3.27,3.78]
            if key.startswith('boat'):pat=np.arange(6)*2/3
            for j,x in enumerate(pat):
                if drop and j%2:continue
                n=notes[([0,2,1,3,2,1,3,2] if i%2 else [1,3,2,0,1,2,3,1])[j]%len(notes)]
                if n<58:n+=12
                play(fill,n,t+x,.41 if not night else .55,.235 if not night else .185,.42+.1*np.sin(i+j))
            if part in (2,6,7) or key=='airport' and i<8:
                for j,x in enumerate([1.54,2,2.78,3.54]):
                    n=notes[[2,3,2,1][j]]+12
                    play(26 if keys!=26 else 11,n,t+x,.47,.26,.31)
    # Original two-step drum voices. Faster internal pulse in slow scores.
    def drum(name,pos,g,pan=0):
        z=np.arange(int(S*.35))/S
        noise=rng.standard_normal(len(z)).astype('f')
        if name=='kick':x=np.sin(6.283*(54*z+1.75*(1-np.exp(-43*z))))*np.exp(-15*z)*4.1
        elif name=='snap':
            body=np.sin(6.283*193*z)*np.exp(-34*z)
            puff=sum(np.exp(-np.maximum(0,z-o)*45)*(z>=o) for o in [0,.009,.021])
            x=body*.97+filt(noise,[970,6200],'band')*puff*1.45
        elif name=='rim':x=(np.sin(6.283*470*z)+.7*np.sin(6.283*1260*z))*np.exp(-72*z)
        else:x=filt(noise,[5300,11500],'band')*np.exp(-z*(27 if name=='open' else 76))*1.28
        x*=np.minimum(1,z*900)*np.minimum(1,(z[-1]-z)*100)
        put(kit,pos,x,g,pan)
        if name in ('snap','rim'):put(send,pos,x,g*.57,pan)
    mul=2 if bpm<=74 else 1
    for i in range(bars*mul):
        bar=i//mul
        level=power*(.56 if bar<2 or bar>=bars-2 else 1)
        if city and bar<4:level=1
        pause=bar in (bars//2,bars//2+1) or bar==bars-1
        def hit(n,k,v,pan=0):
            pos=(4*i+(k+(k%2)*swing)*.25)*beat/mul
            drum(n,pos+U(-.003,.004),v*level*U(.9,1.07),pan)
        kicks=[[0,7,10],[0,6,11],[0,7,9,14],[0,6,10,15]][(i+index)%4]
        for k in ([0] if pause else kicks):hit('kick',k,.87 if k==0 else .62)
        for k in [4,12]:
            if not pause:hit('snap' if not night or i%2 else 'rim',k,.7,-.06)
            hit('rim',k,.43 if not pause else .23,.2)
        if not pause:
            for k in [2,6,10,14]:
                hit('open' if k==14 and i%3==1 else 'hat',k,.34 if k in (2,10) else .23,.33)
            for k in [1,5,7,9,13,15]:
                if U()<.47:hit('hat',k,.13,-.43)
            if i%4==3:
                for k in [9,11,14]:hit('rim',k,.28,-.29)
            if i%8==7:hit('snap',15,.32,.18)
    # Stereo early reflections, band-limited diffuse tail, circular returns.
    send=filt(send,[250,5100],'band')
    for side in (0,1):
        z=np.arange(int(S*(1.05+space*3)))/S
        ir=(rng.normal(size=len(z))*np.exp(-z*5.7)*(z>.028)).astype('f')
        ir/=np.linalg.norm(ir)
        for t,g in [(.019,.39),(.044,.33),(.083,.21)]:ir[int(S*(t+side*.009))]+=g
        main[:,side]+=space*signal.oaconvolve(send[:,1-side],ir)[:len(main)]
    mix=filt(main,125,'high')+filt(low,44,'high')+kit
    mix=mix[:N].copy()+np.pad(mix[N:],((0,N-3*S),(0,0)))
    mix=filt(np.concatenate([mix[-S:],mix]),9200 if not night else 7900,'low')[S:]
    mix=.85*np.tanh(mix*.15)
    mix*=min(.82/np.max(abs(mix)),(.092 if night else .109)/np.sqrt(np.mean(mix**2)))
    assert np.isfinite(mix).all()
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(S),'-ac','2','-i','-','-b:a','192k',str(OUT/(key+'.mp3'))],input=mix.astype('f').tobytes(),check=True)
    print(key,len(mel),round(len(mix)/S,2),round(float(np.max(abs(mix))),3),flush=True)
if __name__=='__main__':
    from multiprocessing import Pool
    with Pool(4) as pool:pool.map(render,list(styles) if sys.argv[1]=='all' else sys.argv[1:],chunksize=1)
