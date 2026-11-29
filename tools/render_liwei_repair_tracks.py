"""Render the three original repair mini-game loops with FluidSynth and TimGM6mb."""
import argparse
import ctypes as ct
from ctypes.util import find_library
from pathlib import Path
import subprocess
import tempfile
import wave

import numpy as np

RATE = 44100
DEST = Path(__file__).resolve().parents[1] / "AUDIO_LIBRARY/LIWEI"

# Chords are (bass, upper voicing). Each group of four bars is a musical phrase.
TRACKS = (
    ("repair-paper", "纸上画个圈", 92, (4, 11, 24, 35),
     [(48,(55,59,62,64)),(45,(55,60,64,71)),(53,(57,60,64,67)),(55,(57,62,65,71)),
      (52,(55,59,62,67)),(45,(55,60,64,69)),(50,(53,57,60,64)),(55,(59,62,65,69)),
      (41,(57,60,64,67)),(43,(59,62,64,67)),(40,(56,59,62,65)),(45,(57,60,64,67)),
      (50,(57,60,64,65)),(53,(57,60,62,69)),(43,(60,62,65,69)),(43,(59,62,65,67))],
     [(64,67,69,67),(64,60,64,None),(65,69,72,69),(67,None,62,59),
      (64,67,71,None),(72,69,64,None),(65,64,60,57),(59,62,65,67),
      (69,None,72,76),(74,71,67,None),(65,68,71,74),(72,69,None,64),
      (65,69,72,74),(76,72,69,None),(67,69,72,74),(71,None,67,62)]),
    ("repair-turn", "齿轮散步", 108, (5, 12, 80, 33),
     [(50,(57,61,64,66)),(47,(57,62,66,69)),(43,(57,59,62,66)),(45,(55,59,61,64)),
      (42,(57,61,64,69)),(47,(57,59,62,66)),(52,(55,59,62,66)),(45,(55,61,62,67)),
      (43,(55,59,62,66)),(42,(54,57,61,64)),(47,(54,57,62,69)),(45,(57,61,64,69)),
      (52,(55,59,62,66)),(43,(55,59,62,64)),(45,(57,62,64,66)),(45,(55,57,61,64))],
     [(66,69,73,69),(66,62,64,66),(67,None,71,74),(73,71,69,None),
      (69,73,76,73),(74,71,66,None),(67,66,62,64),(65,67,69,73),
      (71,74,78,None),(76,73,69,None),(66,69,71,74),(73,None,69,64),
      (67,71,74,76),(74,71,67,None),(66,69,74,76),(73,69,None,64)]),
    ("repair-power", "工作台通电", 104, (2, 81, 62, 38),
     [(45,(55,60,64,71)),(41,(57,60,64,67)),(48,(55,60,62,67)),(43,(57,62,65,71)),
      (45,(55,60,64,67)),(50,(57,60,64,65)),(41,(53,57,60,64)),(40,(56,59,62,65)),
      (48,(55,59,62,64)),(43,(55,59,62,69)),(45,(55,60,64,67)),(41,(57,60,64,69)),
      (50,(55,57,60,65)),(41,(57,60,62,65)),(40,(57,59,64,69)),(40,(56,59,62,64))],
     [(64,None,69,72),(69,67,65,None),(67,72,74,76),(74,71,67,None),
      (69,72,76,None),(77,76,72,69),(72,69,65,None),(68,71,74,76),
      (76,79,None,74),(71,74,76,None),(72,69,76,79),(81,None,76,72),
      (74,77,76,72),(69,72,77,None),(76,74,71,69),(68,71,74,None)]),
)


