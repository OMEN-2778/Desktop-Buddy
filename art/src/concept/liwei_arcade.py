"""Repair bench gears and arcade sprites, lit from the upper left."""
from pixelkit import P, Sprite

PREVIEW_SCALE = 6

def build():
    gear=Sprite(40,40)
    for y in range(40):
        for x in range(40):
            dx,dy=x-19.5,y-19.5
            rr=dx*dx+dy*dy
            if rr<289 and rr>37:
                gear.set(x,y,P.steel[0 if rr>240 else 1 if dx+dy>5 else 2])
    for x,y in [(36,18),(31,31),(18,36),(5,31),(1,18),(5,5),(18,1),(31,5)]:
        gear.rect(x,y,4,4,P.steel[0])
        gear.rect(x,y,3,2,P.steel[3])
    gear.rect(17,18,6,4,P.mustard[1])
    gear.rect(17,18,5,1,P.mustard[3])
    turret=Sprite.from_grid("""
      ....oo....
      ...ohho...
      ...ohmo...
      ..oohmoo..
      .ohmmmmdo.
      .omdddddo.
      ooooddoooo
      ohmmmmmmdo
      oooooooooo
    """,dict(zip("odmh",P.teal[:4])))
    drone=Sprite.from_grid("""
      ...oooo...
      ..ohmmdo..
      .ohmmmddo.
      oommomddoo
      oommmmddoo
      .oddddddo.
      ..oooooo..
      ...o..o...
    """,dict(zip("odmh",P.clay[:4])))
    heavy=Sprite.from_grid("""
      ..oooooo..
      .ohhhmmdo.
      ohmmmmdddo
      omoomooddo
      ommmmmdddo
      ommddddddo
      .oddddddo.
      ..oooooo..
    """,dict(zip("odmh",P.steel[:4])))
    return {"liwei_arcade_"+key:value for key,value in vars().items() if isinstance(value,Sprite)}
