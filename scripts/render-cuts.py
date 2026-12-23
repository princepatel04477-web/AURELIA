"""Ray-traced top views of the eight diamond cuts -> public/shop/cut-*.webp.

Each stone is a convex polyhedron with a diamond's index of refraction. Light is
followed through refraction and internal reflection, once per colour channel, so
the sparkle pattern comes from the facets themselves.  Run: python scripts/render-cuts.py
"""
from multiprocessing import Pool
import numpy as np
from PIL import Image
from scipy.spatial import ConvexHull

SIZE, SS, BOUNCES = 600, 2, 16
IOR = (2.405, 2.418, 2.445)


def superellipse(rx, ry, n):
    def at(t):
        c, s = np.cos(t), np.sin(t)
        return rx * np.sign(c) * abs(c) ** (2 / n), ry * np.sign(s) * abs(s) ** (2 / n)
    return at


def pear(t):
    c, s = np.cos(t), np.sin(t)  # s > 0 is the pointed end
    return 0.66 * c * (1 - 0.45 * s * s if s > 0 else 1), (s * 1.06 - 0.06 if s > 0 else s * 0.68 - 0.06) + 0.0


def marquise(t):
    c, s = np.cos(t), np.sin(t)
    return 0.52 * np.sign(c) * abs(c) ** 1.45, s


def heart(t):
    x = 16 * np.sin(t) ** 3
    y = 13 * np.cos(t) - 5 * np.cos(2 * t) - 2 * np.cos(3 * t) - np.cos(4 * t)
    return x / 16, (y + 2.5) / 16


def brilliant(at, depth=0.86, table=0.56):
    """Table, star points, girdle and lower-half points of a brilliant cut."""
    def ring(count, scale, z, offset=0.0, start=np.pi / 2):
        out = []
        for i in range(count):
            x, y = at(start + (i + offset) / count * 2 * np.pi)
            out.append((x * scale, y * scale, z))
        return out
    # Size the heights from the narrow side, as a cutter does.
    w = min(max(abs(at(t)[0]) for t in np.linspace(0, 2 * np.pi, 200)), 1)
    hc, d = 0.33 * w, depth * w
    pts = ring(48, 1, 0.012) + ring(48, 1, -0.012)
    pts += ring(8, table, hc)
    pts += ring(8, 0.775, hc * 0.56, 0.5)
    pts += ring(16, 0.93, hc * 0.19, 0.5)
    pts += ring(8, 0.30, -d * 0.735, 0.5)
    pts += [(0, 0, -d)]
    return np.array(pts)


def step(w, h, corner):
    """Emerald cut: nested octagons."""
    def octagon(inset, z):
        a, b, c = w - inset, h - inset, max(corner - inset * 0.45, 0.02)
        c = min(c, a * 0.8)
        return [(sx * (a - dx), sy * (b - dy), z) for sx in (-1, 1) for sy in (-1, 1) for dx, dy in ((0, c), (c, 0))]
    pts = []
    for inset, z in ((0, 0.012), (0.075, 0.095), (0.155, 0.16), (0.25, 0.2)):
        pts += octagon(inset * w / 0.66, z)
    for inset, z in ((0, -0.012), (0.13, -0.2), (0.28, -0.37), (0.45, -0.5)):
        pts += octagon(inset * w / 0.66, z)
    pts += [(0, h - w * 0.92, -0.6), (0, -(h - w * 0.92), -0.6)]
    return np.array(pts)


def heart_half():
    full = brilliant(heart, depth=0.72)
    keep = [p for p in full if p[0] > -1e-9]
    # Close the half stone along the mirror line.
    for p in full:
        if p[0] < -1e-9:
            keep.append((0, p[1], p[2])) if abs(p[0]) < 0.2 else None
    for t in (0, np.pi):
        x, y = heart(t)
        for s, z in ((1, 0.012), (1, -0.012), (0.56, 0.2), (0.3, -0.45)):
            keep.append((0, y * s, z))
    keep += [(0, 0, -0.62), (0, 0, 0.2)]
    return np.array(keep)


SHAPES = {
    'round': brilliant(superellipse(0.88, 0.88, 2)),
    'oval': brilliant(superellipse(0.70, 1.0, 2)),
    'cushion': brilliant(superellipse(0.80, 0.94, 3.4)),
    'emerald': step(0.66, 0.96, 0.22),
    'princess': brilliant(superellipse(0.79, 0.79, 14), depth=0.9, table=0.62),
    'pear': brilliant(pear),
    'marquise': brilliant(marquise),
    'heart': heart_half(),
}


def environment(d):
    """A photographer's white sweep: bright, with dark flags that the facets pick up."""
    x, y, z = d[:, 0], d[:, 1], d[:, 2]
    lum = np.where(z > 0, 1.02 - 0.22 * (1 - z), 0.80 + 0.15 * z)
    soft = lambda v, a, b: np.clip((v - a) / (b - a), 0, 1)
    lum *= 1 - 0.86 * soft(z, 0.945, 0.975)  # the camera itself: the dark arrows
    rng = np.random.default_rng(11)
    for i in range(46):
        c = rng.normal(size=3)
        c[2] = abs(c[2]) * (1 if i % 4 else -1)
        c /= np.linalg.norm(c)
        k = soft(d @ c, 0.955, 0.985)
        lum = lum * (1 - k) + (0.22 if i % 2 else 1.3) * k
    lum *= 1 - 0.45 * np.exp(-((z - 0.18) / 0.09) ** 2) * soft(np.abs(x), 0.2, 0.8)
    return lum


