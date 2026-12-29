"""A few long wisps over the distant horizon. Painted as part of the sky
reference so sunset replaces every wisp and leaves the landscape untouched.
Moving puffs, weather and the park's little plane are separate runtime layers.
"""
import math
from pixelkit import P


def sky_bands(s, height, winter=False):
    r=P.sky_soft if winter else P.sky_day
    mid=P.snow[1] if winter else P.cedar_frost[2]
    pale=P.snow[2] if winter else P.cedar_frost[3]
    for x in range(s.w):
        a=11+round(1.1*math.sin(x/42)+.7*math.sin(x/12))
        b=16+round(1.2*math.cos(x/38)+.4*math.cos(x/9))
        c=29+round(1.7*math.sin(x/33)+.65*math.sin(x/17))
        d=36+round(1.3*math.sin(x/28)+.6*math.cos(x/15))
        for start,end,tint in ((0,a,r[1]),(a,b,mid),(b,c,r[2]),(c,d,pale),(d,height,r[3])):
            s.vline(x,start,end-1,tint)
    for x,y,w,col in [(7,9,42,mid),(67,17,29,mid),(129,6,24,mid),(203,11,35,mid),
                      (235,8,16,mid),(281,14,51,r[2]),(45,21,38,pale),(119,25,31,pale),
                      (160,28,50,pale),(252,21,27,pale),(305,24,33,pale)]:
        s.hline(x,x+w,y,col).hline(x+w//4,x+w-6,y-1,col)
        s.hline(x-4,x+4,y+2,col)
