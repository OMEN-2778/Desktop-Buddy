"""Build the four Cedar score pages, or render an exported edit to a new MP3.

Run with the dependencies of compose_cedar and (for HTML) compose_liwei_scores.
python cedar_editor.py
python cedar_editor.py --edit winter.json --out /tmp/edited.mp3
"""
import argparse
import base64
import json
from pathlib import Path
import subprocess
import tempfile

import numpy as np
import compose_cedar as c

SITE = c.ROOT.parents[1]/'prototype/music-preview'
PPQ = c.PPQ
END = 128 * PPQ
SEASONS = dict(winter='冬', spring='春', summer='夏', autumn='秋')
NAMES = {0:'钢琴', 8:'钢片琴', 24:'尼龙吉他', 25:'钢弦吉他', 45:'拨弦',
         42:'大提琴', 46:'竖琴', 71:'单簧管', 73:'长笛'}
KEYS = ['piano','pluck','glint','pizz','strings','bass','clarinet','flute','cello','drums','lead','octave','harmony']
COLORS = ['#9ccfff','#8be5ce','#f9d499','#ffbba2','#c7b2ff','#aabef0','#83dfc9',
          '#98deed','#f5b5b0','#efabd6','#93dfce','#b3d8ff','#ffce95']
LEVELS = [.060,.081,.045,.046,.034,.080,.054,.052,.041,.068,.154,.067,.064]
VERSE = ['D6','Aadd9/C♯','Gmaj7/B','D/A','Bm7','Gmaj7','A7','Dadd9']
TURN = ['Gmaj7','A','Gmaj7/B','D/F♯','Em9','Gmaj7','A7','D']


def channel_for(key, start=0):
    if key == 'lead':
        return 10 + start//(32*PPQ)
    if key == 'octave':
        return 13
    if key == 'harmony':
        return 14
    return KEYS.index(key)


def source(season):
    instruments, events, total, room = c.score(season)
    notes = {k: [] for k in ['lead','harmony'] + KEYS[:10] + ['octave']}
    originals = {}
    for i, (on, off) in enumerate(zip(events[::2], events[1::2])):
        at, channel, pitch, velocity = on
        assert on[1:3] == off[1:3] and velocity and not off[3]
        # The final phrase doubles a few long notes an octave higher.
        part = 12 if channel == 14 else 11 if channel == 13 and velocity <= 56 else min(channel, 10)
        key = KEYS[part]
        grid = PPQ//4 if part >= 10 else 1
        start = max(0, round(at * END / (total * grid)) * grid)
        length = min(END - start, round((off[0] - at) * END / total))
        assert length > 0
        row = dict(id=f'n{i}', pitch=pitch, start=start, length=length,
                   gain=round(LEVELS[part] * velocity / 65, 4))
        notes[key].append(row)
        originals[key, row['id']] = (row, on, off)
    tracks = {k:v for k,v in notes.items() if v}
    return instruments, total, room, tracks, originals


def encode(samples, channels, path):
    subprocess.run(['ffmpeg','-loglevel','error','-n','-f','f32le','-ar',str(c.R),
                    '-ac',str(channels),'-i','pipe:0','-b:a',f'{channels*96}k',str(path)],
                   check=True, input=samples.astype('<f4').tobytes())


def edited_events(project, season, tracks, originals, total):
    if (project.get('score') != f'cedar-{season}-v2' or project.get('bpm') != c.TAKES[season][0]
            or project.get('ticksPerBeat') != PPQ or set(project['tracks']) != set(tracks)):
        raise ValueError('曲目版本、速度或声部不符')
    result = []
    for key, notes in project['tracks'].items():
        seen = set()
        if len(notes) > 2500:
            raise ValueError('音符过多')
        for n in notes:
            ident, pitch, start, length = (n[x] for x in ('id','pitch','start','length'))
            if (not isinstance(ident, str) or not 1 <= len(ident) <= 48 or ident in seen
                    or not all(type(x) is int for x in (pitch,start,length))
                    or not (24 <= pitch <= 100 and 0 <= start < start+length <= END)):
                raise ValueError('无效或重复音符')
            seen.add(ident)
            at, duration = round(start * total / END), round(length * total / END)
            channel = channel_for(key,start)
            velocity = 70 if key == 'lead' else 53
            if (old := originals.get((key, ident))):
                # Keep human timing, release tails and velocity wherever untouched.
                row, on, off = old
                velocity = on[3]
                if row['start'] == start:
                    at, channel = on[:2]
                if row['length'] == length:
                    duration = off[0] - on[0]
            result.extend([(at, channel, pitch, velocity), (at+duration, channel, pitch, 0)])
    return result


def render(project, out):
    season = next(s for s in SEASONS if project['score'] == f'cedar-{s}-v2')
    inst, total, room, tracks, originals = source(season)
    events = edited_events(project, season, tracks, originals, total)
    if not events or out.exists() or out.suffix.lower() != '.mp3':
        raise ValueError('请检查音符，并指定新的 MP3 文件')
    encode(c.mix(c.render(inst, events, total), room), 2, out)


