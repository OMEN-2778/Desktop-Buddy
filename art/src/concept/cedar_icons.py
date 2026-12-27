"""16px inventory art for the shared tablet, workshop, picker and stalls.
Numbers correspond to the permanent cedar_* keys, including the ten prizes."""
from pixelkit import P, Sprite

G, C, M, B, T, W, A = P.green, P.coral, P.mustard, P.blue, P.glass, P.wood, P.birch
L = P.linen[3]
F, H, R, V = P.cedar_frost, P.cedar_honey, P.cedar_berry, P.cedar_violet
# 16 x 16, top-left key light. Keep one pixel around each silhouette for its
# material outline. Tiny details stay inside the contour at tablet size.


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
        for j, (start, count) in enumerate([(4, 2), (2, 3), (4, 2), (3, 2), (5, 1)]):
            y = 2+j*2
            for x in range(start, start+count*4, 4):
                s.rect(x, y, 4, 3, W[1]).hline(x, x+2, y, W[3]).set(x, y, A[3])
                s.set(x+1, y+1, W[2]).set(x+2, y+1, W[2])
        s.hline(6, 7, 13, W[2]).line(8, 4, 12, 1, G[1]).hline(10, 13, 2, G[3])
    elif i == 1:
        edge = G[0]
        for j in range(4):
            a = 4+j*2
            s.line(a, 16-a, a-1, 10-a, G[2]).line(a, 16-a, min(14, a+5), 15-a, G[2])
            s.line(a, 14-a, a-1, 11-a, G[4]).line(a+1, 16-a, a+4, 16-a, G[3])
        s.line(2, 14, 13, 3, W[2]).line(3, 12, 11, 4, G[4]).hline(10, 13, 2, F[3])
    elif i == 2:
        edge = H[0]
        for y, a in enumerate([0, 1, 1, 2, 3, 4, 4, 5, 5, 5, 4, 3, 2], 2):
            s.hline(8-a, 8+a, y, H[2]).hline(8-a, 8+a//2, y, H[3])
        s.hline(5, 9, 12, H[4]).vline(5, 8, 10, L).set(6, 7, L).set(10, 10, H[1])
    elif i == 3:
        edge = G[0]
        s.line(7, 6, 11, 1, G[2]).ellipse(5, 3, 3, 1, G[3]).hline(3, 5, 2, G[4])
        for x, y in [(5, 8), (11, 7), (8, 11)]:
            s.ellipse(x, y, 3, 3, R[1]).ellipse(x-1, y-1, 2, 2, R[3]).set(x-1, y-2, L)
            s.set(x+1, y+1, R[2]).set(x, y-2, R[4])
    elif i == 4:
        edge = G[0]
        s.ellipse(8, 11, 6, 2, G[2]).line(3, 9, 7, 13, G[4]).line(9, 12, 14, 8, G[3])
        for x, y in [(7, 4), (11, 5), (4, 6), (8, 7), (11, 9), (6, 10)]:
            s.ellipse(x, y, 2, 2, H[2]).ellipse(x, y-1, 1, 1, H[3]).set(x-1, y-1, M[4])
    elif 5 <= i <= 8:
        edge = G[0]
        for x in [4, 12]:
            s.line(x, 9, 8, 14, G[2]).line(x, 10, 8, 12, G[3]).hline(x-1, x+1, 9, G[4])
        s.vline(8, 4, 13, G[1])
        if i == 7:  # papery poppy petals
            for x, y in [(5, 5), (10, 5), (8, 3), (8, 7)]:
                s.ellipse(x, y, 3, 2, H[3]).hline(x-1, x+1, y-2, M[4])
            s.ellipse(8, 5, 2, 1, H[1]).set(7, 5, M[4])
        elif i == 6:
            for j in range(5):
                x, y = 8+(1 if j%2 else -1), 1+j*2
                s.rect(x-1, y, 3, 2, B[2]).hline(x-1, x, y, V[4] if j < 2 else B[4])
                if j > 1:
                    s.set(x+2, y+1, B[3]).set(x-2, y, V[3])
        elif i == 5:
            for x, y in [(4, 4), (8, 2), (12, 5)]:
                s.line(x, y, 8, 12, G[2]).hline(x-1, x+1, y+2, V[2])
                s.vline(x, y, y+3, V[3]).set(x, y, V[4]).set(x-1, y+1, F[3])
            s.line(4, 9, 7, 12, G[4]).line(8, 13, 12, 9, G[2])
        else:
            for x, y in [(3, 5), (7, 3), (12, 4), (9, 7)]:
                s.line(x, y, 8, 11, G[2]).ellipse(x, y, 2, 2, R[2]).hline(x-1, x+1, y-1, R[4]).set(x, y, M[4])
    elif i == 9:
        edge = F[0]
        for x, y, dx in [(7, 2, 1), (12, 6, -2), (3, 8, 2)]:
            for row in range(y, 14):
                a = x+round(dx*(row-y)/(13-y))
                w = min(2, row-y)
                s.hline(a-w, a+w, row, F[2]).hline(a-w, a, row, F[4]).set(a+w, row, F[1])
        s.hline(6, 10, 13, F[2])
    elif i == 10:
        edge = T[0]
        gem(5, 6, 8, T)
        gem(10, 1, 13, T)
        s.line(7, 12, 12, 7, T[3]).line(9, 12, 13, 8, T[2])
    elif i == 11:
        edge = V[0]
        s.ellipse(8, 8, 6, 5, V[1]).ellipse(7, 7, 5, 4, B[3]).ellipse(6, 6, 3, 3, F[3])
        s.ellipse(8, 5, 2, 2, B[3]).set(5, 6, L).line(8, 10, 11, 8, V[4]).set(11, 6, L)
    elif 12 <= i <= 15:
        r = [T, R, F, B][i-12]
        edge = r[0]
        s.ellipse(6, 8, 5, 4 if i == 15 else 3, r[2])
        s.ellipse(6, 9, 4, 2, F[4] if i == 14 else r[4])
        for j in range(4):
            tail = j if i != 14 else j//2+1
            s.vline(11+j, 8-tail, 8+tail, r[3]).set(11+j, 8-tail, r[1])
        s.set(3, 7, L).set(3, 8, edge).hline(5, 8, 7, r[3]).line(6, 10, 8, 12, r[2])
        if i == 15:
            for x in (5, 7, 9):
                s.vline(x, 3, 5, B[1]).vline(x, 6, 8, T[1])
        elif i == 13:
            s.hline(5, 8, 4, R[3]).hline(5, 10, 8, H[4])
            for x in (5, 7, 9):
                s.set(x, 7, R[1]).set(x+1, 9, R[2])
        else:
            s.line(6, 5, 9, 3, r[1])
            s.hline(6, 9, 8, L if i == 14 else T[3])
            if i == 12:
                s.set(6, 6, T[1]).set(9, 7, T[1])
    elif i == 16:
        s.rect(4, 2, 8, 12, A[2]).rect(3, 2, 7, 11, A[4])
        for j in range(4):
            s.hline(3+j%2*4, 5+j%2*4, 3+j*3, A[1])
        s.vline(12, 3, 13, A[3])
        s.hline(10, 12, 2, A[1]).vline(10, 4, 12, A[3]).set(6, 8, A[3])
    elif i == 17:
        for j in range(3):
            x = 2+3*j
            s.line(x, 11, x+4, 2+j, W[2]).line(x+1, 11, x+5, 2+j, A[3])
            s.line(x, 11, 6, 13, A[2])
        s.hline(4, 9, 11, C[2]).hline(5, 8, 12, C[3]).set(6, 11, M[4])
    elif i == 18:  # perforated lighthouse stamp
        edge = B[1]
        s.rect(3, 2, 10, 12, L).rect(4, 4, 8, 7, B[4]).hline(4, 11, 10, T[2])
        for y in (3, 6, 9, 12):
            s.set(2, y, L).set(13, y, L)
        s.rect(6, 6, 3, 5, L).hline(6, 8, 8, R[2]).hline(6, 8, 5, R[2]).set(7, 6, H[4])
        s.hline(6, 10, 12, T[2])
    elif i == 19:
        edge = B[0]
        s.rect(1, 2, 14, 12, B[2]).rect(2, 4, 12, 8, B[1])
        for x in range(2, 14, 3):
            s.set(x, 3, L).set(x, 12, L)
        s.line(3, 10, 7, 8, T[2]).line(7, 9, 12, 7, T[3]).hline(4, 6, 6, M[4])
        s.vline(5, 5, 7, L).set(9, 5, L).set(11, 6, B[4])
    elif i == 20:
        edge = B[0]
        s.ellipse(8, 8, 6, 6, F[1]).ellipse(8, 7, 5, 5, F[3])
        for x in (4, 7):
            s.line(x, 11, x+3, 4, R[2]).line(x+1, 11, x+4, 4, R[3])
            s.hline(x+1, x+2, 8, R[0]).set(x+4, 4, L)
        s.hline(6, 10, 13, H[3])
    elif i in (21, 41):
        edge = B[1]
        if i == 41:
            s.ellipse(8, 8, 6, 6, B[3]).ellipse(8, 8, 5, 5, B[1])
        snow(8, 8, 5, T[3])
        if i == 41:
            s.hline(6, 10, 8, M[4]).vline(8, 6, 10, M[4]).set(8, 8, L)
        else:
            for x, y in [(5, 7), (7, 5), (11, 9), (9, 11)]:
                s.set(x, y, F[3]).set(16-x, y, F[3])
    elif i in (22, 34):
        edge = G[0]
        for x, y in [(5, 4), (9, 3), (12, 6), (12, 10), (9, 12), (5, 12), (3, 8)]:
            s.ellipse(x, y, 2, 2, G[2]).hline(x-1, x+1, y-1, G[4]).set(x, y, C[3])
            if i == 34:
                s.hline(x-1, x+1, y, V[4]).vline(x, y-1, y+1, L).set(x, y, M[3])
        if i == 22:
            for x, y in [(4, 4), (10, 3), (12, 8), (3, 10)]:
                s.set(x, y, R[3]).set(x+1, y, M[4]).set(x, y+1, R[2])
            ribbon(7, 12)
            s.hline(6, 9, 2, F[4]).hline(3, 5, 3, F[3])
    elif i == 23:
        s.ellipse(7, 9, 5, 2, W[2]).rect(9, 6, 3, 4, W[3]).rect(9, 4, 5, 4, W[3])
        s.set(12, 5, edge).set(13, 7, L).hline(4, 9, 8, W[4]).set(3, 7, A[4])
        for x in (4, 9):
            s.rect(x, 11, 2, 3, W[1])
        for x in (8, 12):
            s.vline(x, 1, 4, W[2]).hline(x-1, x+1, 2, W[2])
        s.hline(9, 11, 8, C[2]).set(11, 9, M[3])
    elif i == 24:
        edge = G[0]
        s.rect(2, 6, 12, 6, G[1]).rect(3, 5, 10, 8, G[2]).vline(3, 7, 10, G[4])
        s.rect(2, 4, 12, 3, A[2]).hline(2, 13, 4, A[4]).hline(3, 12, 6, W[1])
        s.rect(5, 7, 6, 5, A[4]).line(6, 10, 9, 8, G[2]).set(7, 8, G[3]).set(9, 10, G[1])
    elif i == 25:
        s.line(3, 1, 8, 7, M[2]).line(13, 1, 8, 7, M[2])
        gem(8, 6, 8, T)
        s.hline(7, 9, 6, M[4]).line(7, 12, 10, 9, T[2])
    elif i == 26:
        edge = A[1]
        s.rect(1, 3, 14, 10, L).rect(2, 4, 8, 7, F[3]).rect(11, 4, 3, 3, R[3])
        s.rect(7, 5, 2, 2, H[3]).line(2, 9, 5, 6, T[2]).line(5, 6, 9, 9, T[2])
        s.hline(2, 9, 10, G[3]).hline(11, 13, 8, A[2]).hline(11, 12, 10, A[2])
    elif i == 27:
        edge = R[0]
        s.rect(3, 5, 10, 8, R[1]).rect(4, 6, 8, 8, R[2]).vline(4, 7, 10, R[4])
        s.rect(3, 2, 10, 2, C[3]).rect(2, 4, 12, 2, R[3]).hline(3, 12, 6, R[0])
        for x in (3, 6, 9, 12):
            s.set(x, 2, L).hline(x-1, x, 5, A[4])
        s.rect(5, 7, 6, 5, A[4]).hline(7, 8, 8, G[2]).rect(6, 9, 4, 2, R[2]).set(7, 9, R[4])
    elif i == 28:
        s.ellipse(8, 4, 3, 3, W[3]).rect(5, 7, 6, 4, W[3]).rect(2, 7, 12, 2, W[3])
        for x in (5, 10):
            s.rect(x, 10, 2, 4, W[3]).hline(x, x+1, 12, L)
        s.set(7, 3, W[0]).set(9, 3, W[0]).hline(7, 9, 5, L).set(8, 10, L)
        ribbon(8, 7)
    elif i == 29:
        edge = C[0]
        for j in (4, 9):
            s.line(8, 5, j, 13, C[1]).line(9, 5, j+1, 13, C[3])
        for x in (2, 10):
            s.rect(x, 3, 4, 4, R[2]).hline(x, x+3, 3, R[4]).hline(x+1, x+2, 5, R[0])
        ribbon(7, 4)
    elif i == 30:
        edge = T[0]
        s.rect(3, 6, 10, 8, T[1]).rect(4, 6, 7, 7, T[2])
        s.rect(2, 5, 12, 3, T[3]).hline(3, 11, 8, T[0]).rect(7, 5, 2, 9, M[3])
        ribbon(7, 3)
        for x in (3, 12):
            s.vline(x, 1, 4, W[2]).hline(x-1, x+1, 2, A[2])
        s.rect(9, 9, 3, 3, A[4]).set(10, 10, C[2])
    elif i == 31:
        edge = B[0]
        s.rect(2, 2, 12, 12, B[1]).rect(4, 1, 10, 11, B[2]).hline(4, 13, 12, A[4])
        s.rect(6, 3, 6, 6, L).rect(7, 4, 4, 3, B[4]).line(7, 6, 9, 5, T[1])
        s.vline(4, 2, 11, B[3]).hline(7, 10, 10, M[3])
        for y in (3, 6, 9):
            s.hline(1, 3, y, M[4])
    elif i == 32:  # birch float, red tip and fine stem
        s.line(11, 1, 4, 14, A[1]).line(11, 1, 10, 4, C[3])
        for j in range(6):
            x = 9-j//2
            s.hline(x-2, x+1, j+5, [A[4], A[4], R[3], R[2], A[4], A[3]][j])
        s.set(7, 6, L).set(9, 8, R[1])
    elif i == 33:
        edge = M[0]
        for sign in (-1, 1):
            x = 8+5*sign
            s.line(x, 3, x, 8, M[3]).line(x, 8, 8, 11, M[2])
            s.line(x, 7, x+sign, 5, M[4]).vline(x-2*sign, 5, 9, M[4])
        s.ellipse(8, 10, 3, 3, M[3]).ellipse(8, 10, 2, 2, C[2]).set(7, 9, A[4])
    elif i == 35:
        edge = H[1]
        for x, y in [(7, 1), (12, 3), (14, 8), (12, 12)]:
            s.line(x, y, 15-x, 15-y, M[3])
        s.ellipse(8, 8, 5, 5, H[2]).ellipse(7, 7, 4, 4, M[3])
        s.ellipse(7, 7, 2, 2, H[3]).hline(4, 7, 5, M[4]).set(6, 4, L)
    elif i == 36:  # curled fox, white cheeks and tail tip
        fox = Sprite.from_grid("""
            .a.....a......
            .ab...ba......
            .acbabca......
            .bbaaabb...ll.
            bbbaaaabb..lla
            llkbbbkll..lba
            .llbkbll..abba
            ..alllb..abbba
            ..bllaba.bbbba
            ..blabbbbaaab.
            .abbbaaaaabb..
            .aabbbbbbba...
        """, dict(a=W[2], b=P.cedar_timber[3], c=R[4], l=A[4], k=W[0]))
        s.blit(fox, 1, 2)
    elif i == 37:
        edge = P.cedar_slate[0]
        s.frame(5, 1, 6, 5, W[2]).rect(4, 5, 8, 9, W[1]).rect(3, 6, 10, 6, H[2])
        s.rect(5, 6, 6, 6, H[4]).vline(5, 6, 10, L).rect(7, 8, 2, 4, H[3]).set(7, 10, L)
        s.hline(4, 11, 4, W[2]).hline(3, 12, 5, W[3]).hline(3, 12, 13, W[3])
        s.hline(5, 8, 4, A[3]).hline(6, 10, 12, H[1])
    elif i == 38:
        edge = M[0]
        for left in [True, False]:
            for y in range(1, 15):
                x = round(3+(y-1)*9/13)
                if not left:
                    x = 15-x
                s.hline(x-1, x+1, y, M[2]).set(x, y, M[4]).set(x+1, y, M[1])
                if y in (4, 9):
                    s.hline(x-1, x+1, y, R[2])
                if y == 1:
                    s.set(x-1, y, L)
    elif i == 39:
        edge = M[0]
        ribbon(7, 2)
        s.ellipse(8, 8, 4, 4, H[2]).rect(4, 8, 9, 3, H[3]).vline(5, 7, 10, M[4])
        s.rect(3, 11, 11, 2, H[2]).hline(3, 13, 11, M[4]).hline(7, 9, 14, H[1])
        s.set(6, 6, L).hline(5, 11, 5, H[3]).set(11, 9, H[1])
    elif i == 40:
        edge = B[1]
        s.ellipse(8, 7, 6, 6, F[1]).ellipse(8, 6, 5, 5, F[3])
        s.ellipse(8, 10, 4, 2, L).vline(8, 6, 10, W[2])
        for j in range(3):
            s.hline(8-j, 8+j, 5+j*2, T[1]).hline(7-j, 9+j, 6+j*2, T[2])
        s.set(8, 4, H[3]).set(11, 5, L).line(4, 6, 6, 3, L)
        s.rect(3, 12, 11, 3, W[1]).hline(4, 12, 12, W[3]).hline(7, 9, 13, M[4])
    else:
        raise ValueError(i)
    return s.outline(edge).crop(1, 1, 16, 16)


def build():
    return {'cedar_'+str(i): item(i) for i in range(42)}