def refract(d, n, eta):
    """d travels against n. Returns the bent ray and a mask of rays that get through."""
    cos = -np.einsum('ij,ij->i', d, n)
    k = 1 - eta * eta * (1 - cos * cos)
    ok = k > 0
    t = eta * d + ((eta * cos - np.sqrt(np.clip(k, 0, None)))[:, None]) * n
    return t, ok


def fresnel(cos_i, cos_t, n1, n2):
    rs = (n1 * cos_i - n2 * cos_t) / (n1 * cos_i + n2 * cos_t)
    rp = (n1 * cos_t - n2 * cos_i) / (n1 * cos_t + n2 * cos_i)
    return 0.5 * (rs * rs + rp * rp)


def render(name):
    points = SHAPES[name]
    hull = ConvexHull(points)
    planes = np.unique(np.round(hull.equations, 6), axis=0)
    if name == 'heart':
        planes = planes[~(planes[:, 0] < -0.999)]
        planes = np.vstack([planes, [-1, 0, 0, 0]])
    N, D = planes[:, :3], -planes[:, 3]  # inside: N.p <= D
    mirror = np.where(N[:, 0] < -0.999)[0] if name == 'heart' else np.array([], int)

    lo, hi = points[:, :2].min(0), points[:, :2].max(0)
    if name == 'heart':
        lo[0] = -hi[0]
    mid, half = (lo + hi) / 2, 1.02
    n = SIZE * SS
    axis = ((np.arange(n) + 0.5) / n * 2 - 1) * half
    gx, gy = np.meshgrid(mid[0] + axis, mid[1] - axis)
    origin = np.stack([np.abs(gx) if name == 'heart' else gx, gy, np.full_like(gx, 3)], -1).reshape(-1, 3)
    down = np.array([0.0, 0.0, -1.0])

    # Where each vertical ray enters the stone.
    den = N @ down
    enter = np.full(len(origin), -np.inf)
    leave = np.full(len(origin), np.inf)
    face = np.zeros(len(origin), int)
    for i in range(len(N)):
        dist = D[i] - origin @ N[i]
        if i in mirror:
            continue
        if den[i] < -1e-9:
            t = dist / den[i]
            face[t > enter] = i
            enter = np.maximum(enter, t)
        elif den[i] > 1e-9:
            leave = np.minimum(leave, dist / den[i])
        else:
            leave[dist < 0] = -np.inf
    inside = enter < leave
    start = origin[inside] + enter[inside, None] * down
    normal = N[face[inside]]
    out = np.zeros((len(start), 3))

    for ch, ior in enumerate(IOR):
        d = np.tile(down, (len(start), 1))
        cos_i = -np.einsum('ij,ij->i', d, normal)
        t, _ = refract(d, normal, 1 / ior)
        cos_t = -np.einsum('ij,ij->i', t, normal)
        r = fresnel(cos_i, cos_t, 1, ior)
        colour = r * environment(d + 2 * cos_i[:, None] * normal)
        idx, p, d, weight = np.arange(len(start)), start.copy(), t, 1 - r
        for bounce in range(BOUNCES):
            # Nearest facet ahead of each ray, in blocks to keep memory flat.
            hit = np.empty(len(p), int)
            dist = np.empty(len(p))
            for k in range(0, len(p), 40000):
                dn = d[k:k + 40000] @ N.T
                with np.errstate(divide='ignore', invalid='ignore'):
                    t_all = np.where(dn > 1e-6, (D - p[k:k + 40000] @ N.T) / dn, np.inf)
                hit[k:k + 40000] = best = t_all.argmin(1)
                dist[k:k + 40000] = t_all[np.arange(len(best)), best]
            p = p + np.clip(dist, 0, None)[:, None] * d
            nh = N[hit]
            cos_i = np.einsum('ij,ij->i', d, nh)
            exit_dir, ok = refract(d, -nh, ior)
            if len(mirror):
                ok &= ~np.isin(hit, mirror)
            refl = np.ones(len(p))
            cos_t = np.einsum('ij,ij->i', exit_dir, nh)
            refl[ok] = fresnel(cos_i[ok], cos_t[ok], ior, 1)
            colour[idx[ok]] += weight[ok] * (1 - refl[ok]) * environment(exit_dir[ok])
            weight = weight * refl
            d = d - 2 * cos_i[:, None] * nh
            alive = weight > 0.02
            idx, p, d, weight = idx[alive], p[alive], d[alive], weight[alive]
            if not len(idx):
                break
        colour[idx] += weight * environment(d)
        out[:, ch] = colour

    # Lift towards a bright studio exposure while keeping the dark facets crisp.
    lum = out.mean(1, keepdims=True)
    out = lum + (out - lum) * 0.55
    out = np.clip((out - 0.5) * 1.08 + 0.56, 0.08, 1)
    img = np.zeros((n * n, 4))
    img[inside, :3] = out * (0.985, 0.995, 1.0)
    img[inside, 3] = 1
    img = img.reshape(n, n, 4)
    # Facet edges catch a hairline of shade, which also holds the outline on ivory.
    mask = img[..., 3]
    edge = mask.copy()
    for shift in (3, -3):
        edge = np.minimum(edge, np.roll(mask, shift, 0))
        edge = np.minimum(edge, np.roll(mask, shift, 1))
    img[..., :3] *= np.where((mask - edge) > 0, 0.72, 1)[..., None]
    pic = Image.fromarray((img * 255).round().astype(np.uint8), 'RGBA').resize((SIZE, SIZE), Image.LANCZOS)
    pic.save(f'public/shop/cut-{name}.webp', quality=92, method=6)
    return name


if __name__ == '__main__':
    with Pool(4) as pool:
        for done in pool.imap_unordered(render, SHAPES):
            print(done, flush=True)
