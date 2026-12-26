"""16px inventory art for the shared tablet, workshop, picker and stalls.
Numbers correspond to the permanent cedar_* keys, including the ten prizes."""
from pixelkit import P, Sprite

G, C, M, B, T, W, A = P.green, P.coral, P.mustard, P.blue, P.glass, P.wood, P.birch
L = P.linen[3]


def item(i):
    s = Sprite(16, 16)
    edge = W[0]

    def gem(x, y, h, ramp):
        for k in range(h):
            a = min(k, 2, h-k)
            s.hline(x-a, x+a, y+k, ramp[1]).hline(x-a, x, y+k, ramp[3])
        s.vline(x, y+1, y+h-3, ramp[4]).set(x-1, y+2, L)

    def ribbon(x, y):
        for dx in (-3, 1):
            s.rect(x+dx, y-1, 3, 3, C[2]).hline(x+dx, x+dx+2, y-1, C[4])
        s.rect(x, y, 2, 2, M[4])

    def snow(x, y, r, c):
        for dx, dy in [(r, 0), (0, r), (r-1, r-1), (1-r, r-1)]:
            s.line(x-dx, y-dy, x+dx, y+dy, c)
        s.rect(x-1, y-1, 3, 3, L).set(x, y, M[3])

    if i == 0:
        for k in range(4):
            for j in range(2+k%2):
                x, y = 5+4*j-2*(k%2), 12-3*k
                s.ellipse(x, y, 2, 1, W[1]).hline(x-1, x+1, y-1, W[4]).set(x, y, W[3])
        s.line(7, 3, 10, 1, G[2]).hline(6, 9, 2, G[3])
    elif i == 1:
        edge = G[0]
        for j in range(4):
            a = 4+j*2
            s.line(a, 16-a, a-1, 10-a, G[2]).line(a, 16-a, a+5, 15-a, G[2])
            s.line(a, 14-a, a-1, 11-a, G[4]).line(a+1, 16-a, a+4, 16-a, G[3])
        s.line(2, 14, 13, 3, W[2])
    elif i in (2, 9, 10, 11, 35):
        r = {2:M, 9:P.metal, 10:T, 11:B, 35:M}[i]
        edge = r[0]
        if i in (2, 35):
            s.ellipse(8, 9, 5, 5, r[1]).ellipse(7, 8, 4, 4, r[2]).ellipse(6, 7, 3, 3, r[3])
            if i == 35:
                snow(7, 8, 5, r[4])
            else:
                s.line(4, 8, 7, 2, r[3]).set(5, 7, L)
        else:
            for x, y in [(4, 6), (11, 5), (8, 1)]:
                gem(x, y, 14-y, r)
    elif i in (3, 4):
        edge = G[0]
        r = C if i == 3 else M
        s.line(7, 6, 11, 1, G[2]).ellipse(5, 3, 3, 1, G[3]).hline(3, 5, 2, G[4])
        for x, y in [(5, 8), (11, 7), (8, 11)]:
            s.ellipse(x, y, 3, 3, r[1]).ellipse(x-1, y-1, 2, 2, r[3]).set(x-1, y-2, L)
    elif i in (5, 6, 7, 8):
        r = [G, B, M, C][i-5]
        edge = G[0]
        for x in [4, 11, 8]:
            y = (x*4)%5+3
            s.line(x, y, 8, 14, G[2]).line(8, 13, x, 11, G[3])
            for j in range(2 if i in (6, 8) else 1):
                s.ellipse(x, y+j*3, 2, 2, r[2]).hline(x-1, x+1, y-1+j*3, r[4])
                s.set(x, y+j*3, M[4])
    elif 12 <= i <= 15:
        r = [T, C, P.metal, B][i-12]
        edge = r[0]
        s.ellipse(7, 8, 5, 3, r[2]).ellipse(7, 9, 4, 2, r[4]).line(5, 5, 9, 3, r[1])
        for j in range(4):
            s.vline(11+j, 8-j, 8+j, r[3])
        s.set(4, 7, L).set(4, 8, edge).hline(6, 8, 7, r[3])
        for x in (7, 9):
            s.set(x, 8, M[4])
    elif i == 16:
        s.rect(4, 2, 8, 12, A[2]).rect(3, 2, 7, 11, A[4])
        for j in range(4):
            s.hline(3+j%2*4, 5+j%2*4, 3+j*3, A[1])
        s.vline(12, 3, 13, A[3])
    elif i == 17:
        for k in range(5):
            s.line(2, k+10, 11, k+1, A[2+k%3])
        s.line(2, 14, 13, 3, W[1]).line(8, 10, 13, 5, A[4])
    elif i in (18, 19, 26, 31):
        edge = B[1]
        x = 3 if i in (18, 31) else 1
        s.rect(x, 2, 16-2*x, 12, B[2] if i in (19, 31) else L)
        s.rect(x+1, 4, 14-2*x, 8, B[1] if i == 19 else B[4])
        s.line(x+1, 10, 8, 7, T[1]).line(8, 7, 13-x, 10, T[2])
        s.hline(x+1, 14-x, 11, T[3]).rect(8, 5, 2, 2, M[3])
        if i in (19, 31):
            for u in range(x+1, 15-x, 3):
                s.set(u, 3, L).set(u, 12, L)
    elif i in (20, 38):
        r = M if i == 38 else C
        edge = r[0]
        for a in [0, 4]:
            for u in range(3):
                s.line(1+a+u, 13, 7+a+u, 2, r[2+u])
            s.hline(3+a, 5+a, 10, B[1]).hline(5+a, 7+a, 7, B[1])
    elif i in (21, 41):
        edge = B[1]
        if i == 41:
            s.ellipse(8, 8, 6, 6, B[3]).ellipse(8, 8, 5, 5, B[1])
        snow(8, 8, 5, T[3])
    elif i in (22, 34):
        edge = G[0]
        for x, y in [(5, 4), (9, 3), (12, 6), (12, 10), (9, 12), (5, 12), (3, 8)]:
            s.ellipse(x, y, 2, 2, G[2]).hline(x-1, x+1, y-1, G[4])
            s.set(x, y, C[3] if i == 22 else B[4])
        ribbon(7, 12)
    elif i in (23, 33, 36):
        r = W if i != 33 else M
        s.ellipse(7, 9, 5, 2, r[2]).rect(9, 6, 3, 4, r[3]).rect(9, 4, 5, 4, r[3])
        s.set(12, 5, edge).set(13, 7, L).hline(4, 9, 8, r[4])
        for x in (4, 9):
            s.rect(x, 11, 2, 3, r[1])
        if i == 36:
            s.ellipse(3, 7, 2, 2, C[3]).set(2, 6, L)
        for x in (8, 12):
            s.vline(x, 1, 4, r[2]).hline(x-1, x+1, 2, r[2])
    elif i in (24, 27, 37, 40):
        r = {24:G, 27:C, 37:M, 40:B}[i]
        s.ellipse(8, 9, 5, 5, r[1]).ellipse(7, 8, 4, 4, r[3])
        s.hline(4, 12, 13, W[1]).hline(4, 12, 14, A[3])
        if i == 40:
            snow(7, 8, 3, L)
        else:
            s.rect(4, 3, 9, 2, A[2]).hline(4, 12, 3, A[4])
            s.rect(5, 7, 6, 4, L).rect(7, 8, 2, 2, r[2])
            if i == 37:
                s.frame(6, 1, 5, 3, W[1])
    elif i in (25, 32, 39):
        r = T if i == 25 else C if i == 32 else M
        s.line(3, 1, 8, 7, M[2]).line(13, 1, 8, 7, M[2])
        gem(8, 6, 8, r)
        if i == 39:
            s.rect(4, 9, 9, 4, M[2]).hline(3, 13, 12, M[4])
    elif i == 28:
        s.ellipse(8, 5, 3, 3, W[3]).rect(5, 7, 6, 4, W[3]).rect(2, 7, 12, 2, W[3])
        for x in (5, 10):
            s.rect(x, 10, 2, 4, W[3]).set(x, 12, L)
        s.set(7, 4, W[0]).set(9, 4, W[0]).set(8, 9, L)
        ribbon(8, 6)
    elif i == 29:
        for j in (4, 9):
            s.line(8, 5, j, 13, C[1]).line(9, 5, j+1, 13, C[3])
        ribbon(7, 4)
    elif i == 30:
        s.rect(3, 6, 10, 8, T[1]).rect(4, 6, 7, 7, T[2])
        s.rect(2, 5, 12, 3, T[3]).rect(7, 5, 2, 9, M[3])
        ribbon(7, 3)
    else:
        raise ValueError(i)
    return s.outline(edge).crop(1, 1, 16, 16)


def build():
    return {'cedar_'+str(i): item(i) for i in range(42)}
