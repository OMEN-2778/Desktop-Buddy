"""Assemble the listening room's cutout layers at build time."""
from pathlib import Path
from PIL import Image, ImageFilter

ART = Path(__file__).resolve().parents[1]/'art/out/concept'

# Small motifs that don't have a matching quest or harvest icon.
NEW = {
 'plane': [
 '.............kk.','............kcck','.....kk....kccwk','....kwwkk.kccwk.',
 '.....kwwwkccwk..','......kwccwwk...','.......kcwwwk...','......kcwwwwwk..',
 '.....kcwwkkwwk..','....kcwwk..kwwk.','.kkkcwwk....kwk.','krrcwkk......k..',
 '.kcwk...........','..kwk...........','..krk...........','...k............'],
 'rocket': [
 '.......k.......','......krk......','.....kprrk.....','....kprrrrk....',
 '....kwwwwwk....','....kwkkkwk....','...kwkbcskwk...','...kwkscbkwk...',
 '..krkwkkkwkrk..','.krrkwwwwwkrrk.','.krkkswwwskkrk.','..k..kkkkk..k..',
 '.....kyyyk.....','......ywy......','......yyy......','.......y.......'],
 'radio': [
 '..........k....','.........k.....','..kkkkkkk......','.kwwwwwsk......',
 'kkkkkkkkkkkkkk.','kppppppppppprk.','kprrrrrrrrrrrk.','krkkkkkkwkkkrk.',
 'krksyyykcwwsrk.','krkkkkkkwsssrk.','krbbbbbbwkckrk.','krkkkkkkwwwwrk.',
 'krrrrrrrrrrrrk.','.kkkkkkkkkkkk..','..kk......kk...'],
 'record': [
 '.....kkkkk.....','...kkbbbbbkk...','..kbcbbbbbbbk..','.kbccbbbbbbbbk.',
 '.kbcsbbrrbbbbk.','kbcsbrrrrrbbbbk','kbbbrppprrrbbbk','kbbbrrrwrrrbbbk',
 'kbbbrrrrrrrbbbk','kbbbbrrrrrbscck','.kbbbbrrbbbcbk.','.kbbbbbbbbcbsk.',
 '..kbbbbbbbbbk..','...kkbbbbbkk...','.....kkkkk.....'],
 'mug': [
 '...s..s......','..s....s.....','...s..s......','.kkkkkkkkk...',
 'kwooooooowk..','kwwwwwwwwwkk.','kwpwwppwwkswk','kwrrrrprwkwsk','kwprrrrwwkkk.',
 'kswprrwwsk...','kswwwwwwsk...','.kkkkkkkk....','kwwwwwwwwwwk.','.kkkkkkkkkk.'],
 'leaf': [
 '.......k.......','......krk......','......kyk......','..kk.kpyyk.kk..',
 '..kykpyyykkpk..','k.koryykyyrok.k','kykyyoykyoyykyk','.kryyykkkyyyrk.',
 '..krrrkkkrrrk..','.kkorrpkprrokk.','..krrrpkprrrk..','...kkkkokkkk...',
 '.......ok......','......kk.......'],
 'flake': [
 '......k......','....k.b.k....','..k..cbc..k..','..bc..w..cb..',
 '.k.bc.w.cb.k.','..c.cwcwc.c..','kbbwwwcwwwbbk','..c.cwcwc.c..',
 '.k.bc.w.cb.k.','..bc..w..cb..','..k..cbc..k..','....k.b.k....','......k......'],
}
COLORS = dict(k='#40354e',c='#9cd6ec',s='#b9cede',b='#56639b',y='#ffd071',o='#885e55',
              w='#f7f6fb',p='#f5c9c4',r='#e1725b')


def stickers(encode):
    items = {}
    for prefix,keys in [
        ('quest','house heart moon star gift flower book cake map letter note lantern lens suona repair rabbit windmill seedling footprints phone basket key'),
        ('farm','watermelon shave_ice corn wool pumpkin mushroom orange peach seaglass crab coconut_water shell shell_chime fish apple strawberry hat juice gift tomato')]:
        for key in keys.split():
            items[key]=Image.open(ART/f'{prefix}_icon_{key}.png').convert('RGBA')
    for key,rows in NEW.items():
        item = Image.new('RGBA',(max(map(len,rows)),len(rows)))
        for y,row in enumerate(rows):
            for x,c in enumerate(row):
                if c!='.':
                    item.putpixel((x,y),tuple(bytes.fromhex(COLORS[c][1:]))+(255,))
        items[key]=item
    tile=48
    sheet=Image.new('RGBA',(tile*8,tile*((len(items)+7)//8)))
    for i,icon in enumerate(items.values()):
        icon=icon.crop(icon.getbbox())
        ratio=38/max(icon.size)
        icon=icon.resize(tuple(round(n*ratio) for n in icon.size),Image.Resampling.NEAREST)
        stamp=Image.new('RGBA',(tile,tile))
        at=((tile-icon.width)//2,(tile-icon.height)//2-1)
        stamp.paste(icon,at)
        alpha=stamp.getchannel('A').filter(ImageFilter.MaxFilter(5))
        base=Image.new('RGBA',stamp.size)
        base.paste((61,49,83,76),(1,3,tile+1,tile+3),alpha)
        base.paste((255,254,247,255),(0,0,tile,tile),alpha)
        base.alpha_composite(stamp)
        sheet.paste(base,(tile*(i%8),tile*(i//8)))
    return dict(src=encode(sheet),keys=list(items))