def samples(inst, originals, data):
    # One mono bank per take. Share samples across identical GM programs.
    pitches = {}
    for _,on,_ in originals.values():
        _,ch,pitch,_ = on
        pitches.setdefault(ch,set()).add(pitch)
    events, offsets, regions = [], {}, {}
    clip = 2.25
    step = 4*c.R
    for ch, values in pitches.items():
        keys = sorted(values) if ch == 9 else list(range(min(values)-1,max(values)+3,4))
        regions[ch] = dict(pitches=keys, offsets=[])
        for pitch in keys:
            key = (ch == 9, inst[ch][0], pitch)
            if key not in offsets:
                i = len(offsets)
                offsets[key] = i*clip
                events.extend([(i*step,ch,pitch,75), (i*step+2*c.R,ch,pitch,0)])
            regions[ch]['offsets'].append(offsets[key])
    wave = c.render(inst,events,len(offsets)*step+5*c.R).mean(axis=1)
    clips = []
    for i in range(len(offsets)):
        v = wave[i*step:i*step+int(clip*c.R)]
        assert np.abs(v).max() > 0
        clips.append(v * (.65/np.abs(v).max()))
    with tempfile.TemporaryDirectory() as folder:
        path = Path(folder)/'bank.mp3'
        encode(np.concatenate(clips), 1, path)
        data['sampleUrl'] = 'data:audio/mpeg;base64,'+base64.b64encode(path.read_bytes()).decode()
    data['sampleSeconds'] = clip
    data['sampleRegions'] = {k:regions[channel_for(k)] for k in data['tracks']}
    data['sectionSamples'] = {'lead':[regions[ch] for ch in range(10,14)]}


def build(season):
    from compose_liwei_scores import build_editor
    inst,total,_,tracks,originals = source(season)
    bpm, leads, pluck, glint, _ = c.TAKES[season]
    name = SEASONS[season]+'季'
    labels = ['钢琴和弦','分解和弦 · '+NAMES[pluck],'高音点缀 · '+NAMES[glint],'弦乐拨奏',
              '弦乐长音','低音提琴','单簧管回应','长笛回应','大提琴','打击乐','主旋律','尾段高八度','主旋律和声 · '+NAMES[inst[14][0]]]
    data = dict(score=f'cedar-{season}-v2', bpm=bpm, ticksPerBeat=PPQ, bars=32,
                pitchMin=24,pitchMax=100, defaultTrack='lead',download=f'雪松镇-{name}-修改稿.json',
                parts={k:('drum' if k=='drums' else k) for k in tracks},
                colors=dict(zip(KEYS,COLORS)), labels=dict(zip(KEYS,labels)),
                pans={k:(inst[channel_for(k)][1]-64)/64 for k in tracks},
                sections=[f'{part} · {NAMES[prog]}' for part,prog in
                          zip(['主题','变奏','展开','回归'],leads) for _ in range(2)],
                chords=VERSE*2+TURN+VERSE, tracks=tracks,
                referenceUrl=f'../map-test/audio/BGM/cedar/{season}.mp3?v=theme2')
    assert sorted(edited_events(data,season,tracks,originals,total)) == sorted(c.score(season)[1])
    samples(inst, originals, data)
    page = SITE/f'cedar-{season}.html'
    build_editor(dict(name='邮船靠岸以前 · '+name,state='雪松镇 · '+name,bpm=bpm),data,page)
    links = ''.join(f'<a href="./cedar-{s}.html?v=theme2"'+(' aria-current="page"' if s==season else '')+
                    f'>{v}季</a>' for s,v in SEASONS.items())
    nav = f"""<nav class="cedar" aria-label="雪松镇四季">雪松镇 {links}
      <label><input id="reference" type="checkbox"> 对听游戏原曲</label></nav>"""
    style = """.cedar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:12px 0;font-weight:600}
    .cedar a{color:inherit;padding:5px 10px;border-radius:8px;text-decoration:none}
    .cedar a[aria-current],.cedar a:hover{background:#14695e;color:white}
    .cedar label{margin-left:auto;cursor:pointer}"""
    html = page.read_text().replace('./#liwei-studies','./#cedar').replace('</style>',style+'</style>')
    html = html.replace('<section class="studio"',nav+'\n  <section class="studio"')
    page.write_text(html)
    print(page.name,len(originals),len(tracks),flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--edit',type=Path)
    parser.add_argument('--out',type=Path)
    args = parser.parse_args()
    if args.edit and args.out:
        render(json.loads(args.edit.read_text(encoding='utf-8')),args.out)
    elif args.edit or args.out:
        parser.error('--edit and --out must be used together')
    else:
        for s in SEASONS:
            build(s)
