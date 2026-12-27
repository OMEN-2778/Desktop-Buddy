"""Two original, sample-free loops. python3 AUDIO_LIBRARY/tools/compose_orbit.py
Requires numpy, scipy, ffmpeg. Time, delay and reverb wrap around the loop.
"""
import math
import re
import subprocess
import tempfile
from pathlib import Path

import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 44100
TAU = 2 * math.pi
OUT = Path(__file__).resolve().parents[1] / 'ORBIT' / 'BGM'


def hz(n):
    return 440 * 2 ** ((n - 69) / 12)


def tone(seconds):
    return np.arange(round(seconds * SR)) / SR


def envelope(t, attack, release):
    return np.sin(np.minimum(1, t / attack) * math.pi / 2)**2 * (
        np.sin(np.minimum(1, (t[-1] - t) / release) * math.pi / 2)**2)


class Score:
    def __init__(self, bpm, bars, seed):
        self.rng = np.random.default_rng(seed)
        self.beat = 60 / bpm
        self.mix = np.zeros((round(SR*self.beat*4*bars), 2), np.float32)
        self.send = np.zeros_like(self.mix)

    def put(self, start, sound, level, pan=0, wet=.22):
        # Equal-power pan. Late releases continue across the downbeat.
        x = round(start*self.beat*SR) % len(self.mix)
        a = (1+pan)*math.pi/4
        v = sound[:, None] * np.column_stack([np.cos(a), np.sin(a)]) * level
        for buf, gain in [(self.mix, 1), (self.send, wet)]:
            split = min(len(buf)-x, len(v))
            buf[x:x+split] += gain*v[:split]
            if split < len(v):
                buf[:len(v)-split] += gain*v[split:]

    def note(self, start, midi, beats, level, voice, pan=0, wet=.28):
        hold = self.beat*beats
        release = dict(keys=.52, lead=.88, bass=.13, pad=1.7, glass=3.6, reed=2.2)[voice]
        t = tone(hold+release)
        f = TAU*hz(midi)*t
        if voice == 'keys':
            # Soft mallet on a tine. The bright partial dies before the body.
            s = np.sin(f+.58*np.exp(-9*t)*np.sin(2.001*f))+.19*np.sin(2.006*f)*np.exp(-3*t)
            s *= envelope(t,.012,release)*np.exp(-1.55*t)
        elif voice == 'lead':
            p = f+.059*np.sin(TAU*4.7*t)*np.minimum(t*3,1)
            s = np.sin(p+.32*np.sin(p*2)*np.exp(-5*t))+.19*np.sin(2*p)+.09*np.sin(3.003*p)
            s *= envelope(t,.032,release)*np.exp(-1.1*t)
        elif voice == 'bass':
            s = np.sin(f)+.31*np.sin(f*2)+.1*np.sin(f*3)*np.exp(-6*t)
            s *= envelope(t,.013,release)*np.exp(-.87*t)
        elif voice == 'glass':
            s = np.sin(f)+.25*np.sin(f*2.007)*np.exp(-.67*t)+.13*np.sin(f*3.87)*np.exp(-4*t)
            s *= envelope(t,.081,release)*np.exp(-.66*t)
        elif voice == 'reed':
            p = f+.13*np.sin(TAU*3.2*t)-.68*np.sin(1.1*t)
            s = .8*np.sin(p)+.23*np.sin(p*.997)+.09*np.sin(2*p)
            s *= envelope(t,.75,release)
        else:
            s = sum(np.sin(f*ratio+self.rng.uniform(0,TAU)) for ratio in (.997,1,1.004))/2
            s += .23*np.sin(2.002*f)
            s *= envelope(t,hold*.47,release+.18*hold)
        self.put(start,s,level,pan,wet)

    def drums(self, at, kind, level):
        t = tone(.42)
        n = self.rng.normal(size=len(t))
        if kind == 'kick':
            s = np.sin(TAU*(55*t+1.35*(1-np.exp(-45*t))))*np.exp(-11*t)
        elif kind == 'rim':
            s = (.39*n+.71*np.sin(TAU*426*t)+.3*np.sin(TAU*804*t))*np.exp(-32*t)
        else:
            s = np.diff(n,prepend=0)*np.exp(-54*t)
        self.put(at,s*envelope(t,.003,.08),level,.21 if kind=='hat' else 0,.04)

    def radio(self, at, pitch, side, direction):
        # A narrow drifting carrier through a noisy passband, briefly opening
        # and closing. No speech, recorded transmissions or alert samples.
        t = tone(4.8)
        air = signal.sosfilt(signal.butter(3,[550,2600],fs=SR,btype='bandpass',output='sos'),
                             self.rng.normal(size=len(t)))
        p = pitch*TAU*(t+direction*.078*t*t)+.46*np.sin(19*t)
        bursts = sum(np.exp(-((t-a)/w)**2) for a,w in
                     [(.77,.1),(1.11,.056),(1.3,.11),(2.2,.32),(3.28,.09),(3.6,.15)])
        s = (np.sin(p)+.3*np.sin(p*1.004))*bursts+.31*air*(.21+bursts)
        self.put(at,s*envelope(t,.5,1.1),.044,side*np.cos(t*.65),.94)

    def render(self, name, title, decay, delay, target):
        # Diffuse stereo room with two cross-channel reflections.
        for ch in (0,1):
            src = self.send[:,ch]
            self.mix[:,1-ch] += np.roll(src,round(delay*SR))*.31
            self.mix[:,ch] += np.roll(src,round(delay*2*SR))*.16
            t = tone(decay)
            ir = self.rng.normal(size=len(t))*np.exp(-5.1*t/decay)*envelope(t,.07,.4)
            ir = signal.sosfilt(signal.butter(2,[125,5200],fs=SR,btype='bandpass',output='sos'),ir)
            ir *= .55/np.linalg.norm(ir)
            room = signal.oaconvolve(src,ir.astype(np.float32))
            self.mix[:,ch] += room[:len(src)]
            self.mix[:len(room)-len(src),ch] += room[len(src):]
        with tempfile.TemporaryDirectory() as tmp:
            wav = Path(tmp)/'mix.wav'
            wavfile.write(wav,SR,np.tanh(self.mix*1.38))
            base = ['ffmpeg','-hide_banner','-nostats','-y','-i',str(wav)]
            report = subprocess.run(base+['-af','ebur128=peak=true','-f','null','-'],
                                    check=True,capture_output=True,text=True).stderr.split('Summary:')[-1]
            loud,peak = [float(re.search(label+r':\s+([\d.-]+)',report)[1]) for label in ('I','Peak')]
            gain = min(target-loud,-1.9-peak)
            OUT.mkdir(exist_ok=True,parents=True)
            subprocess.run(base+['-loglevel','error','-af',f'volume={gain}dB','-b:a','160k',
                                 '-metadata',f'title={title}','-metadata','album=Desktop Buddy',
                                 str(OUT/name)],check=True)
            print(name,len(self.mix)/SR,'seconds',round(loud+gain,1),'LUFS')


