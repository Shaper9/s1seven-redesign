"""Packs the mill for the browser: 16-bit positions, 8-bit normals with edge wear, and the two light bakes."""
import pickle, json, gzip, base64, numpy as np, sys, os
from plant import M
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../site/mill/'); B = pickle.load(open('bake.pkl', 'rb')) if os.path.exists('bake.pkl') else {('day', *k): (.18+.25*np.maximum(v[1][:, 2:3], 0))*np.ones((1,3)) for k, v in M.items()}; parts, blob = [], bytearray(); DAY, HOT, G = 3.0, 14.0, 2.4
def put(a):
    while len(blob) % 4: blob.append(0)
    o = len(blob); blob.extend(a.tobytes()); return o
for (z, m), (P, N, E, F) in sorted(M.items()):
    Q = np.stack([P[:, 0], P[:, 2], -P[:, 1]], 1); n = np.stack([N[:, 0], N[:, 2], -N[:, 1]], 1); n /= np.linalg.norm(n, axis=1)[:, None] + 1e-9; mn = Q.min(0); ex = np.maximum(Q.max(0) - mn, 1e-4); w = len(Q) > 65535
    enc = lambda k, mx: np.concatenate([np.round(np.clip(B.get((k, z, m), np.zeros((len(Q), 3))) / mx, 0, 1) ** (1 / G) * 255), np.full((len(Q), 1), 255)], 1).astype('u1')
    parts.append(dict(z=int(z), m=m, v=len(Q), t=int(F.size), w=int(w), min=[round(float(v), 5) for v in mn], ext=[round(float(v), 5) for v in ex], o=put(np.round((Q - mn) / ex * 65535).astype('<u2')), n=put(np.round(np.concatenate([n, E[:, None]], 1) * 127).astype('i1')), d=put(enc('day', DAY)), h=put(enc('hot', HOT)), i=put(F.astype('<u4' if w else '<u2').ravel())))
env = json.load(open('env.json')) if os.path.exists('env.json') else [30]
json.dump(dict(parts=parts, env=env), open(out + 'hall.json', 'w'), separators=(',', ':')); open(out + 'hall.txt', 'wb').write(base64.b64encode(gzip.compress(bytes(blob), 9, mtime=0))); print('raw MB', round(len(blob) / 1e6, 1), 'packed MB', round(os.path.getsize(out + 'hall.txt') / 1e6, 1))
for k in ('day', 'hot') if os.path.exists('bake.pkl') else (): a = np.concatenate([v for q, v in B.items() if q[0] == k]).max(1); print(k, 'percentiles 50/90/99/99.9', np.round(np.percentile(a, [50, 90, 99, 99.9]), 3))
