"""Generate nine-slice two-pixel steps once at build time, never on resize."""
from io import BytesIO
from base64 import b64encode
from PIL import Image, ImageDraw


def _frame(radius, width, colors):
    size = radius * 2 + 2
    image = Image.new('RGBA', (size, size))
    paint = ImageDraw.Draw(image)
    edge, face, hi, lo = ['#' + c for c in colors.split()]
    for inset in (0, width):
        r = radius - inset
        for y in range(inset, size - inset, 2):
            d = max(0, radius - min(y + 1, size - y - 1))
            start = inset + 2 * round((r - (r*r - d*d)**.5)/2)
            c = edge if not inset else hi if y == inset else lo if y >= size-inset-4 else face
            paint.rectangle((start, y, size-start-1, y+1), fill=c)
    data = BytesIO()
    image.save(data, format='PNG')
    png = b64encode(data.getvalue()).decode()
    return 'url(data:image/png;base64,'+png+')'


def _glass_rim(radius):
    # Clear center lets CSS sample the real backdrop beneath the panel.
    return _frame(radius, 2, 'ffffffd8 00000000 ffffff85 ffffff58')


def theme_frames():
    # One source tile per state, common to the full, trial and mobile UIs.
    # Two-pixel rims, a light top edge and one recessed lower step.
    colors = {
        'shell':'6e6a70 f4f2ee f7f6fb e0ddd8',
        'pill':'8f8ba2 f7f6fb ffffff dedce7',
        'primary':'4f8a6c d2eedd f7f6fb a9d6bd',
        'warm':'a89a8a f2e8d7 f7f6fb e2d8c9',
        'rose':'af7967 f5c9c4 f2e8d7 e1ae92',
        'well':'bab7c9 ecebe8 dedce7 f7f6fb',
        'glass':'ffffffe0 ffffff72 ffffffee ffffff9a',
    }
    tiles = ''.join(f'--ui-{name}:{_frame(12,2,ramp)};' for name,ramp in colors.items())
    # Radius = 12px control corner + the inset of the containing panel.
    for size, radius in [('md', 18), ('lg', 22), ('xl', 24)]:
        tiles += f"--ui-shell-{size}:{_frame(radius, 2, colors['shell'])};"
    # 36px capsule controls in a sheet with a 20px inset. Draw the two
    # concentric curves at native resolution to keep the rim two pixels wide.
    tiles += f"--ui-shell-wide:{_frame(38, 2, colors['shell'])};"
    for name in ('pill', 'primary', 'warm'):
        tiles += f"--ui-{name}-lg:{_frame(18, 2, colors[name])};"
    tiles += f"--ui-field-lg:{_frame(18, 2, 'bab7c9 fcfbf9 ecebe8 ffffff')};"
    return tiles + f'--ui-glass-rim:{_glass_rim(22)};'


def frames():
    result = []
    def skin(name, radius, width, colors):
        pic = _frame(radius,width,colors)
        result.append(f'--px-{name}:{pic} {radius} fill / {radius}px stretch')
    skin('panel',18,4,'69475b fff3d9 fffef5 e0ba99')
    skin('cream',14,2,'745266 fff4da fffef4 edcd9e')
    skin('mint',14,2,'41685f bce3c4 e8ffe3 8bc3a3')
    skin('rose',14,2,'985463 ffdbd0 fff4df e7a79f')
    skin('blue',14,2,'625978 e3e2f6 fffaff bcb6d9')
    skin('pad',20,4,'48415f 766f92 b9b0ca 5f597b')
    skin('screen',12,2,'4d4966 e7e7f6 f6f6ff cac5df')
    skin('bar',10,2,'9288ae d5d2eb faf6ff b2accf')
    skin('app',8,2,'6a668c fff8e4 ffffff f1d6ac')
    skin('page',10,2,'8a82a1 fff9ea ffffff eadbc4')
    skin('cell',6,2,'b7adc9 efedf8 ffffff e1dbef')
    return ';'.join(result) + ';'


def listening_fonts():
    """Bundle WOFFs and their license notices in the offline player."""
    from pathlib import Path
    root = Path(__file__).resolve().parents[1]/'art/fonts/listening'
    rules = ['/* '+file.read_text()+' */' for file in sorted(root.glob('*-OFL.txt'))]
    for name in ('BuddyRound','BuddyRoundSC','BuddyDigits'):
        data = b64encode((root/(name+'.woff')).read_bytes()).decode()
        rules.append('@font-face{font-family:'+name+';font-display:swap;src:url(data:font/woff;base64,'+data+') format("woff")}')
    return '\n'.join(rules)


def listening_shapes():
    # Concentric pixel arcs. The cover sits exactly 16 logical pixels in from
    # both axes; every step scales with the same unit as its parent panel.
    def stairs(radius):
        path=[]
        for y in range(0,radius,2):
            x=2*round((radius-(radius**2-(radius-y-1)**2)**.5)/2)
            if not path or path[-1][0]!=x:
                if path:
                    path.append((path[-1][0],y))
                path.append((x,y))
        def xy(v,far):
            return f'calc(100% - {v} * var(--unit))' if far else f'calc({v} * var(--unit))'
        coords=[xy(x,r)+' '+xy(y,b) for r,b in ((0,0),(0,1),(1,1),(1,0))
                for x,y in (reversed(path) if r!=b else path)]
        return 'polygon('+','.join(coords)+')'
    frame = _glass_rim(34)
    return f'#idleStage{{--glass-outline:{stairs(34)};--glass-inset:{stairs(18)};--glass-rim:{frame};--clock-inner:{stairs(16)};--clock-key:{stairs(10)};--clock-small:{stairs(6)}}}'
