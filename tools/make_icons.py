# Renders the app icon to PNG with no dependencies (supersampled polygon fill).
import zlib, struct, math, sys, os
def star(cx, cy, R, r):
    pts = []
    for i in range(10):
        a = -math.pi/2 + i*math.pi/5
        rad = R if i % 2 == 0 else r
        pts.append((cx + rad*math.cos(a), cy + rad*math.sin(a)))
    return pts
def inside(poly, x, y):
    c = False; n = len(poly); j = n-1
    for i in range(n):
        xi, yi = poly[i]; xj, yj = poly[j]
        if ((yi > y) != (yj > y)) and (x < (xj-xi)*(y-yi)/(yj-yi) + xi): c = not c
        j = i
    return c
def rrect(x, y, w, h, rad, px, py):
    if not (x <= px <= x+w and y <= py <= y+h): return False
    dx = max(x+rad-px, 0, px-(x+w-rad)); dy = max(y+rad-py, 0, py-(y+h-rad))
    return dx*dx + dy*dy <= rad*rad
def render(size, maskable, out):
    S = 2
    scale = size/512.0
    inset = 0.78 if maskable else 1.0
    big = star(256, 262, 160*inset, 70*inset)
    rows = []
    for py in range(size):
        row = bytearray([0])
        for px in range(size):
            r = g = b = a = 0
            acc = [0, 0, 0, 0]
            for sy in range(S):
                for sx in range(S):
                    x = (px + (sx+.5)/S)/scale; y = (py + (sy+.5)/S)/scale
                    col = None
                    if maskable or rrect(0, 0, 512, 512, 112, x, y): col = (75, 63, 216, 255)
                    if col and inside(big, x, y): col = (255, 214, 107, 255)
                    if col is None: col = (0, 0, 0, 0)
                    for k in range(4): acc[k] += col[k]
            n = S*S
            row += bytes([acc[0]//n, acc[1]//n, acc[2]//n, acc[3]//n])
        rows.append(bytes(row))
    raw = b''.join(rows)
    def chunk(t, d): return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t+d) & 0xffffffff)
    png = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', size, size, 8, 6, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(raw, 9)) + chunk(b'IEND', b'')
    open(out, 'wb').write(png)
base = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'icons')
render(192, False, os.path.join(base, 'icon-192.png'))
render(512, False, os.path.join(base, 'icon-512.png'))
render(512, True, os.path.join(base, 'icon-maskable-512.png'))
print('icons written')
