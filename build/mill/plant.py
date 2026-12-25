"""The mill: one hall, one heat. Sizes follow common practice for a 1,300 mm strip line."""
from geo import *
import random
K = Kit(); R = random.Random(7); ZP = 1.5; W = 1.25  # pass line height, strip width
X0, X1, YB, YF, ROOF, RAIL = -14.0, 282.0, 17.0, -17.0, 26.0, 19.0
box, cyl, lathe, pipe, beam, bar = K.box, K.cyl, K.lathe, K.pipe, K.beam, K.bar

# ------------------------------------------------ hall
nx, ny = 700, 82; xs, ys = np.linspace(X0 - 30, X1 + 12, nx), np.linspace(YF - 1, YB + 1, ny)
def grid(mat, xs, ys, hole=None):
    X, Y = np.meshgrid(xs, ys, indexing='ij'); P = np.stack([X, Y, np.zeros_like(X)], -1); n = len(ys)
    for z in range(int(xs[0] // ZONE), int(xs[-1] // ZONE) + 1):
        i0, i1 = np.searchsorted(xs, z * ZONE), np.searchsorted(xs, (z + 1) * ZONE)
        if i1 - i0 < 1: continue
        i = np.arange(i0, i1)
        i = np.append(i, i1) if i1 < len(xs) else i; Q = P[i].reshape(-1, 3); a = (np.arange(len(i) - 1)[:, None] * n + np.arange(n - 1)).ravel(); F = np.concatenate([np.stack([a, a + n, a + n + 1], 1), np.stack([a, a + n + 1, a + 1], 1)])
        if hole is not None: c = Q[F].mean(1); F = F[~hole(c[:, 0], c[:, 1])]
        K.add(mat, Q, np.tile([0, 0, 1.0], (len(Q), 1)), np.zeros(len(Q)), F, z)
PIT = (227.0, 234.2, -2.2, 3.2)
grid('floor', xs, ys, lambda x, y: (x > PIT[0]) & (x < PIT[1]) & (y > PIT[2]) & (y < PIT[3]))
for y, s in ((YB, 1), (YF, -1)):
    for i in range(int((X1 - X0) / 3)):
        x = X0 + 1.5 + i * 3; box('conc', (x, y + s * 0.25, 0.9), (2.98, 0.5, 1.8), 0.02); K.sheet('wall', (x, y + s * 0.16, 13.9), (-1.5 * s * -1, 0, 0) if s > 0 else (-1.5, 0, 0), (0, 0, 12.1), 2.0)
        if i % 4 != 3: K.sheet('sky', (x, y + s * 0.11, 22.6), (1.35 * s, 0, 0), (0, 0, 1.1), 3); box('grey', (x, y + s * 0.06, 21.4), (2.9, 0.1, 0.12)); box('grey', (x + 1.42, y + s * 0.06, 22.6), (0.1, 0.1, 2.4))
for i in range(int((X1 - X0) / 3)):
    x = X0 + 1.5 + i * 3
    for y in np.arange(YF + 1.7, YB, 3.4): K.sheet('sky' if abs(y) < 1.8 and i % 3 else 'wall', (x, y, ROOF + 0.9 - abs(y) * 0.05), (1.5, 0, 0), (0, -1.7, 0), 1.7)
bays = np.arange(X0, X1 + 1, 12.0)
for x in bays:
    for y, s in ((YB - 0.7, 1), (YF + 0.7, -1)):
        beam('column', (x, y, 0.35), (x, y, ROOF - 0.6), 0.95, 0.46, 0.05, 0.03, (0, 1, 0)); box('column', (x, y, 0.2), (0.9, 1.3, 0.08)); box('conc', (x, y, 0.1), (1.5, 1.8, 0.24), 0.03)
        [cyl('steel', (x + a, y + b, 0.22), (x + a, y + b, 0.36), 0.035, 8) for a in (-0.35, 0.35) for b in (-0.55, 0.55)]
        box('column', (x, y - s * 0.75, RAIL - 1.25), (0.42, 0.9, 0.5), 0.02); box('hazard', (x, y - s * 0.485, 1.5), (0.47, 0.012, 1.6), 0.002)
        for z in np.arange(2.2, 18, 3.8): box('column', (x, y, z), (0.4, 0.86, 0.03), 0.004)
    n = 12; yy = np.linspace(YF + 0.4, YB - 0.4, n + 1); lo = ROOF - 1.9; hi = lambda y: ROOF + 0.55 - abs(y) * 0.05
    for a, b in zip(yy[:-1], yy[1:]): bar('column', (x, a, lo), (x, b, lo), 0.2); bar('column', (x, a, hi(a)), (x, b, hi(b)), 0.2)
    for i, y in enumerate(yy): bar('column', (x, y, lo), (x, y, hi(y)), 0.1); (i < n) and bar('column', (x, y, lo if i % 2 else hi(y)), (x, yy[i + 1], hi(yy[i + 1]) if i % 2 else lo), 0.1)
for a, b in zip(bays[:-1], bays[1:]):
    for y, s in ((YB - 1.45, 1), (YF + 1.45, -1)): beam('column', (a, y, RAIL - 0.55), (b, y, RAIL - 0.55), 1.0, 0.45, 0.045, 0.025); bar('steel', (a, y, RAIL + 0.03), (b, y, RAIL + 0.03), 0.08, 0.14)
    for y in np.arange(YF + 3.4, YB, 3.4): bar('column', (a, y, ROOF + 0.72 - abs(y) * 0.05), (b, y, ROOF + 0.72 - abs(y) * 0.05), 0.1, 0.18)
    m = (a + b) / 2
    for y in (-9.5, 0, 9.5): cyl('grey', (m, y, ROOF - 2.3), (m, y, ROOF - 1.9), 0.18, 16); lathe('grey', [(0.18, 0.35), (0.42, 0)], (m, y, ROOF - 2.65), seg=20); lathe('lamp', [(0.0, 0), (0.38, 0.0)], (m, y, ROOF - 2.62), axis=(0, 0, 1), seg=20)
    # services along the back wall
    for k, (z, r, mt) in enumerate(((5.6, 0.2, 'pipeg'), (6.2, 0.14, 'yellow'), (6.65, 0.1, 'pipeb'), (7.4, 0.32, 'grey'))): pipe(mt, [(a, YB - 1.75, z), (b, YB - 1.75, z)], r, 14); cyl('steel', (m - 0.06, YB - 1.75, z), (m + 0.06, YB - 1.75, z), r * 1.45, 16)
    box('grate', (m, YB - 1.75, 8.3), (12, 0.6, 0.05), 0.004); [box('rubber', (m, YB - 1.95 + j * 0.13, 8.37), (12, 0.06, 0.06), 0.02, None, 3) for j in range(4)]
# visitor's walkway
for a, b in zip(bays[:-1], bays[1:]): box('walk', ((a + b) / 2, -12.4, 0.004), (12, 2.4, 0.01), 0.001, None, 0.6); [box('line', ((a + b) / 2, -12.4 + s * 1.26, 0.006), (12, 0.12, 0.012), 0.001, None, 1.0) for s in (-1, 1)]
# front gate: panels beside a 10 m opening; the two leaves are moved by the page
for y in np.arange(-15.3, 17, 3.4):
    if abs(y) > 5.2: box('wall', (X0 - 0.2, y, 13), (0.08, 3.4, 26), 0.005, None, 1.6)
    else: box('wall', (X0 - 0.2, y, 18.2), (0.08, 3.4, 15.6), 0.005, None, 1.6)
box('column', (X0 - 0.35, 0, 10.45), (0.5, 11.6, 0.5)); [box('hazard', (X0 - 0.3, s * 5.35, 5.2), (0.42, 0.42, 10.4), 0.03) for s in (-1, 1)]; bar('steel', (X0 - 0.62, -11, 10.8), (X0 - 0.62, 11, 10.8), 0.1, 0.2)
[lathe('grey', [(0.1, 0.3), (0.36, 0)], (X0 - 1.1, s * 7.4, 8.4), seg=20) for s in (-1, 1)]; [lathe('lamp', [(0, 0), (0.33, 0.0)], (X0 - 1.1, s * 7.4, 8.42), seg=20) for s in (-1, 1)]

def crane(x, hook_y, load_z, t='yellow'):
    for s in (-1, 1):
        box(t, (x + s * 1.5, 0, RAIL + 1.15), (0.75, 30.6, 1.5), 0.03, None, 1.6); K.rail([(x + s * 1.95, -15, RAIL + 1.9), (x + s * 1.95, 15, RAIL + 1.9)])
    for y in (-15.55, 15.55): box(t, (x, y, RAIL + 0.6), (5.6, 0.6, 0.7), 0.04); [cyl('steel', (x + a, y - 0.12, RAIL + 0.36), (x + a, y + 0.12, RAIL + 0.36), 0.3, 24) for a in (-2.3, -1.4, 1.4, 2.3)]
    box('grey', (x, hook_y, RAIL + 2.3), (3.9, 2.6, 0.5), 0.03); cyl('column', (x - 1.1, hook_y, RAIL + 2.95), (x + 1.1, hook_y, RAIL + 2.95), 0.42, 24); box('blue', (x + 1.6, hook_y + 0.4, RAIL + 2.85), (0.8, 0.7, 0.6), 0.05); box('blue', (x - 1.75, hook_y - 0.3, RAIL + 2.9), (0.6, 0.9, 0.7), 0.05)
    for a in (-0.5, -0.38, 0.38, 0.5): pipe('rubber', [(x + a, hook_y, RAIL + 2.5), (x + a, hook_y, load_z)], 0.022, 6)

# ------------------------------------------------ scrap bay
def scrap(cx, cy, z0, rx, ry, h, n):
    for _ in range(n):
        a, q = R.random() * 2 * pi, R.random() ** 0.6; px, py = cx + cos(a) * rx * q, cy + sin(a) * ry * q; pz = z0 + h * (1 - q ** 1.7) * (0.55 + 0.45 * R.random()); M = euler(R.uniform(-.7, .7), R.uniform(-.7, .7), R.random() * 6.28); t = R.random(); mt = R.choice(['rust', 'rust', 'rust', 'steel', 'raw'])
        if t < 0.5: box(mt, (px, py, pz), (R.uniform(.3, 1.3), R.uniform(.2, .7), R.uniform(.02, .12)), 0.006, M, 3)
        elif t < 0.75: v = M @ np.array([R.uniform(.3, 1), 0, 0]); cyl(mt, np.array([px, py, pz]) - v, np.array([px, py, pz]) + v, R.uniform(.04, .15), 10, 0.004)
        else: v = M @ np.array([R.uniform(.3, .9), 0, 0]); beam(mt, np.array([px, py, pz]) - v, np.array([px, py, pz]) + v, R.uniform(.12, .28), R.uniform(.1, .2), 0.014, 0.01)
for x in (1, 9.5, 18): box('conc', (x, 11, 1.7), (0.5, 9, 3.4), 0.04)
box('conc', (9.5, 15.3, 1.7), (17.5, 0.5, 3.4), 0.04); scrap(5.2, 11, 0, 3.7, 3.9, 2.7, 420); scrap(13.7, 11.2, 0, 3.7, 3.7, 2.2, 380)
crane(12, 2.5, 12.6); bz = 7.2  # charging basket, clam-shell bottom
lathe('rust', [(0.25, 0), (1.35, 0.35), (1.95, 1.1), (1.95, 4.0), (2.05, 4.05), (2.05, 4.2), (1.85, 4.2), (1.85, 1.2)], (12, 2.5, bz), seg=40); [lathe('raw', [(1.95, 0), (2.06, 0.02), (2.06, 0.18), (1.95, 0.2)], (12, 2.5, bz + z), seg=40) for z in (1.2, 2.4, 3.4)]; scrap(12, 2.5, bz + 3.6, 1.6, 1.6, 0.9, 110)
[pipe('rubber', [(12 + s * 2.05, 2.5, bz + 3.9), (12, 2.5, 12.8)], 0.035, 6) for s in (-1, 1)]; box('red', (12, 2.5, 12.9), (1.3, 0.6, 0.7), 0.06)

# ------------------------------------------------ electric arc furnace
fx, fy, fz = 34.0, 4.0, 5.6
for x in np.arange(fx - 7, fx + 8, 3.5):
    for y in (-2.2, 11): beam('column', (x, y, 0), (x, y, fz - 0.6), 0.4, 0.4, 0.04, 0.025, (0, 1, 0))
for sx in (-1, 1): box('grate', (fx + sx * 5.9, fy + 0.4, fz - 0.25), (2.8, 13.4, 0.12), 0.01); beam('column', (fx + sx * 4.5, -2.3, fz - 0.55), (fx + sx * 4.5, 11, fz - 0.55), 0.5, 0.25)
box('grate', (fx, fy - 5.4, fz - 0.25), (9, 1.8, 0.12), 0.01); box('grate', (fx, fy + 6.1, fz - 0.25), (9, 2.0, 0.12), 0.01); beam('column', (fx - 7.3, -2.35, fz - 0.55), (fx + 7.3, -2.35, fz - 0.55), 0.5, 0.25); K.rail([(fx - 7.3, -2.3, fz - 0.2), (fx - 1.3, -2.3, fz - 0.2)]); K.rail([(fx + 1.3, -2.3, fz - 0.2), (fx + 7.3, -2.3, fz - 0.2)]); K.stair((fx - 11.6, -1.7, 0), (fx - 7.3, -1.7, fz - 0.2))
lathe('raw', [(0.0, -2.35), (1.9, -2.2), (2.9, -1.5), (3.35, -0.4), (3.42, 0.35), (3.6, 0.4), (3.6, 0.62), (3.35, 0.66)], (fx, fy, fz), seg=64)
for i in range(66):  # water-cooled wall panels
    a = 2 * pi * (i + 0.5) / 66
    if abs(atan2(sin(a + pi / 2), cos(a + pi / 2))) > 0.24: pipe('raw', [(fx + cos(a) * 3.32, fy + sin(a) * 3.32, fz + 0.65), (fx + cos(a) * 3.32, fy + sin(a) * 3.32, fz + 2.55)], 0.155, 8)
lathe('blue', [(3.4, 2.5), (3.75, 2.52), (3.75, 2.86), (3.45, 2.9)], (fx, fy, fz), seg=64); lathe('grey', [(3.5, 2.92), (3.3, 3.12), (2.3, 3.62), (1.35, 3.85), (1.3, 3.8)], (fx, fy, fz), seg=64, sharp=0.2); lathe('refr', [(1.36, 3.8), (1.2, 4.0), (0.2, 4.05), (0, 4.05)], (fx, fy, fz), seg=40)
for i in range(18): a = 2 * pi * i / 18; pipe('grey', [(fx + cos(a) * r, fy + sin(a) * r, fz + z) for r, z in ((3.42, 3.1), (2.35, 3.68), (1.45, 3.92))], 0.06, 6)
box('refr', (fx, fy - 3.35, fz + 0.62), (1.5, 0.35, 0.18), 0.03); box('raw', (fx, fy - 3.52, fz + 2.35), (1.75, 0.18, 0.9), 0.03); [box('raw', (fx + s * 0.86, fy - 3.4, fz + 1.5), (0.26, 0.4, 1.9), 0.03) for s in (-1, 1)]
box('hotw', (fx, fy - 3.18, fz + 1.28), (1.42, 0.05, 1.2), 0.01)
for s in (-1, 1): lathe('blue', [(0.0, -0.16), (3.0, -0.16), (3.3, -0.1), (3.3, 0.1), (3.0, 0.16), (0, 0.16)], (fx, fy + s * 2.3, fz - 0.2), (0, 1, 0), 48, (pi, 2 * pi)); box('column', (fx, fy + s * 2.3, 1.05), (6.4, 0.9, 2.1), 0.05)
EL = [(fx + cos(a) * 0.68, fy + sin(a) * 0.68) for a in (pi / 2, pi / 2 + 2 * pi / 3, pi / 2 + 4 * pi / 3)]
for i, (ex, ey) in enumerate(EL):
    cyl('graph', (ex, ey, fz + 1.35), (ex, ey, fz + 7.9 - i * 0.25), 0.305, 32, 0.03); [lathe('graph', [(0.305, 0), (0.312, 0.01), (0.312, 0.03), (0.305, 0.04)], (ex, ey, fz + z), seg=32) for z in (4.9, 6.9)]
    mx = fx + (i - 1) * 1.15; lathe('copper', [(0.31, 0), (0.5, 0), (0.5, 0.55), (0.31, 0.55)], (ex, ey, fz + 5.3), seg=32); bar('copper', (ex, ey + 0.4, fz + 5.58), (mx, fy + 6.6, fz + 5.58), 0.36, 0.5, 0.03); box('blue', (mx, fy + 6.9, fz + 3), (0.62, 0.62, 6.4), 0.04); [pipe('rubber', [(mx + d, fy + 7.1, fz + 5.4), (mx + d, fy + 8.6, fz + 2.9), (mx + d, fy + 11.2, fz + 4.6)], 0.075, 8, 1.4) for d in (-0.18, 0.18)]
pipe('raw', [(fx - 2.1, fy + 0.9, fz + 3.4), (fx - 2.1, fy + 0.9, fz + 6.6), (fx - 7.2, fy + 3.4, fz + 6.6), (fx - 7.2, fy + 13, fz + 6.6)], 0.85, 28, 1.6); [lathe('raw', [(0.85, 0), (1.02, 0), (1.02, 0.12), (0.85, 0.12)], (fx - 2.1, fy + 0.9, fz + z), seg=32) for z in (3.7, 4.9)]
box('grey', (fx + 0.6, fy + 11.7, fz + 3), (7.6, 1.6, 9), 0.05); K.rail([(fx + 4.4, 4.6, fz - 0.2), (fx + 4.4, 11, fz - 0.2)])

def ladle(x, y, z, zone=None, lid=False):
    lathe('raw', [(0.0, 0), (1.62, 0), (1.7, 0.08), (1.88, 3.95), (2.0, 4.0), (2.0, 4.16), (1.58, 4.16), (1.5, 3.4)], (x, y, z), seg=56); [lathe('rust', [(1.7, 0), (2.0, 0.02), (2.0, 0.24), (1.76, 0.26)], (x, y, z + h), seg=56) for h in (1.5, 2.55)]
    for a in np.linspace(0, 2 * pi, 12, endpoint=False): bar('rust', (x + cos(a) * 1.85, y + sin(a) * 1.85, z + 1.7), (x + cos(a) * 1.88, y + sin(a) * 1.88, z + 2.6), 0.07, 0.25)
    for s in (-1, 1): box('raw', (x, y + s * 1.98, z + 2.15), (1.15, 0.34, 1.0), 0.05); cyl('steel', (x, y + s * 2.1, z + 2.25), (x, y + s * 2.75, z + 2.25), 0.24, 24, 0.03); cyl('steel', (x, y + s * 2.66, z + 2.25), (x, y + s * 2.76, z + 2.25), 0.34, 24, 0.02)
    box('steel', (x + 0.5, y, z - 0.16), (1.0, 0.7, 0.34), 0.03)
    if lid: lathe('refr', [(0.35, 0.55), (1.5, 0.38), (1.95, 0.1), (1.95, 0)], (x, y, z + 4.16), seg=48); cyl('steel', (x, y, z + 4.7), (x, y, z + 5.05), 0.35, 20)
    else: lathe('hot', [(0, 0), (1.5, 0)], (x, y, z + 3.55), seg=40)
def car(x, y, l=5.0): box('orange', (x, y, 0.72), (l, 3.1, 0.55), 0.05); [cyl('steel', (x + a * l * 0.36, y + s * 1.42, 0.36), (x + a * l * 0.36, y + s * 1.6, 0.36), 0.34, 28) for a in (-1, 1) for s in (-1, 1)]; [box('orange', (x + s * l * 0.4, y, 1.15), (0.5, 2.4, 0.5), 0.04) for s in (-1, 1)]
for s in (-1, 1): [bar('steel', (a, 1.2 + s * 1.5, 0.03), (min(a + 6, 64), 1.2 + s * 1.5, 0.03), 0.07, 0.08) for a in range(36, 64, 6)]
# the furnace has just been tapped through its bottom hole into the ladle car below
car(39.2, 1.2); ladle(39.2, 1.2, 1.0); box('raw', (fx + 3.6, fy - 1.6, fz - 0.9), (1.5, 1.3, 0.9), 0.08)

# ------------------------------------------------ ladle furnace
lx, ly = 58.0, 1.2; car(lx, ly); ladle(lx, ly, 1.0)
for sx in (-3.9, 3.9):
    for y in (-2.6, 6.6): beam('column', (lx + sx, y, 0), (lx + sx, y, 9.4), 0.5, 0.45, 0.05, 0.03, (0, 1, 0))
    beam('column', (lx + sx, -2.6, 9.4), (lx + sx, 6.6, 9.4), 0.55, 0.3)
for y in (-2.6, 6.6): beam('column', (lx - 3.9, y, 9.4), (lx + 3.9, y, 9.4), 0.55, 0.3)
box('grate', (lx, 5.2, 5.35), (7.8, 2.9, 0.1), 0.01); K.rail([(lx - 3.9, 3.8, 5.4), (lx + 3.9, 3.8, 5.4)]); box('grate', (lx - 3.1, 0.6, 5.35), (1.5, 6.4, 0.1), 0.01); K.rail([(lx - 2.4, -2.5, 5.4), (lx - 2.4, 3.8, 5.4)]); K.rail([(lx - 3.85, -2.6, 5.4), (lx - 2.4, -2.6, 5.4)]); K.stair((lx - 7.9, -2.1, 0), (lx - 3.9, -2.1, 5.35))
lathe('grey', [(2.02, 5.42), (2.1, 5.46), (2.1, 6.05), (1.7, 6.35), (0.75, 6.6), (0.7, 6.55)], (lx, ly, 0), seg=56, sharp=0.2); lathe('refr', [(0.75, 6.5), (0.7, 6.62), (0, 6.62)], (lx, ly, 0), seg=32); lathe('hotw', [(1.55, 5.2), (1.55, 5.42)], (lx, ly, 0), seg=48)
for i, a in enumerate((pi / 2, pi / 2 + 2 * pi / 3, pi / 2 + 4 * pi / 3)):
    ex, ey = lx + cos(a) * 0.4, ly + sin(a) * 0.4; mx = lx + (i - 1) * 0.75; cyl('graph', (ex, ey, 4.9), (ex, ey, 9.3 - i * 0.15), 0.2, 28); lathe('copper', [(0.2, 0), (0.34, 0), (0.34, 0.4), (0.2, 0.4)], (ex, ey, 7.9), seg=28); bar('copper', (ex, ey + 0.28, 8.1), (mx, 5.6, 8.1), 0.24, 0.34, 0.02); box('blue', (mx, 5.8, 7.4), (0.42, 0.42, 4), 0.03)
for i in range(4): bx = lx - 2.7 + i * 1.8; lathe('grey', [(0.22, 0), (0.75, 1.0), (0.75, 2.4), (0.0, 2.45)], (bx, 9.6, 9.6), seg=24, sharp=0.3); pipe('grey', [(bx, 9.6, 9.6), (bx, 9.6, 8.9), (lx + 0.9, ly + 1.1, 6.5)], 0.11, 8)
# sampling robot, lance and the lollipop sample
box('orange', (lx + 3.0, -2.5, 5.75), (0.8, 0.8, 0.9), 0.06); cyl('orange', (lx + 3.0, -2.9, 6.5), (lx + 3.0, -2.1, 6.5), 0.36, 24, 0.03); bar('orange', (lx + 3.0, -2.5, 6.5), (lx + 3.35, -2.5, 8.2), 0.34, 0.42, 0.05); cyl('orange', (lx + 3.35, -2.85, 8.2), (lx + 3.35, -2.15, 8.2), 0.27, 24, 0.03); bar('orange', (lx + 3.35, -2.5, 8.2), (lx + 1.95, -1.1, 7.8), 0.24, 0.28, 0.04); bar('steel', (lx + 2.5, -1.6, 8.9), (lx + 1.15, -0.3, 5.2), 0.05); box('grate', (lx + 3.1, -2.4, 5.28), (1.6, 1.6, 0.1), 0.01); [bar('column', (lx + 3.1 + a, -2.4 + b, 0), (lx + 3.1 + a, -2.4 + b, 5.2), 0.12) for a in (-.7, .7) for b in (-.7, .7)]
crane(50, 1.2, 14)

# ------------------------------------------------ continuous caster, 9 m radius
cx, RC, CZ = 90.0, 9.0, ZP + 0.11 + 9.0; PL = 11.7
for x in (75, 80.2, 85.4):
    for y in (-4.2, 4.2, 9.4): beam('column', (x, y, 0), (x, y, PL - 0.3), 0.55, 0.5, 0.05, 0.03, (0, 1, 0))
for y in (-4.2, 4.2, 9.4): beam('column', (72.6, y, PL - 0.45), (89, y, PL - 0.45), 0.7, 0.35)
for x in np.arange(73, 89.5, 3.2): beam('column', (x, -4.4, PL - 0.4), (x, 9.6, PL - 0.4), 0.5, 0.25)
box('grate', (80.7, 2.6, PL), (16.6, 14.2, 0.12), 0.01, None, 1.4); K.rail([(72.5, -4.5, PL + 0.05), (89.0, -4.5, PL + 0.05), (89.0, -1.6, PL + 0.05)]); K.stair((66.6, -4, 0), (72.4, -4, PL * 0.5)); K.stair((78.2, -4, PL * 0.5), (72.4, -4, PL)) ; box('grate', (71.7, -4, PL * 0.5), (1.6, 1.3, 0.08), 0.01)
tx = 82.0; lathe('raw', [(0, 0), (1.7, 0), (1.7, 0.7), (1.35, 0.8), (1.35, 2.3), (1.6, 2.4), (1.6, 2.9), (0, 2.9)], (tx, 0, PL + 0.06), seg=48)  # ladle turret
for s in (-1, 1):
    for y in (-2.45, 2.45): bar('blue', (tx + s * 0.6, y * 0.75, PL + 2.4), (tx + s * 5.2, y, PL + 2.4), 0.5, 0.8, 0.05)
    ladle(tx + s * 5.0, 0, PL + 0.75 + (0.35 if s > 0 else 0), lid=True)
tz = PL - 0.75; box('raw', (cx - 0.1, 0, tz + 0.78), (3.1, 2.2, 1.0), 0.08); box('refr', (cx - 0.1, 0, tz + 1.3), (2.9, 2.0, 0.1), 0.02); [bar('orange', (cx - 1.4, s * 1.35, tz + 0.55), (cx + 1.6, s * 1.35, tz + 0.55), 0.25, 0.35, 0.03) for s in (-1, 1)]; [beam('column', (cx + 1.9, s * 1.9, 0), (cx + 1.9, s * 1.9, PL), 0.45, 0.4, 0.04, 0.025, (0, 1, 0)) for s in (-1, 1)]; cyl('refr', (cx, 0, tz - 0.35), (cx, 0, tz + 0.3), 0.1, 16)
box('copper', (cx, 0, CZ + 0.42), (0.75, 1.85, 0.85), 0.04); box('blue', (cx, 0, CZ + 0.3), (1.25, 2.5, 0.55), 0.05)
def arc(r, a): return np.array([cx + RC - r * cos(a), 0, CZ - r * sin(a)])
n = 34
for i in range(n + 1):  # strand guide rolls, inside and outside of the bow
    a = pi / 2 * i / n
    for r in (RC - 0.11 - 0.15, RC + 0.11 + 0.15): p = arc(r, a); cyl('roll', p + [0, -0.78, 0], p + [0, 0.78, 0], 0.145, 20, 0.02); [box('raw', p + [0, s * 0.92, 0], (0.3, 0.24, 0.3), 0.03, roty(-a)) for s in (-1, 1)]
for g in range(7):  # segments: frames, tie rods and cylinders
    a0, a1 = pi / 2 * (g * 5 - 0.35 + 0.5) / n, pi / 2 * (g * 5 + 4.3) / n
    for r, w in ((RC - 0.58, 0.34), (RC + 0.58, 0.34)):
        for s in (-1, 1): q = [arc(r, a0 + (a1 - a0) * f) + [0, s * 0.92, 0] for f in (0, 0.5, 1)]; [bar('blue', q[j], q[j + 1], 0.2, w, 0.03) for j in (0, 1)]
        for f in (0.12, 0.5, 0.88): p = arc(r + (0.05 if r > RC else -0.05), a0 + (a1 - a0) * f); bar('blue', p + [0, -1, 0], p + [0, 1, 0], 0.22, 0.26, 0.02)
    for f in (0.08, 0.92):
        for s in (-1, 1): a = a0 + (a1 - a0) * f; cyl('steel', arc(RC - 0.95, a) + [0, s * 1.18, 0], arc(RC + 0.85, a) + [0, s * 1.18, 0], 0.055, 12); cyl('yellow', arc(RC - 1.2, a) + [0, s * 1.18, 0], arc(RC - 0.8, a) + [0, s * 1.18, 0], 0.13, 16)
    a = (a0 + a1) / 2; pipe('pipeg', [arc(RC - 0.7, a) + [0, 0.7, 0], arc(RC - 1.7, a) + [0, 1.6, 0], arc(RC - 1.7, a) + [0, 4.4, 0]], 0.07, 8)
def table(a, b, pitch, r=0.17, drive=True, skip=()):
    m = int((b - a) / pitch); k = [a + pitch * (i + 0.5) for i in range(m)]
    for x in k:
        if any(p < x < q for p, q in skip): continue
        cyl('roll', (x, -W / 2 - 0.22, ZP - r), (x, W / 2 + 0.22, ZP - r), r, 24, 0.02); cyl('steel', (x, -W / 2 - 0.55, ZP - r), (x, W / 2 + 0.9, ZP - r), 0.075, 12)
        for s in (-1, 1): box('mach', (x, s * (W / 2 + 0.42), ZP - r), (0.26, 0.24, 0.32), 0.03)
        if drive: cyl('blue', (x, W / 2 + 0.95, ZP - r), (x, W / 2 + 1.55, ZP - r), 0.17, 18, 0.03); box('blue', (x, W / 2 + 1.25, ZP - r + 0.2), (0.2, 0.26, 0.12), 0.02)
    for s in (-1, 1):
        for p in np.arange(a, b, 6.0): q = min(p + 6, b); box('mach', ((p + q) / 2, s * (W / 2 + 0.42), ZP - r - 0.42), (q - p, 0.34, 0.5), 0.03); box('mach', ((p + q) / 2, s * (W / 2 + 0.26), ZP + 0.2), (q - p, 0.05, 0.42), 0.012); [box('conc', (p + 1 + d, s * (W / 2 + 0.42), 0.3), (0.7, 0.6, 1.0), 0.03) for d in (0, 3) if p + 1 + d < b]
table(99.4, 119.5, 0.8)
box('yellow', (106, -1.75, 2.2), (2.2, 0.35, 0.5), 0.04); box('yellow', (106, 1.75, 2.2), (2.2, 0.35, 0.5), 0.04); box('yellow', (106, 0, 3.5), (1.1, 3.9, 0.55), 0.05); [box('yellow', (106, s * 1.75, 2.85), (0.8, 0.3, 1.1), 0.04) for s in (-1, 1)]; [pipe('copper', [(106, s * 0.55, 3.3), (106, s * 0.55, 1.95)], 0.045, 10) for s in (-1, 1)]; [pipe('rubber', [(106.3, s * 0.5, 3.7), (106.9, s * 0.6, 4.3), (107.4, 3.2, 4.1)], 0.04, 8) for s in (-1, 1)]; [bar('steel', (99.6, s * 1.75, 1.9), (112, s * 1.75, 1.9), 0.12, 0.12) for s in (-1, 1)]; [bar('mach', (x, s * 1.75, 0), (x, s * 1.75, 1.85), 0.16) for x in np.arange(99.8, 112.2, 2.4) for s in (-1, 1)]

# ------------------------------------------------ walking-beam reheating furnace: slabs leave through the open end
gx0, gx1 = 119.6, 133.0
for s in (-1, 1): box('refr', ((gx0 + gx1) / 2, s * 2.35, 2.1), (gx1 - gx0, 0.55, 4.2), 0.03); box('mach', ((gx0 + gx1) / 2, s * 2.68, 2.2), (gx1 - gx0, 0.1, 4.4), 0.01)
box('refr', ((gx0 + gx1) / 2, 0, 4.35), (gx1 - gx0, 5.2, 0.6), 0.03); box('mach', ((gx0 + gx1) / 2, 0, 4.7), (gx1 - gx0, 5.5, 0.1), 0.01); [box('refr', (gx1 - 0.25, s * 1.65, 2.1), (0.5, 0.9, 4.2), 0.04) for s in (-1, 1)]; box('refr', (gx1 - 0.25, 0, 3.55), (0.5, 2.5, 1.1), 0.04)
for x in np.arange(gx0 + 0.3, gx1 + 0.1, 1.42):
    for s in (-1, 1): beam('blue', (x, s * 2.9, 0), (x, s * 2.9, 5.2), 0.3, 0.24, 0.03, 0.02, (0, 1, 0))
    beam('blue', (x, -2.9, 5.1), (x, 2.9, 5.1), 0.35, 0.2)
for x in np.arange(gx0 + 1.0, gx1 - 0.6, 1.42): cyl('orange', (x, -2.72, 3.0), (x, -3.35, 3.0), 0.24, 20, 0.03); pipe('yellow', [(x, -3.2, 3.2), (x, -3.2, 3.9)], 0.05, 8); pipe('grey', [(x + 0.18, -3.1, 3.15), (x + 0.18, -3.1, 4.35)], 0.09, 10)
pipe('yellow', [(gx0, -3.2, 3.95), (gx1, -3.2, 3.95)], 0.1, 12); pipe('grey', [(gx0 - 0.8, -3.1, 4.5), (gx1, -3.1, 4.5)], 0.26, 18); pipe('raw', [(gx0 + 2, 0, 4.7), (gx0 + 2, 0, 9), (gx0 + 2, 15, 9)], 0.8, 24, 1.4); box('hotw', ((gx0 + gx1) / 2, 0, 4.0), (gx1 - gx0 - 1.2, 3.9, 0.06), 0.01); [box('hotw', ((gx0 + gx1) / 2, s * 2.05, 2.6), (gx1 - gx0 - 1.2, 0.05, 2.6), 0.01) for s in (-1, 1)]
box('raw', (gx1 + 0.12, 0, 5.75), (0.35, 3.1, 1.7), 0.04); [bar('mach', (gx1 + 0.12, s * 1.7, 4.4), (gx1 + 0.12, s * 1.7, 8.2), 0.18) for s in (-1, 1)]; bar('mach', (gx1 + 0.12, -1.8, 8.2), (gx1 + 0.12, 1.8, 8.2), 0.25); [pipe('steel', [(gx1 + 0.12, s * 1.2, 6.6), (gx1 + 0.12, s * 1.2, 8.1)], 0.03, 6) for s in (-1, 1)]
table(133.4, 143.0, 0.8, 0.2); table(149.2, 159.6, 0.8, 0.2)

# ------------------------------------------------ primary descaler
dx = 137.6; box('mach', (dx, 0, 2.75), (2.4, 2.3, 1.5), 0.06); [box('mach', (dx, s * 1.2, 1.9), (2.4, 0.14, 2.2), 0.03) for s in (-1, 1)]; [pipe('steel', [(dx + a, -2.4, 3.75), (dx + a, 0.9, 3.75)], 0.11, 14) for a in (-0.5, 0.5)]; [pipe('steel', [(dx + a, -2.4, 3.75), (dx + a, -2.4, 0.4), (dx + a + 3, -5.0 + a, 0.4)], 0.11, 14) for a in (-0.5, 0.5)]

# ------------------------------------------------ four-high stands
def stand(x, wr, br, bl, tag, h=None, gap=0.02):
    ow = br * 2 + 0.16; post = 0.72; th = 0.8; yh = bl / 2 + 0.75; top = ZP + 2 * wr + 2 * br + 0.75; H = top + 1.15
    for s in (-1, 1):
        y = s * yh
        for a in (-1, 1): box('mach', (x + a * (ow / 2 + post / 2), y, H / 2 - 0.4), (post, th, H + 0.8), 0.07, None, 0.6); box('steel', (x + a * (ow / 2 + 0.015), y, H / 2 - 0.2), (0.03, th * 0.8, H - 1.6), 0.008); box('mach', (x + a * (ow / 2 + post + 0.12), y, 0.35), (0.5, th + 0.1, 0.7), 0.05); [cyl('steel', (x + a * (ow / 2 + post + 0.2), y + b, 0.65), (x + a * (ow / 2 + post + 0.2), y + b, 0.82), 0.09, 6, 0.01) for b in (-.25, .25)]
        box('mach', (x, y, H - 0.5), (ow + 0.1, th, 1.0), 0.06, None, 0.6); cyl('steel', (x, y, top - 0.42), (x, y, top + 0.18), br * 0.72, 32, 0.04)  # roll-gap cylinder
        for sg in (-1, 1):
            zb = ZP + sg * (2 * wr + br); zw = ZP + sg * wr
            box('chock', (x, y, zb), (ow - 0.04, th * 0.92, br * 1.62), 0.08, None, 0.6); box('chock', (x, y, zw), (ow * 0.72, th * 0.86, wr * 1.72), 0.05)
            f = y + s * th * 0.5; cyl('steel', (x, f - s * 0.06, zb), (x, f + s * 0.1, zb), br * 0.5, 36, 0.03); cyl('mach', (x, f + s * 0.08, zb), (x, f + s * 0.14, zb), br * 0.34, 36, 0.02); cyl('steel', (x, f - s * 0.06, zw), (x, f + s * 0.13, zw), wr * 0.58, 32, 0.02)
            for q in range(8): a = q * pi / 4 + 0.39; cyl('steel', (x + cos(a) * br * 0.43, f + s * 0.08, zb + sin(a) * br * 0.43), (x + cos(a) * br * 0.43, f + s * 0.14, zb + sin(a) * br * 0.43), 0.028, 6, 0.006)
    for sg in (-1, 1):
        cyl('roll', (x, -bl / 2, ZP + sg * (wr + gap / 2)), (x, bl / 2, ZP + sg * (wr + gap / 2)), wr, 56, 0.03); cyl('steel', (x, -yh, ZP + sg * wr), (x, yh + 0.9, ZP + sg * wr), wr * 0.6, 28); cyl('roll', (x, -bl / 2 + 0.05, ZP + sg * (2 * wr + br + gap)), (x, bl / 2 - 0.05, ZP + sg * (2 * wr + br + gap)), br, 72, 0.05); cyl('steel', (x, -yh, ZP + sg * (2 * wr + br)), (x, yh, ZP + sg * (2 * wr + br)), br * 0.62, 32)
        z1 = ZP + sg * (wr + 0.12); cyl('steel', (x, yh + 0.85, ZP + sg * wr), (x, yh + 1.35, ZP + sg * wr), wr * 0.82, 28, 0.04); cyl('orange', (x, yh + 1.35, ZP + sg * wr), (x, yh + 5.2, z1), 0.2, 24); cyl('steel', (x, yh + 5.2, z1), (x, yh + 5.7, z1), 0.34, 28, 0.04)  # spindles
    box('mach', (x, yh + 6.7, 1.45), (1.9, 2.0, 2.9), 0.1); box('mach', (x, yh + 6.7, 2.95), (1.4, 1.5, 0.35), 0.08); cyl('steel', (x, yh + 7.7, 1.5), (x, yh + 8.5, 1.5), 0.24, 24); cyl('steel', (x, yh + 7.95, 1.5), (x, yh + 8.25, 1.5), 0.45, 28, 0.04)
    cyl('blue', (x, yh + 8.5, 1.55), (x, yh + 11.6, 1.55), 1.15, 40, 0.12); box('blue', (x, yh + 10, 0.4), (2.2, 3.0, 0.8), 0.06); box('blue', (x, yh + 10, 2.85), (1.5, 2.2, 0.55), 0.06); [cyl('blue', (x, yh + 8.8 + i * 0.3, 1.55), (x, yh + 8.86 + i * 0.3, 1.55), 1.2, 40, 0.01) for i in range(9)]
    for a in (-1, 1): beam('mach', (x + a * (ow / 2 + post / 2), -yh, H + 0.15), (x + a * (ow / 2 + post / 2), yh, H + 0.15), 0.34, 0.3)
    box('grate', (x, 0, H + 0.36), (ow + 1.5, bl + 2.5, 0.05), 0.006); K.rail([(x - ow / 2 - 0.7, -yh - 0.45, H + 0.38), (x + ow / 2 + 0.7, -yh - 0.45, H + 0.38)])
    for a in (-1, 1): pipe('pipeb', [(x + a * (ow / 2 + 0.95), -yh - 0.1, 0.2), (x + a * (ow / 2 + 0.95), -yh - 0.1, ZP + 2 * wr + 0.55), (x + a * (wr + 0.42), 0, ZP + 2 * wr + 0.55)], 0.055, 10); cyl('pipeb', (x + a * (wr + 0.36), -bl / 2, ZP + 2 * wr + 0.2), (x + a * (wr + 0.36), bl / 2, ZP + 2 * wr + 0.2), 0.06, 12); bar('mach', (x + a * (wr + 0.5), -bl / 2, ZP + 0.35), (x + a * (wr + 0.18), -bl / 2, ZP + 0.09), 0.05, 0.05)
    for y in (-yh - 0.55,): [bar('steel', (x + a * 0.55, y + 0.1, 0.62), (x + a * 0.55, y - 1.9, 0.62), 0.12, 0.1) for a in (-1, 1)]; [box('conc', (x, y - d, 0.28), (1.9, 0.5, 0.56), 0.03) for d in (0.4, 1.6)]
    return H
# roughing stand R1 with its edger
ex = 143.9
for s in (-1, 1):
    cyl('roll', (ex, s * (W / 2 + 0.5), ZP - 0.45), (ex, s * (W / 2 + 0.5), ZP + 0.6), 0.48, 40, 0.04); box('mach', (ex, s * (W / 2 + 0.85), ZP + 1.05), (1.3, 1.5, 0.8), 0.07); box('mach', (ex, s * (W / 2 + 0.85), ZP - 0.95), (1.3, 1.5, 0.8), 0.07); box('mach', (ex, s * (W / 2 + 1.75), ZP + 0.05), (1.3, 0.5, 2.9), 0.07); cyl('steel', (ex, s * (W / 2 + 2.0), ZP), (ex, s * (W / 2 + 2.9), ZP), 0.26, 24, 0.03); cyl('blue', (ex, s * (W / 2 + 0.6), ZP + 1.45), (ex, s * (W / 2 + 0.6), ZP + 2.9), 0.42, 28, 0.05)
bar('mach', (ex, -2.2, ZP + 1.7), (ex, 2.2, ZP + 1.7), 0.5, 0.45, 0.04); stand(146.8, 0.55, 0.75, 1.7, 'R1', gap=0.05)
# crop shear and secondary descaler in front of the finishing mill
sx = 161.0; [box('mach', (sx, s * 1.35, 1.9), (1.7, 0.6, 3.8), 0.07) for s in (-1, 1)]; box('mach', (sx, 0, 3.75), (1.5, 2.4, 0.5), 0.05); [cyl('roll', (sx, -1.05, ZP + s * 0.62), (sx, 1.05, ZP + s * 0.62), 0.5, 36, 0.04) for s in (-1, 1)]; [box('steel', (sx, 0, ZP + s * 0.13), (0.12, 1.9, 0.16), 0.02) for s in (-1, 1)]; cyl('blue', (sx, 1.9, 2.1), (sx, 3.6, 2.1), 0.5, 28, 0.06)
box('mach', (163.4, 0, 2.3), (1.5, 2.1, 0.9), 0.05); [box('mach', (163.4, s * 1.1, 1.7), (1.5, 0.12, 1.9), 0.02) for s in (-1, 1)]; [pipe('steel', [(163.2 + a, -2.3, 0.4), (163.2 + a, -2.3, 3.0), (163.2 + a, 0.7, 3.0)], 0.09, 12) for a in (0, 0.45)]
FS = [167.6 + i * 5.4 for i in range(6)]
for i, x in enumerate(FS):
    H = stand(x, 0.38, 0.74, 1.7, f'F{i + 1}')
    if i < 5: lx2 = x + 2.7; cyl('roll', (lx2, -0.85, ZP - 0.13), (lx2, 0.85, ZP - 0.13), 0.1, 20); [bar('mach', (lx2, s * 0.95, ZP - 0.13), (lx2 - 0.8, s * 0.95, ZP - 0.75), 0.14, 0.12) for s in (-1, 1)]; [box('mach', (lx2, s * 0.86, ZP + 0.18), (1.5, 0.08, 0.4), 0.02) for s in (-1, 1)]
# operator pulpit over the finishing mill, on the drive side's far wall
for x in (176, 188): beam('column', (x, 14.6, 0), (x, 14.6, 8.6), 0.4, 0.4, 0.04, 0.025, (0, 1, 0))
box('grey', (182, 14.4, 8.7), (13, 3.2, 0.25), 0.03); box('grey', (182, 14.4, 11.9), (13, 3.4, 0.3), 0.03); box('grey', (182, 15.8, 10.3), (13, 0.15, 3), 0.02); box('grey', (182, 12.95, 9.2), (13, 0.12, 0.9), 0.02); box('screen', (182, 12.95, 10.6), (12.6, 0.05, 1.8), 0.01, None, 1.5); [box('grey', (x, 12.93, 10.6), (0.12, 0.14, 2.0), 0.01) for x in np.arange(175.6, 189, 2.1)]

# ------------------------------------------------ run-out table and laminar cooling
RO0, RO1 = 198.2, 226.2; table(RO0, RO1, 0.55, 0.13)
CB = [201.5 + i * 4.3 for i in range(5)]
for c in CB:
    beam('blue', (c - 1.7, 2.6, 0), (c - 1.7, 2.6, 4.9), 0.3, 0.26, 0.03, 0.02, (0, 1, 0)); beam('blue', (c + 1.7, 2.6, 0), (c + 1.7, 2.6, 4.9), 0.3, 0.26, 0.03, 0.02, (0, 1, 0))
    for d in (-1.7, 1.7): bar('blue', (c + d, 2.6, 4.75), (c + d, -1.4, 4.3), 0.2, 0.26, 0.02)
    pipe('pipeg', [(c - 1.9, 2.1, 4.95), (c + 1.9, 2.1, 4.95)], 0.24, 20)
    for k in range(6):  # headers with their swan-neck tubes
        hx = c - 1.5 + k * 0.6; cyl('pipeg', (hx, -1.05, 3.95), (hx, 1.95, 3.95), 0.115, 16); pipe('pipeg', [(hx, 1.8, 3.95), (hx, 2.1, 4.95)], 0.06, 8)
        for y in np.linspace(-0.62, 0.62, 13): pipe('steel', [(hx, y, 4.05), (hx, y, 4.24), (hx + 0.17, y, 4.24), (hx + 0.17, y, 3.72)], 0.014, 5, 0.06)

# ------------------------------------------------ downcoiler, below the pass line as it is in a real mill
qx, qz = 230.8, -0.55; px0, px1, py0, py1 = PIT; D = 3.6
for c, s in (((px0 - 0.15, (py0 + py1) / 2, -D / 2), (0.3, py1 - py0 + 0.6, D)), ((px1 + 0.15, (py0 + py1) / 2, -D / 2), (0.3, py1 - py0 + 0.6, D)), (((px0 + px1) / 2, py0 - 0.15, -D / 2), (px1 - px0, 0.3, D)), (((px0 + px1) / 2, py1 + 0.15, -D / 2), (px1 - px0, 0.3, D)), (((px0 + px1) / 2, (py0 + py1) / 2, -D - 0.1), (px1 - px0, py1 - py0, 0.2))): box('conc', c, s, 0.02, None, 0.6)
K.rail([(px0 - 0.4, py0 - 0.45, 0), (px1 + 0.4, py0 - 0.45, 0)]); [box('hazard', ((px0 + px1) / 2, py0 - 0.16, 0.03), (px1 - px0, 0.32, 0.03), 0.004) ]
for z, r in ((ZP + 0.46, 0.45), (ZP - 0.23, 0.22)): cyl('roll', (227.6, -0.85, z), (227.6, 0.85, z), r, 40, 0.03)  # pinch rolls
[box('mach', (227.6, s * 1.2, 1.9), (1.5, 0.5, 3.8), 0.06) for s in (-1, 1)]; box('mach', (227.6, 0, 3.7), (1.4, 2.9, 0.5), 0.05); [cyl('steel', (227.6, s * 1.2, 3.9), (227.6, s * 1.2, 4.7), 0.2, 20, 0.03) for s in (-1, 1)]
cyl('steel', (qx, -0.75, qz), (qx, 2.4, qz), 0.37, 36, 0.03); box('mach', (qx, 2.6, qz), (1.7, 1.0, 1.9), 0.08)
for a in (0.35, 2.45, 4.35):  # wrapper rolls stand open while the coil builds
    c = np.array([qx + cos(a) * 1.28, 0, qz + sin(a) * 1.28]); cyl('roll', c + [0, -0.75, 0], c + [0, 0.75, 0], 0.19, 28, 0.02); o = np.array([qx + cos(a) * 2.3, 0, qz + sin(a) * 2.1]); [bar('orange', c + [0, s * 0.85, 0], o + [0, s * 0.85, 0], 0.2, 0.3, 0.03) for s in (-1, 1)]; bar('orange', o + [0, -0.95, 0], o + [0, 0.95, 0], 0.25, 0.25, 0.03)
# test house: a glazed cabin with a tensile machine, beside the coiler
bx, by = 243.0, 9.6
box('grey', (bx, by, 0.06), (9, 6, 0.12)); box('grey', (bx, by, 4.1), (9.2, 6.2, 0.3), 0.04); box('grey', (bx, by + 3, 2), (9, 0.15, 4)); [box('grey', (bx + s * 4.45, by, 2), (0.12, 6, 4)) for s in (-1, 1)]; [box('grey', (bx - 4.4 + i * 2.2, by - 3, 2), (0.12, 0.14, 4), 0.01) for i in range(5)]; box('grey', (bx, by - 3, 0.55), (9, 0.1, 0.9), 0.01); [box('lamp', (bx + s * 2.2, by, 3.9), (2.6, 0.35, 0.05), 0.01) for s in (-1, 1)]
mx, my = bx - 1.6, by - 0.9; box('blue', (mx, my, 0.55), (1.4, 0.9, 0.9), 0.06); [cyl('steel', (mx + s * 0.45, my, 0.95), (mx + s * 0.45, my, 3.1), 0.07, 20) for s in (-1, 1)]; box('blue', (mx, my, 3.15), (1.35, 0.6, 0.35), 0.05); box('blue', (mx, my, 1.95), (1.2, 0.5, 0.25), 0.04); [box('steel', (mx, my, z), (0.26, 0.22, 0.34), 0.03) for z in (2.75, 2.25)]; box('steel', (mx, my, 2.5), (0.07, 0.03, 0.4), 0.005); box('grey', (bx + 1.8, by - 1, 0.55), (2.4, 0.9, 0.9), 0.03); box('screen', (bx + 1.8, by - 0.7, 1.45), (0.9, 0.05, 0.55), 0.01)

# ------------------------------------------------ coil yard: eyes face the visitor, second row nested on the first
def coil(x, y, z, r=0.89, w=W, mat='coil', tilt=0):
    prof = [(0.381, -w / 2)]; m = 11
    for i in range(m + 1): prof.append((0.381 + (r - 0.381) * i / m, -w / 2 + (R.random() - 0.5) * 0.02))
    for i in range(m, -1, -1): prof.append((0.381 + (r - 0.381) * i / m, w / 2 + (R.random() - 0.5) * 0.02))
    prof.append((0.381, -w / 2)); lathe(mat, prof, (x, y, z), (0, 1, 0), 48, sharp=0.6); [lathe('strap', [(r + 0.004, -0.02), (r + 0.009, -0.02), (r + 0.009, 0.02), (r + 0.004, 0.02)], (x, y + d, z), (0, 1, 0), 40) for d in (-0.32, 0.32)]
for row, y in enumerate((0.2, 2.6, 5.0)):
    if row == 2: rng = range(5, 14)
    else: rng = range(14)
    for i in rng:
        x = 251.5 + i * 1.96
        if row == 0 and i in (2, 3, 4): continue
        box('column', (x - 0.6, y, 0.09), (0.3, 1.3, 0.18), 0.03, roty(-0.4)); box('column', (x + 0.6, y, 0.09), (0.3, 1.3, 0.18), 0.03, roty(0.4)); coil(x, y, 0.95)
    for i in rng:
        if row == 0 and i in (1, 2, 3, 4, 13) or i == 13: continue
        if R.random() < 0.82: coil(251.5 + i * 1.96 + 0.98, y, 0.95 + 1.51)
crane(262, 1.5, 12)
# back gate towards the trucks
for y in np.arange(-15.3, 17, 3.4): (box('wall', (X1 + 0.2, y, 13), (0.08, 3.4, 26), 0.005, None, 1.6) if abs(y) > 5.2 else box('wall', (X1 + 0.2, y, 18.2), (0.08, 3.4, 15.6), 0.005, None, 1.6))
box('column', (X1 + 0.3, 0, 10.45), (0.5, 11.6, 0.5)); [box('hazard', (X1 + 0.3, s * 5.35, 5.2), (0.42, 0.42, 10.4), 0.03) for s in (-1, 1)]
# small things that give the place its scale
for x in (24, 47, 68, 114, 152, 206, 238): box('red', (x, -14.9, 1.25), (0.5, 0.3, 0.9), 0.03); [cyl('red', (x + 1.1 + i * 0.3, -14.9, 0.05), (x + 1.1 + i * 0.3, -14.9, 0.62), 0.085, 16, 0.03) for i in range(2)]; box('grey', (x + 3, -14.9, 1.1), (1.6, 0.6, 2.0), 0.03); box('screen', (x + 2.7, -14.58, 1.6), (0.4, 0.02, 0.28), 0.005)
M = K.merged()
if __name__ == '__main__':
    v = sum(len(m[0]) for m in M.values()); t = sum(len(m[3]) for m in M.values()); print('parts', len(M), 'vertices', v, 'triangles', t); mats = {}
    for (z, m), d in M.items(): mats[m] = mats.get(m, 0) + len(d[3])
    print(dict(sorted(mats.items(), key=lambda x: -x[1]))); bad = 0
    for d in M.values(): P, N, E, F = d; g = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); bad += ((g * N[F].mean(1)).sum(1) < -1e-7).sum()
    print('faces the wrong way round', bad)