def ground():
    s = Score(100,40,831)
    # Each voicing leaves the centre of the keyboard free for the melody.
    chords = [
        (38,[54,57,61,64]), (45,[52,55,59,62]), (35,[54,57,62,66]), (42,[52,57,61,64]),
        (43,[54,59,62,69]), (38,[52,57,61,66]), (40,[55,59,62,66]), (45,[55,59,61,64]),
        (35,[54,57,61,62]), (42,[52,57,61,66]), (43,[54,57,59,62]), (47,[54,57,62,66]),
        (40,[55,59,62,66]), (42,[52,57,61,64]), (43,[54,59,62,69]), (45,[55,59,62,64])]
    # Call, answer, lift into a second register, then a quieter turnaround.
    lines = [
        [(0,69,1),(.8,73,.4),(1.5,76,1.1),(3.55,74,.35)],
        [(.05,71,1.6),(2.28,69,.4),(2.8,66,.8)],
        [(.55,66,.4),(1,69,.88),(2.53,73,.5),(3,74,1.25)],
        [(1.5,73,.46),(2,69,1.3)],
        [(0,71,.9),(1.3,74,.4),(1.82,78,1.2),(3.35,76,.35)],
        [(0,73,1.3),(1.78,69,.48),(2.55,66,.8)],
        [(.52,67,.4),(1,71,.6),(2,69,.45),(2.8,64,1)],
        [(.48,66,.58),(1.32,64,1.45)],
        [(0,78,1.48),(2,76,.4),(2.58,74,.77),(3.52,73,.36)],
        [(.27,69,1.12),(2,73,.65),(3.02,76,.8)],
        [(.52,74,.42),(1,71,1.2),(2.8,69,.44),(3.32,71,.6)],
        [(0,66,1),(1.5,69,.5),(2,74,1.55)],
        [(0,79,1.27),(1.53,78,.44),(2.28,76,1.4)],
        [(.32,73,.5),(1,69,.8),(2.52,66,1.2)],
        [(0,67,.97),(1.53,71,.39),(2.04,74,.9),(3.3,71,.44)],
        [(.1,69,1.4),(2.56,64,.36),(3,66,.44),(3.54,68,.37)]]
    for bar in range(40):
        k = bar%16 if bar<32 else bar-32
        root,voicing = chords[k]
        at = 4*bar
        sparse = 16<=bar<20 or bar>=36
        for i,n in enumerate(voicing):
            s.note(at+i*.019,n,2.25,.123,'keys',i*.28-.47)
            s.note(at-.6+i*.05,n,4,.048,'pad',.53*(-1)**i,.5)
            if not sparse and i:
                s.note(at+2.55+i*.014,n,.6,.072,'keys',.26)
        s.note(at,root,1.8,.29,'bass',0,.04)
        if not sparse:
            s.note(at+2.76,root+12,.45,.16,'bass',0,.04)
            s.drums(at,'kick',.31)
            s.drums(at+2.52,'kick',.21)
            for t in (1.03,3.03):
                s.drums(at+t,'rim',.13)
            for i in range(8):
                s.drums(at+i/2+.032*(i%2),'hat',.037 if i%2 else .017)
        for j,(t,n,d) in enumerate(lines[k]):
            if sparse and j%2: continue
            s.note(at+t,n,d,.177 if not sparse else .122,'lead' if not sparse else 'glass',-.1,.43)
            if 24<=bar<32 and j==0:
                s.note(at+t+.024,n-12,d,.093,'keys',.42)
        if 8<=bar<16 or 20<=bar<36:
            for j in (0,1,2):
                s.note(at+1.77+j*.75,voicing[3-j]+12,.6,.037,'glass',.62-j*.23,.53)
    s.render('launch-bay.mp3','发射场的海风',2.5,.45,-16.5)