def arrange(chords, melody, style):
    events = []

    def hit(channel, pitch, beat, length, velocity):
        assert beat == int(beat), "Every onset is on a quarter-note beat"
        events.extend(((beat, 1, channel, pitch, velocity), (beat + length, 0, channel, pitch, 0)))

    # Head, alternate voicings, bridge, reduced reprise, then a short turnaround.
    phrases = (0, 4, 0, 4, 8, 12, 8, 12, 0, 4, 8, 12, 0, 4, 8, 12)
    for bar, start in enumerate(phrases[index//4]+index%4 for index in range(64)):
        root, voicing = chords[start]
        pulse = bar * 4
        section = bar // 8
        bridge = section in (2,3,5)
        sparse = section == 4
        tail = bar >= 62
        for index, note in enumerate(voicing):
            hit(0, note, pulse, 3.83 if sparse else 1.91, 57 + index*2 + style*2)
            if not sparse:
                hit(0, note, pulse+2, 1.73, 50 + index*2)
        if bridge or section == 6:
            hit(4,voicing[0]+12,pulse,3.8,41)
            hit(4,voicing[2]+12,pulse,3.8,39)
        bass = (root, root+12, voicing[0]-12, root+7)
        for beat in ((0,2) if sparse or tail else (0,1,2,3)):
            hit(3,bass[beat]-12,pulse+beat,.78 if beat%2==0 else .63,75 if beat in (0,2) else 56)
        phrase=melody[start]
        for beat, pitch in enumerate(phrase):
            if pitch is None or (tail and beat > 1) or (sparse and beat == 1):
                continue
            voice=2 if section in (1,3,4,7) else 1
            lift=12 if style==1 and section==6 and pitch<72 else 0
            held=beat==3 or phrase[beat+1] is not None
            hit(voice,pitch+lift,pulse+beat,.78 if held else 1.72,74 - beat*3)
            if section in (5,6) and beat in (0,2):
                hit(2 if voice==1 else 1,pitch-12,pulse+beat,.67,47)
        if section in (1,3,5,6) and not tail and bar%4!=3:
            hit(2,voicing[(bar+1)%4]+12,pulse+3,.52,43)
        hit(9,36,pulse,.15,90 if style==2 else 77)
        if not tail:
            hit(9,36,pulse+2,.15,78 if style==2 else 65)
            hit(9,37,pulse+2,.16,49 if style==0 else 57)
        for beat in ((0,2) if sparse or tail else (0,1,2,3)):
            hit(9,42 if style!=0 else 69,pulse+beat,.10,43 if beat%2==0 else 29)
        if bar%8==7 and not tail:
            hit(9,45,pulse+3,.25,44+style*3)
    return sorted(events)


class SamplePlayer:
    def __init__(self, font, programs):
        self.lib = ct.CDLL(find_library("fluidsynth") or "libfluidsynth.so.3")
        ptr, integer = ct.c_void_p, ct.c_int
        for name, result, types in (
            ("new_fluid_settings",ptr,[]),("fluid_settings_setnum",integer,[ptr,ct.c_char_p,ct.c_double]),
            ("new_fluid_synth",ptr,[ptr]),("fluid_synth_sfload",integer,[ptr,ct.c_char_p,integer]),
            ("fluid_synth_program_select",integer,[ptr,integer,integer,integer,integer]),
            ("fluid_synth_cc",integer,[ptr,integer,integer,integer]),("fluid_synth_noteon",integer,[ptr,integer,integer,integer]),
            ("fluid_synth_noteoff",integer,[ptr,integer,integer]),
            ("fluid_synth_write_float",integer,[ptr,integer,ptr,integer,integer,ptr,integer,integer]),
            ("delete_fluid_synth",None,[ptr]),("delete_fluid_settings",None,[ptr]),
        ):
            fn=getattr(self.lib,name)
            fn.restype,fn.argtypes=result,types
        self.settings=self.lib.new_fluid_settings()
        self.lib.fluid_settings_setnum(self.settings,b"synth.sample-rate",RATE)
        self.synth=self.lib.new_fluid_synth(self.settings)
        bank=self.lib.fluid_synth_sfload(self.synth,str(font).encode(),0)
        if bank<0:
            self.close()
            raise RuntimeError(f"Unable to open {font}")
        for channel, program, pan, gain in zip((0,1,2,3,4,9),(*programs,89,0),(57,70,49,64,79,64),(76,97,87,88,48,83)):
            self.lib.fluid_synth_program_select(self.synth,channel,bank,128 if channel==9 else 0,program)
            self.lib.fluid_synth_cc(self.synth,channel,10,pan)
            self.lib.fluid_synth_cc(self.synth,channel,7,gain)
            self.lib.fluid_synth_cc(self.synth,channel,91,22 if channel in (0,1,2,4) else 5)

    def draw(self, output, start, end):
        if end<=start:
            return
        address=output.ctypes.data+start*8
        self.lib.fluid_synth_write_float(self.synth,end-start,address,0,2,address,1,2)

    def close(self):
        self.lib.delete_fluid_synth(self.synth)
        self.lib.delete_fluid_settings(self.settings)


def render(track, style, font, destination):
    stem, title, tempo, programs, chords, melody=track
    events=arrange(chords,melody,style)
    length=round(256*60*RATE/tempo)
    output=np.zeros((length,2),dtype=np.float32)
    player=SamplePlayer(font,programs)
    try:
        # Warm the synth through one complete pass so the loop starts with its own ambience.
        for _ in range(2):
            position=0
            for beat,on,channel,pitch,velocity in events:
                end=round(beat*60*RATE/tempo)
                player.draw(output,position,end)
                position=end
                if on:
                    player.lib.fluid_synth_noteon(player.synth,channel,pitch,velocity)
                else:
                    player.lib.fluid_synth_noteoff(player.synth,channel,pitch)
            player.draw(output,position,length)
    finally:
        player.close()
    output*=min(.79/np.abs(output).max(),.087/np.sqrt(np.mean(output**2)))
    pcm=(output*32767).astype("<i2")
    with tempfile.TemporaryDirectory() as temporary:
        raw=Path(temporary)/"loop.wav"
        with wave.open(str(raw),"wb") as handle:
            handle.setparams((2,2,RATE,len(pcm),"NONE","not compressed"))
            handle.writeframes(pcm.tobytes())
        subprocess.run(["ffmpeg","-nostdin","-loglevel","error","-y","-i",str(raw),"-codec:a","libmp3lame",
                        "-q:a","5","-metadata","title="+title,str(destination/(stem+".mp3"))],check=True)
    print(f"{title} · {tempo} BPM · {length/RATE:.1f}s")


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--soundfont",type=Path,default=Path("/usr/share/sounds/sf2/TimGM6mb.sf2"))
    parser.add_argument("--output",type=Path,default=DEST)
    args=parser.parse_args()
    args.output.mkdir(parents=True,exist_ok=True)
    for index, track in enumerate(TRACKS):
        render(track,index,args.soundfont,args.output)
