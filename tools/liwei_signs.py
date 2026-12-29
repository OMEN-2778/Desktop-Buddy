"""Make a tiny strip of English lettering for the original Liwei artwork.

The Chinese lettering stays in the shipped map. Replay the sign painters to
recover just the backing pixels that were under those glyphs, including trim,
rivets and the hotel's bed emblem. No dependency on an installed Latin font.
"""
import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageChops

from _liwei_plan import BLOCKS, W, H, Town, warm_haze
from _liwei_details import mine_portal
from _liwei_streets import storefront, bazaar
from pixelkit import P

CATALOG = Path(__file__).resolve().parents[1] / 'prototype/demo/locales/signsLiwei.json'

# Pixel capitals for the 9 to 11 pixel-high writing areas. One hex digit
# per row (four columns), with alternate widths on narrow and wide letters.
CAPS = {
    'A':'699f999', 'B':'e99e99e', 'C':'7888887', 'D':'e99999e',
    'E':'f88e88f', 'F':'f88e888', 'G':'788b997', 'H':'999f999',
    'I':'7222227', 'J':'1111196', 'K':'99aca99', 'L':'888888f',
    'N':'9ddbb99', 'O':'6999996', 'P':'e99e888', 'Q':'69999b7',
    'R':'e99ea99', 'S':'788611e', 'T':'7222222', 'U':'9999996',
    'V':'5555522', 'X':'9996999', 'Y':'5552222', 'Z':'f11248f',
    'M':(17,27,21,21,17,17,17), 'W':(17,17,17,21,21,21,10),
    ' ':(0,)*7,
}


def lettering(label):
    glyphs = []
    narrow = {'C':'3444443','I':'1111111','H':'5557555','A':'2557555','L':'4444447'}
    for char in label:
        rows = narrow.get(char,CAPS[char]) if label in ('CITY HALL','LAUNDRY','OLD MINE') else CAPS[char]
        if isinstance(rows, str):
            rows = [int(v,16) for v in rows]
        glyphs.append((max(1,max(rows).bit_length()),rows))
    width = sum(w+1 for w,_ in glyphs)-1
    mask = Image.new('1',(width,7))
    left = 0
    for w,rows in glyphs:
        for y,bits in enumerate(rows):
            for x in range(w):
                if bits & (1 << (w-x-1)):
                    mask.putpixel((left+x,y),1)
        left += w+1
    return mask


def chestnut():
    # The stall's 10x7 hanging tag can only fit one Chinese character.
    # Use its product as the international symbol instead of squeezing text.
    pic = Image.new('RGBA',(10,7),P.oat[3])
    draw = ImageDraw.Draw(pic)
    colors = dict(k=P.walnut[0],b=P.clay[2],h=P.mustard[3],l=P.clay[1],t=P.oak[3])
    for y,row in enumerate(('....k.....','...kbbk...','..kbhlbk..',
                             '.kbhbbblk.','.kbbbblk..','..kttttk..','...kkkk...')):
        for x,ch in enumerate(row):
            if ch!='.':
                draw.point((x,y),colors[ch])
    return pic


class SignCollector(Town):
    def __init__(self, labels):
        super().__init__(4)
        self.im = Image.new('RGBA',(W,H))
        self.d = ImageDraw.Draw(self.im)
        self.labels_en = labels
        self.scenery = []
        self.snowy = False
        self.theme = 'autumn'
        self.boards = []

    def text(self,x,y,t,n=10,c=None):
        # Record only the sign faces, at the native coordinates supplied by
        # the shop, market and mine artists. Nearby windows are never copied.
        key,label = self.labels_en[t] if t!='栗' else ('chestnut',None)
        x0,y0 = x-4,y
        box = (x0,y0,x+len(t)*n+5,y+n+6)
        blank = self.im.crop(box)
        super().text(x,y,t,n,c)
        original = self.im.crop(box)
        mask = ImageChops.difference(original.convert('RGB'),blank.convert('RGB'))
        l,top,r,bottom = mask.getbbox()
        if key=='chestnut':
            self.boards.append((key,x,y+2,chestnut()))
            return
        else:
            glyphs = lettering(label)
            if glyphs.width > (r-l)+8:
                raise ValueError(f'{key}: {label} too long for the sign')
            u = (l+r-glyphs.width+1)//2
            v = (top+bottom-glyphs.height+1)//2
            # Keep the tiny brass strip and carved frame above the text.
            if key=='toilet':
                v -= 1
            blank.paste(c or P.oat[3],(u,v,u+glyphs.width,v+glyphs.height),glyphs)
        changed = ImageChops.difference(blank.convert('RGB'),original.convert('RGB')).getbbox()
        if changed is None or 0 in changed[:2] or changed[2]>=blank.width:
            raise ValueError(f'Clipped or empty translation for {key}')
        self.boards.append((key,x0+changed[0],y0+changed[1],blank.crop(changed)))

    def collect(self):
        for i,block in enumerate(BLOCKS):
            if block[1]:
                storefront(self,i,block)
        bazaar(self)
        self.roaster(528,1390)
        self.facade(1438,mine_portal,678,1438)
        return self.boards


def sign_catalog():
    labels = json.loads(CATALOG.read_text(encoding='utf-8'))
    return {v['zh-CN']:(k,v['en']) for k,v in labels.items()}


def sign_sheet(layout, encode):
    boards = SignCollector(sign_catalog()).collect()
    height = max(pic.height for *_,pic in boards)
    sheet = Image.new('RGBA',(sum(pic.width+1 for *_,pic in boards),height*2))
    entries = []
    offset = 0
    for key,x,y,pic in boards:
        w,h = pic.size
        if pic.getchannel('A').getextrema() != (255,255):
            raise ValueError(f'Missing sign backing for {key}')
        # Some short shops sit off the walkable route and have no cover.
        layer = next((i for i,(l,t,r,b,*_) in enumerate(layout['facades'])
                      if l<=x and t<=y and r>=x+w and b>=y+h),None)
        # The hanging cart tag is in front of a hole in the market facade.
        if key == 'chestnut':
            layer = None
        sheet.paste(pic,(offset,0))
        sheet.paste(warm_haze(pic),(offset,height))
        entries.append(dict(id=key,x=x,y=y,w=w,h=h,u=offset,layer=layer))
        offset += w+1
    return dict(src=encode(sheet),rowHeight=height,entries=entries)
