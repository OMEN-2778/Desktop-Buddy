"""Joiner's collection: new shapes reviewed at native scale before cataloguing.
Top-left daylight, warm walnut joinery, woven oat, sage piping and brass.
"""
from pixelkit import P, Sprite
from _furniture import box, soft, grain, leg, art_print


def reading_chair():
    s=Sprite(22,24)
    for x in (3,17): leg(s,x,19,5)
    soft(s,3,1,16,16,P.sage); soft(s,2,4,18,11,P.sage)
    s.hline(6,16,3,P.sage[4])
    for x in (7,13):
        s.set(x,8,P.sage[0]).set(x+1,9,P.sage[3])
    soft(s,3,14,16,6,P.oat)
    for x in (0,17):
        soft(s,x,10,5,10,P.sage);box(s,x,10,5,4,P.walnut,1)
    s.hline(4,17,20,P.walnut[1]);return s


def settle():
    s=Sprite(58,26)
    for x in (3,29,53):leg(s,x,21,5)
    box(s,1,2,56,18,P.walnut)
    for i in range(3):
        x=4+i*17
        soft(s,x,4,16,12,P.clay);s.hline(x+3,x+12,6,P.clay[3])
        for dx in (4,11):s.set(x+dx,10,P.clay[1]).set(x+dx+1,11,P.clay[3])
        soft(s,x,16,16,6,P.oat)
    for x in (0,53):
        box(s,x,12,5,10,P.walnut,2);s.set(x+2,16,P.mustard[3])
    s.hline(5,52,22,P.walnut[1]);return s


def crt():
    s=Sprite(26,25)
    for x in (4,19):leg(s,x,22,3)
    s.line(12,6,7,0,P.steel[1]).line(13,6,19,1,P.steel[2])
    box(s,0,5,26,18,P.walnut)
    soft(s,2,8,16,12,P.steel);soft(s,3,9,14,10,P.slate)
    s.line(5,12,8,10,P.slate[3]).hline(8,12,10,P.slate[3])
    for y in (10,14):s.ellipse(21,y,2,2,P.oak[0]).set(20,y-1,P.mustard[3])
    for y in (17,19):s.hline(19,23,y,P.walnut[0])
    return s


def cinema():
    s=Sprite(45,24);box(s,0,0,45,24,P.steel,1)
    s.rect(2,2,41,19,P.slate[0]).hline(3,40,2,P.slate[1])
    for i in range(5):s.line(4+i*2,12,13+i*2,3,P.slate[1])
    s.hline(18,26,22,P.steel[3]).set(40,22,P.sage[4]);return s


def harvest_table():
    s=Sprite(49,18)
    for x in (4,42):
        box(s,x,6,4,12,P.walnut,1);s.set(x+1,10,P.oak[3])
    box(s,2,4,45,6,P.oak,1);box(s,0,1,49,6,P.oak)
    s.hline(6,16,3,P.oak[2]).hline(29,41,4,P.oak[2])
    for x in (6,39):s.set(x,8,P.walnut[1])
    return s


def moon_bed():
    s=Sprite(47,26)
    for x in (2,41): leg(s,x,20,6)
    box(s,1,2,6,21,P.walnut);s.ellipse(4,2,3,2,P.oak[2]).set(3,1,P.oak[4])
    box(s,5,17,41,5,P.oak);soft(s,6,12,39,7,P.oat)
    soft(s,7,9,11,6,P.porcelain);soft(s,17,11,28,9,P.slate)
    for x,y in ((21,13),(29,16),(37,13)):
        s.set(x,y-1,P.oat[4]).hline(x-1,x+1,y,P.oat[3]).set(x,y+1,P.oat[4])
    s.vline(18,12,17,P.oat[3]);return s


def linen_press():
    s=Sprite(27,37);box(s,1,2,25,32,P.ash);box(s,0,0,27,4,P.walnut)
    for x in (3,14):
        box(s,x,5,10,21,P.ash,1)
        for y in range(7,24,3):
            s.hline(x+2,x+7,y,P.oat[1]).hline(x+2,x+6,y+1,P.oat[3])
    for x in (10,15):s.set(x,20,P.mustard[3])
    box(s,3,27,21,5,P.ash,1);s.hline(11,15,29,P.walnut[1])
    for x in (2,22):leg(s,x,33,4)
    return s


def arch_window():
    s=Sprite(31,34)
    for x in range(2,29):
        dx=abs(x-15)
        crown=1+round(13-(max(0,169-dx*dx))**.5)
        s.vline(x,crown,30,P.walnut[0])
        s.vline(x,crown+1,29,P.walnut[3] if x<15 else P.walnut[2])
        if 4<=x<=26:
            s.vline(x,crown+3,28,P.sky_soft[1])
            s.set(x,crown+2,P.oak[3])
    s.hline(4,26,14,P.walnut[1]).hline(5,25,15,P.oak[3])
    s.vline(15,4,28,P.walnut[1]).vline(14,5,28,P.oak[2])
    for x,y in ((6,12),(19,12),(7,23),(18,25)):
        s.line(x,y,x+3,y-3,P.sky_soft[3])
    s.line(7,6,13,13,P.walnut[2]).line(23,6,17,13,P.walnut[2])
    s.rect(13,20,3,2,P.walnut[0]).set(14,20,P.mustard[3])
    box(s,0,29,31,4,P.walnut,1);s.hline(2,27,30,P.oak[3]);return s


def build():
    return dict(reading_chair=reading_chair(),settle=settle(),crt=crt(),cinema=cinema(),
                harvest_table=harvest_table(),moon_bed=moon_bed(),linen_press=linen_press(),arch_window=arch_window())