def space():
    s = Score(60,32,1957)
    # Two slow orbits. Pedal tones drift underneath an unanswered solo.
    sky = [(38,45,52,53,60),(34,41,50,57,60),(36,43,50,55,64),(33,40,48,55,59),
           (38,45,53,60,64),(31,43,50,53,57),(34,41,48,52,57),(33,40,50,55,59),
           (29,41,48,55,57),(36,43,50,52,59),(31,38,48,53,57),(34,41,50,57,60),
           (38,45,52,53,60),(36,43,50,55,62),(34,41,48,57,64),(33,40,50,52,59)]
    for i,notes in enumerate(sky):
        for j,n in enumerate(notes):
            s.note(i*8-2.7+j*.41,n,10.3-j*.12,[.23,.127,.103,.087,.066][j],
                   'pad',[0,-.33,.38,-.67,.6][j],.82)
    for at,n,d in [(2,76,1),(5.3,74,2),(10.1,69,1.4),(13.4,65,1),(20,67,3),
                   (32.8,64,1),(35.2,69,1),(38.3,72,2),(43.5,74,2),(50.9,69,2),
                   (60.7,64,1),(66,72,2),(68.8,76,1),(74.1,71,1),(81,67,2),
                   (86.5,62,1),(98.6,69,2),(101.3,76,2),(108.7,74,1),(115,69,1),(124,64,2)]:
        s.note(at,n,d,.117,'glass',.28*math.sin(at),1.12)
    for at,n,d in [(15,50,3.1),(21,48,3),(28.2,43,1.7),(46.5,50,2.4),(52,53,2.5),
                   (55.4,52,2.1),(70.6,48,3),(88.7,53,2.7),(92,57,2),(111,50,2.5),(119.3,52,3)]:
        s.note(at,n,d,.087,'reed',-.23,.8)
    for at,f,pan,sign in [(6,1180,-.78,-1),(24,570,.63,1),(40,1460,.82,-1),
                          (60,840,-.57,1),(76,1040,.68,-1),(94,660,-.78,1),(116,1330,.72,-1)]:
        s.radio(at,f,pan,sign)
    s.render('deep-orbit.mp3','没有回音的频率',9.2,1.34,-19.5)


if __name__ == '__main__':
    ground()
    space()
