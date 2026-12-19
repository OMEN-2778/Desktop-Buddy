"""Generate nine-slice two-pixel steps once at build time, never on resize."""
from io import BytesIO
from base64 import b64encode
from PIL import Image, ImageDraw


def frames():
    result = []
    def skin(name, radius, width, colors):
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
        result.append(f'--px-{name}:url(data:image/png;base64,{png}) {radius} fill / {radius}px stretch')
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
