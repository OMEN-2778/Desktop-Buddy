"""Finishing pass on the 45 px storeys. Wall fittings sit behind the objects.
Keep the 4 px openings, stair landings and all logical anchors clear.
"""
from pixelkit import P
from zlib import crc32

W, A, O, F = P.walnut, P.ash, P.oat, P.porcelain


def room(s,x,w,top,fl,role,wall,accent,theme,house,night=False):
    # Softer corners and light reflecting from the cove down onto the plaster.
    right=x+w-1
    s.vline(x,top+2,fl-4,wall[0]).vline(x+1,top+2,fl-5,wall[1])
    s.vline(right,top+1,fl-4,wall[1]).hline(x+1,right-1,top+2,wall[3])
    s.hline(x+1,right-1,fl-4,wall[1])
    seed=crc32(f'{house}/{x}/{top}'.encode())
    if role in ('bath','laundry'):
        for y in range(top+17,fl-4,6):
            s.hline(x+1,right-1,y,wall[1])
            for xx in range(x+4+(y//6%2)*4,right-1,8):
                s.vline(xx,y+1,min(y+5,fl-4),wall[1])
                s.set(xx+1,y+1,wall[3])
        s.hline(x+1,right-1,top+16,P.wall_sage[1]).hline(x+1,right-1,top+15,P.wall_sage[3])
    elif role in ('kitchen','kitchenette'):
        for y in range(fl-23,fl-5,4):
            s.hline(x+2,right-1,y,wall[1])
            for xx in range(x+3+4*(y//4%2),right-1,8):s.vline(xx,y+1,y+3,wall[1])
        # Brass rail with hanging spoons, wood spatula and a folded cloth.
        s.hline(x+6,x+26,fl-25,W[2]).hline(x+7,x+25,fl-24,A[2])
        for dx,c in [(8,P.steel),(13,P.steel),(18,A)]:
            s.vline(x+dx,fl-25,fl-20,c[1]).rect(x+dx-1,fl-21,3,3,c[2]).set(x+dx-1,fl-21,c[3])
        s.rect(x+21,fl-25,5,8,accent[2]).vline(x+22,fl-25,fl-18,accent[3]).hline(x+21,x+25,fl-19,F[3])
    elif role.endswith('stair'):
        # A different print per landing. Right half belongs to the moving actors.
        if house=='farmhouse':return
        s.rect(x+4,top+7,11,12,W[1]).rect(x+5,top+8,9,10,O[4])
        s.rect(x+6,top+9,7,7,P.sky_soft[2]).rect(x+6,top+14,7,2,accent[2])
        s.line(x+6,top+14,x+9,top+11,accent[1]).set(x+11,top+10,P.mustard[3])
        if seed%2:s.hline(x+9,x+12,top+13,accent[2])
        if seed%3==1:s.rect(x+6,top+9,7,7,O[4]).rect(x+7,top+10,5,5,accent[3]).set(x+8,top+11,O[4])
    else:
        if theme in ('cream','oak','mint','slate') and role not in ('music','atelier','sunroom'):
            # Paper motifs are staggered whole repeats within the room.
            for j,y in enumerate(range(top+7,fl-10,11)):
                for xx in range(x+6+j%2*6,right-3,12):
                    s.set(xx,y,wall[1]).set(xx+1,y-1,wall[1]).set(xx-1,y-1,wall[3])
        if role in ('bed','guest_bed','tatami','living','tea','reception'):
            for xx in range(x+5,right-12,15):
                s.hline(xx,xx+10,fl-13,wall[1]).vline(xx,fl-12,fl-6,wall[1])
                s.hline(xx+1,xx+11,fl-5,wall[3]).vline(xx+11,fl-12,fl-6,wall[3])
            s.hline(x+1,right-1,fl-15,wall[0]).hline(x+1,right-1,fl-16,wall[3])
        if role in ('bed','guest_bed','tatami') and w>=81:
            # Pinboard of small prints. The wardrobe ends 25 px from the right.
            x0=right-40
            if w>=98:
                s.rect(x0,top+6,10,13,A[0]).rect(x0+1,top+7,8,11,O[4])
                s.rect(x0+2,top+8,6,6,accent[2]).hline(x0+2,x0+5,top+9,accent[3])
                s.hline(x0+3,x0+6,top+15,O[1])
        if role in ('living','tea','dining','bed','guest_bed') and w>=78:
            # Cord, shallow enameled shade, milk glass. Keep the light pool quiet.
            cx=x+(w-45 if role=='living' else w-32 if role=='tea' else w//2 if role=='dining' else 41)
            if (role not in ('bed','guest_bed') or w<96) and not (role=='living' and w>=104):
                s.vline(cx,top+1,top+6,W[1]).hline(cx-2,cx+2,top+6,accent[1])
                s.rect(cx-3,top+7,7,2,accent[2]).hline(cx-4,cx+4,top+9,accent[0])
                s.hline(cx-2,cx,top+7,accent[3]).hline(cx-2,cx+2,top+10,P.light[0] if night else O[4])
                s.set(cx,top+11,P.light[1] if night else O[3])
    if role in ('living','bed','dining','study','guest_bed','library','tea'):
        x0=x+max(3,min(10,(w-40)//2))
        x1=min(right-3,x0+min(w-12,50))
        if x1>x0+12:
            s.rect(x0,fl+1,x1-x0,4,accent[1]).hline(x0+1,x1-2,fl+2,accent[3])
            for xx in range(x0+3,x1-3,5):s.set(xx,fl+3,O[3]).set(xx+1,fl+3,accent[2])


def valley(s,x,w,top,fl,wall):
    s.hline(x,x+w-1,top+3,W[3]).hline(x,x+w-1,top+4,W[1])
    for xx in range(x+7,x+w-3,13):
        s.set(xx,top+8,wall[1]).set(xx+1,top+7,wall[3])
    if w==40:
        for row in range(17,40,6):
            s.hline(x,x+w-1,top+row,wall[1])
            for u in range(2,w,7):s.vline(x+u,top+row,top+row+5,wall[1])
    else:
        s.hline(x+1,x+w-2,fl-16,A[2]).hline(x+1,x+w-2,fl-15,W[2])
        for u in range(4,w-9,10):
            s.rect(x+u,fl-13,8,8,wall[0]).rect(x+u+1,fl-12,6,6,wall[1])


def island(s,x,w,top,fl,wall):
    # Warm timber soffit with slatted details, sea-glass dados and beadboard.
    s.hline(x,x+w-1,top+1,P.birch[2]).hline(x,x+w-1,top+2,A[1])
    for xx in range(x+3,x+w-2,7):
        s.vline(xx,top+3,fl-6,wall[1]).vline(xx+1,top+4,fl-6,wall[3])
    if w>34:
        s.rect(x,fl-16,w,12,P.wall_sky[2])
        s.hline(x,x+w-1,fl-16,P.teal[1]).hline(x,x+w-1,fl-15,P.teal[3])
        for xx in range(x+4,x+w-1,6):
            s.vline(xx,fl-14,fl-5,P.wall_sky[1]).vline(xx+1,fl-14,fl-5,P.wall_sky[3])
