"""Small mesh kit: chamfered boxes, turned parts, pipes and beams, collected per zone and material.
Z is up, X runs along the line, Y is depth. The visitor walks on the -Y side. One unit is one metre."""
import numpy as np
from math import pi, cos, sin, hypot, atan2
ZONE = 24.0
class Kit:
    def __init__(s): s.parts = {}
    def add(s, mat, P, N, E, F, zone=None):
        P = np.asarray(P, float); z = int(P[:, 0].mean() // ZONE) if zone is None else zone
        s.parts.setdefault((z, mat), []).append((P, np.asarray(N, float), np.asarray(E, float), np.asarray(F, int)))
    # ---- box with chamfered, wearable edges
    def box(s, mat, c, size, ch=0.02, R=None, step=0.9, zone=None):
        c = np.array(c, float); h = np.array(size, float) / 2; ch = min(ch, h.min() * 0.45); P, N, E, F = [], [], [], []; corner = {}
        def lines(l):
            a = l - ch; ins = 0.035
            if a < 0.12: return np.array([-a, a])
            n = max(1, int(np.ceil(2 * (a - ins) / step))); return np.concatenate([[-a], np.linspace(-a + ins, a - ins, n + 1), [a]])
        for ax in range(3):
            u, v = [(1, 2), (2, 0), (0, 1)][ax]; U, V = lines(h[u]), lines(h[v])
            for sg in (1, -1):
                o = len(P); nu, nv = len(U), len(V)
                for j in range(nv):
                    for i in range(nu):
                        p = np.zeros(3); p[ax] = sg * h[ax]; p[u] = U[i]; p[v] = V[j]; n = np.zeros(3); n[ax] = sg; P.append(p); N.append(n); E.append(1.0 if i in (0, nu - 1) or j in (0, nv - 1) else 0.0)
                for j in range(nv - 1):
                    for i in range(nu - 1):
                        a, b, d, e = o + j * nu + i, o + j * nu + i + 1, o + (j + 1) * nu + i, o + (j + 1) * nu + i + 1; F += [(a, b, e), (a, e, d)] if sg > 0 else [(a, e, b), (a, d, e)]
                for j, sv in ((0, -1), (nv - 1, 1)):
                    for i, su in ((0, -1), (nu - 1, 1)): k = [0, 0, 0]; k[ax] = sg; k[u] = su; k[v] = sv; corner[(ax, *k)] = o + j * nu + i
        # chamfer strips and corner triangles join the three faces that meet there
        for ax in range(3):
            b, d = (ax + 1) % 3, (ax + 2) % 3
            for sb in (1, -1):
                for sd in (1, -1):
                    k0 = [0] * 3; k0[b] = sb; k0[d] = sd; k1 = list(k0); k0[ax] = -1; k1[ax] = 1
                    q = [corner[(b, *k0)], corner[(b, *k1)], corner[(d, *k1)], corner[(d, *k0)]]; F += [(q[0], q[1], q[2]), (q[0], q[2], q[3])] if sb * sd < 0 else [(q[0], q[2], q[1]), (q[0], q[3], q[2])]
        for sx in (1, -1):
            for sy in (1, -1):
                for sz in (1, -1): t = [corner[(a, sx, sy, sz)] for a in range(3)]; F.append(tuple(t) if sx * sy * sz > 0 else (t[0], t[2], t[1]))
        P, N = np.array(P), np.array(N)
        if R is not None: P, N = P @ R.T, N @ R.T
        s.add(mat, P + c, N, E, F, zone)
    # ---- turned part: profile of (radius, height) along an axis
    def lathe(s, mat, prof, at, axis=(0, 0, 1), seg=32, arc=(0, 2 * pi), sharp=0.5, zone=None):
        a = np.array(axis, float); a /= np.linalg.norm(a); t = np.array([0, 0, 1.0]) if abs(a[2]) < 0.9 else np.array([1.0, 0, 0]); u = np.cross(t, a); u /= np.linalg.norm(u); v = np.cross(a, u)
        pr = np.array(prof, float); P, N, E, F = [], [], [], []; th = np.linspace(arc[0], arc[1], seg + 1); at = np.array(at, float); ring = np.outer(np.cos(th), u) + np.outer(np.sin(th), v)
        dirs = np.diff(pr, axis=0); ln = np.hypot(dirs[:, 0], dirs[:, 1]); ln[ln == 0] = 1; nn = np.stack([dirs[:, 1] / ln, -dirs[:, 0] / ln], 1)
        for i in range(len(pr) - 1):
            n0 = n1 = nn[i]
            if i > 0 and nn[i] @ nn[i - 1] > sharp: n0 = nn[i] + nn[i - 1]; n0 = n0 / np.linalg.norm(n0)
            if i < len(pr) - 2 and nn[i] @ nn[i + 1] > sharp: n1 = nn[i] + nn[i + 1]; n1 = n1 / np.linalg.norm(n1)
            m = max(1, int(abs(ln[i]) / 0.8)); o = len(P)
            for k in range(m + 1):
                f = k / m; r, hh = pr[i] * (1 - f) + pr[i + 1] * f; q = n0 * (1 - f) + n1 * f
                for w in ring: P.append(at + w * r + a * hh); N.append(w * q[0] + a * q[1]); E.append(0.6 if ln[i] < 0.05 else 0.0)
            for k in range(m):
                for j in range(seg): A = o + k * (seg + 1) + j; B = A + seg + 1; F += [(A, A + 1, B + 1), (A, B + 1, B)]
        s.add(mat, P, N, E, F, zone)
    def cyl(s, mat, p0, p1, r, seg=20, ch=0.015, zone=None, bore=0):
        p0, p1 = np.array(p0, float), np.array(p1, float); L = np.linalg.norm(p1 - p0); ch = min(ch, r * 0.4, L * 0.3)
        s.lathe(mat, [(bore, 0), (r - ch, 0), (r, ch), (r, L - ch), (r - ch, L), (bore, L)], p0, p1 - p0, seg, sharp=0.95, zone=zone)
    # ---- pipe through points, corners rounded
    def pipe(s, mat, pts, r, seg=10, bend=None, zone=None):
        pts = [np.array(p, float) for p in pts]; bend = bend or r * 3; path = [pts[0]]
        for i in range(1, len(pts) - 1):
            a, b, c = pts[i - 1], pts[i], pts[i + 1]; d0 = (a - b) / np.linalg.norm(a - b); d1 = (c - b) / np.linalg.norm(c - b); k = min(bend, np.linalg.norm(a - b) * 0.45, np.linalg.norm(c - b) * 0.45)
            for f in np.linspace(0, 1, 6): path.append((1 - f) ** 2 * (b + d0 * k) + 2 * f * (1 - f) * b + f * f * (b + d1 * k))
        path.append(pts[-1]); full = [path[0]]
        for p in path[1:]:
            n = max(1, int(np.linalg.norm(p - full[-1]) / 1.5)); q = full[-1]; full += [q + (p - q) * (k + 1) / n for k in range(n)]
        path = np.array(full); T = np.gradient(path, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-9
        ref = np.array([0, 0, 1.0]) if abs(T[0][2]) < 0.9 else np.array([1.0, 0, 0]); u = np.cross(T[0], ref); u /= np.linalg.norm(u); P, N, F = [], [], []; th = np.linspace(0, 2 * pi, seg, endpoint=False)
        for p, t in zip(path, T):
            u = u - t * (u @ t); u /= np.linalg.norm(u); w = np.cross(t, u)
            for q in th: n = u * cos(q) + w * sin(q); P.append(p + n * r); N.append(n)
        for i in range(len(path) - 1):
            for j in range(seg): A, B = i * seg + j, i * seg + (j + 1) % seg; F += [(A, B, B + seg), (A, B + seg, A + seg)]
        s.add(mat, P, N, np.zeros(len(P)), F, zone)
    # ---- rolled beam between two points
    def beam(s, mat, p0, p1, h=0.4, b=0.3, tf=0.03, tw=0.02, up=(0, 0, 1)):
        p0, p1 = np.array(p0, float), np.array(p1, float); d = p1 - p0; L = np.linalg.norm(d); x = d / L; up = np.array(up, float); y = np.cross(up, x)
        if np.linalg.norm(y) < 1e-3: y = np.cross([0, 1.0, 0], x)
        y /= np.linalg.norm(y); z = np.cross(x, y); R = np.stack([x, y, z], 1); m = (p0 + p1) / 2
        s.box(mat, m + z * (h / 2 - tf / 2), (L, b, tf), 0.004, R, 2.0); s.box(mat, m - z * (h / 2 - tf / 2), (L, b, tf), 0.004, R, 2.0); s.box(mat, m, (L, tw, h - 2 * tf), 0.002, R, 2.0)
    # one-sided sheet: centre, two half-edge vectors; faces along u x v
    def sheet(s, mat, c, u, v, step=1.6):
        c, u, v = np.array(c, float), np.array(u, float), np.array(v, float); nu, nv = max(1, round(2 * np.linalg.norm(u) / step)), max(1, round(2 * np.linalg.norm(v) / step)); n = np.cross(u, v); n /= np.linalg.norm(n)
        P = [c + u * a + v * b for b in np.linspace(-1, 1, nv + 1) for a in np.linspace(-1, 1, nu + 1)]; F = []
        for j in range(nv):
            for i in range(nu): a = j * (nu + 1) + i; F += [(a, a + 1, a + nu + 2), (a, a + nu + 2, a + nu + 1)]
        s.add(mat, P, np.tile(n, (len(P), 1)), np.zeros(len(P)), F)
    def bar(s, mat, p0, p1, w=0.08, t=None, ch=0.006):
        p0, p1 = np.array(p0, float), np.array(p1, float); d = p1 - p0; L = np.linalg.norm(d); x = d / L; up = np.array([0, 0, 1.0]) if abs(x[2]) < 0.95 else np.array([0, 1.0, 0]); y = np.cross(up, x); y /= np.linalg.norm(y); s.box(mat, (p0 + p1) / 2, (L, w, t or w), ch, np.stack([x, y, np.cross(x, y)], 1), 2.0)
    def rail(s, pts, h=1.1, mat='yellow'):
        pts = [np.array(p, float) for p in pts]
        for a, b in zip(pts[:-1], pts[1:]):
            L = np.linalg.norm(b - a); n = max(1, round(L / 1.5))
            for z in (h, h * 0.55): s.pipe(mat, [a + [0, 0, z], b + [0, 0, z]], 0.022, 6)
            s.bar(mat, a + [0, 0, 0.06], b + [0, 0, 0.06], 0.01, 0.12, 0.002)
            for i in range(n + 1): q = a + (b - a) * i / n; s.pipe(mat, [q, q + [0, 0, h]], 0.024, 6)
    def stair(s, a, b, w=0.9, side=(0, 1, 0)):
        a, b, y = np.array(a, float), np.array(b, float), np.array(side, float); n = int(abs(b[2] - a[2]) / 0.22)
        for k in (-1, 1): o = y * w / 2 * k; s.bar('grey', a + o, b + o, 0.03, 0.24); s.pipe('yellow', [a + o + [0, 0, 1], b + o + [0, 0, 1]], 0.022, 6); [s.pipe('yellow', [a + (b - a) * f + o, a + (b - a) * f + o + [0, 0, 1]], 0.02, 6) for f in np.linspace(0, 1, 5)]
        for i in range(n): c = a + (b - a) * (i + 0.5) / n; sz = np.abs(y) * w + np.array([0.26, 0.26, 0]) * (1 - np.abs(y)); s.box('grate', c, (sz[0], sz[1], 0.03), 0.004)
    def merged(s):
        out = {}
        for k, L in s.parts.items():
            o = 0; P, N, E, F = [], [], [], []
            for p, n, e, f in L: P.append(p); N.append(n); E.append(e); F.append(f + o); o += len(p)
            out[k] = (np.concatenate(P), np.concatenate(N), np.concatenate(E), np.concatenate(F))
        return out
def rotz(a): c, s = cos(a), sin(a); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1.0]])
def roty(a): c, s = cos(a), sin(a); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
def euler(a, b, c): ca, sa = cos(a), sin(a); return rotz(c) @ roty(b) @ np.array([[1, 0, 0], [0, ca, -sa], [0, sa, ca]])
