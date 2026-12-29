"""Regenerate the three offline OFL subsets with fontTools. See art/fonts/listening."""
from pathlib import Path
from sys import argv
from fontTools.ttLib import TTFont
from fontTools.subset import Options, Subsetter
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT/'art/fonts/listening'


def build(source, name, chars, weight=None):
    font = TTFont(source)
    if weight:
        font = instantiateVariableFont(font, {'wght': weight})
    opts = Options()
    opts.name_IDs += [13,14]
    sub = Subsetter(options=opts)
    sub.populate(text=chars)
    sub.subset(font)
    for rec in font['name'].names:
        if rec.nameID in (1, 3, 4, 6, 16):
            rec.string = name.encode(rec.getEncoding())
    font.flavor = 'woff'
    font.save(OUT/(name+'.woff'))


if __name__ == '__main__':
    cjk, rounded, display = argv[1:]
    src = list((ROOT/'prototype/map-test/idle').glob('*.js'))
    src += [ROOT/'prototype/demo/locales'/f'{k}.json' for k in ('music','focus','hud')]
    letters = ''.join(p.read_text() for p in src)
    western = ''.join(chr(i) for i in range(32,256))+'’‘“”·–—…♪'
    build(cjk, 'BuddyRoundSC', ''.join(sorted(set(ch for ch in letters if ord(ch)>255))))
    build(rounded, 'BuddyRound', western, 750)
    build(display, 'BuddyDigits', western, 700)
