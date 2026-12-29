"""Folding repair stand on Workers' Street. 39×27, upper-left light."""
from pixelkit import P, Sprite

PREVIEW_SCALE = 8


def build():
    s = Sprite(39, 27)
    wood, iron, cloth, brass = P.oak, P.cedar_slate, P.cedar_teal, P.mustard
    # Oak top, folding legs, small canvas tool roll below the lip.
    for x in (4, 32):
        s.rect(x, 16, 3, 10, wood[0]).rect(x, 19, 1, 6, wood[3])
        s.rect(x-1, 25, 5, 2, iron[0])
    s.rect(4, 22, 31, 3, wood[0]).hline(5, 32, 22, wood[2])
    s.rect(7, 17, 24, 7, cloth[0]).rect(8, 18, 22, 5, cloth[2])
    for x in (10, 15, 20, 25):
        s.rect(x, 19, 3, 4, cloth[1]).hline(x, x+2, 19, cloth[4])
        s.set(x+1, 21, brass[3])
    s.rect(1, 14, 37, 5, wood[0]).rect(2, 14, 35, 4, wood[2])
    s.hline(2, 36, 15, wood[4]).hline(2, 36, 16, wood[1])
    for x in (4, 8, 31, 34):
        s.set(x, 17, wood[4])

    # Portable shortwave radio and whip, matched to the workbench display.
    s.line(21, 7, 26, 1, iron[0]).line(22, 7, 26, 2, iron[3])
    s.rect(25, 0, 2, 2, iron[1])
    s.rect(11, 5, 16, 11, P.walnut[0]).rect(12, 6, 14, 9, P.clay[2])
    s.hline(12, 25, 6, P.clay[4]).vline(25, 7, 14, P.clay[1])
    s.rect(13, 8, 11, 5, iron[0]).rect(14, 9, 5, 2, brass[3])
    s.set(16, 10, brass[0]).hline(14, 15, 9, brass[4])
    s.vline(20, 9, 11, iron[3]).vline(22, 9, 11, iron[3])
    s.rect(22, 13, 2, 2, brass[2]).set(22, 13, brass[4])

    # Driver cup to the left, copper wire reel to the right.
    s.vline(6, 6, 12, iron[0]).rect(5, 5, 2, 4, P.cedar_berry[2])
    s.line(8, 11, 9, 6, iron[1]).rect(8, 6, 2, 3, brass[3])
    s.rect(4, 10, 7, 5, cloth[0]).rect(5, 11, 5, 3, cloth[2])
    s.hline(5, 8, 11, cloth[4])
    s.rect(28, 9, 7, 6, brass[0]).rect(29, 10, 5, 4, P.cedar_honey[2])
    s.hline(28, 34, 9, iron[1]).hline(28, 34, 14, iron[1])
    s.hline(29, 31, 11, brass[4]).hline(29, 32, 13, brass[3])
    return {"liwei_repair_stall": s}
