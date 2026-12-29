"""栗尾市 interiors. Same floor and furniture coordinates as the home controller."""
from pathlib import Path

from PIL import Image, ImageColor, ImageDraw
from pixelkit import P
from infei_bed_covers import cover

ROOM = Path(__file__).resolve().parents[2] / 'out/concept/autumn_detective_inside.png'
GUEST_QUILT = ['#817361', '#9e9280', '#cbbfae', '#e2d8c9', '#f3ede3']
RESIDENT_QUILT = ['#59616e', '#777c84', '#a1a9b0', '#c3c8ca', '#e0e0d9']


def recolor(room, bounds, colors):
    palette = {ImageColor.getrgb(k): ImageColor.getrgb(v) for k, v in colors.items()}
    patch = room.crop(bounds)
    patch.putdata([palette.get(p, p) for p in patch.getdata()])
    room.paste(patch, bounds[:2])


def interiors():
    base = Image.open(ROOM).convert('RGB')
    office, hotel = base.copy(), base.copy()
    hotel.paste(hotel.crop((130,33,131,53)).resize((43,20),Image.Resampling.NEAREST),(84,33))
    # A subdued office at street level, warm walls and pale trim in the inn.
    recolor(office,(7,63,211,109),{'#a89a8a':P.sea_grey[3],'#7d7266':P.sea_grey[2]})
    recolor(hotel,(7,6,210,109),{'#a89a8a':P.wall_cream[3],'#7d7266':P.sea_glass[1],
                              '#6b4a37':P.wood[3],'#4a3329':P.wood[2],'#8c6648':P.wood[4]})
    recolor(office,(98,38,125,48),dict(zip(GUEST_QUILT[2:],RESIDENT_QUILT[2:])))

    def paint(room):
        d=ImageDraw.Draw(room)
        def box(x,y,w,h,tone):
            d.rectangle((x,y,x+w-1,y+h-1),fill=tone)
        return box

    box=paint(office)
    # Leave the board and cabinet to the furniture renderer.
    box(160,94,11,2,P.wall_cream[3]);box(168,93,9,2,P.oat[3])
    box(179,92,9,3,P.walnut[1]);box(180,92,7,1,P.wall_cream[3])
    box(158,103,9,2,P.mustard[2]);box(185,103,8,2,P.mustard[2])

    box=paint(hotel)
    # Clear counter and wall for the separate bell, luggage and key rack.
    box(153,83,15,13,P.wall_cream[3])
    box(151,101,18,5,P.teal[1]);box(176,101,18,5,P.teal[1])
    box(26,40,24,6,P.teal[1]);box(26,40,24,1,P.teal[3]);box(26,46,24,2,P.teal[0])
    for x in range(28,50,4):box(x,42,2,1,P.teal[3])
    return office,hotel


def sleep_overlays():
    return [cover(44,quilt).to_image() for quilt in (GUEST_QUILT,RESIDENT_QUILT,P.teal)]
