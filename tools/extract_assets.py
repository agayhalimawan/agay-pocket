#!/usr/bin/env python3
"""Lossless cut-outs for AGAY x MICA.

    pip install pillow numpy scipy
    python3 tools/extract_assets.py            # cut photos in assets/raw + rebuild the manifest
    python3 tools/extract_assets.py star bow   # only these keys
    python3 tools/extract_assets.py --manifest # only rebuild js/asset-manifest.js from files on disk
    python3 tools/extract_assets.py --qr       # rebuild the Blend QR from js/config.js (needs: pip install segno)

How it works
  * Nothing is ever resized and nothing is ever saved lossy.
  * The background is removed by a flood fill that starts at the photo border, so white
    eyes, stitching, mugs and tears inside a figure cannot be eaten.
    Holes that show background (a bow loop, a mug handle) are opened only at listed seeds.
  * Only the 1-2 px boundary band gets new colour/alpha (halo removal). Every fully opaque
    interior pixel is byte-identical to the source photo; the script asserts it.
  * One documented exception: the felt star, whose tip sat under a Pinterest caption.
    That tip is rebuilt from the star's own clean right arm (see repair_star).
"""
import io
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "assets" / "raw"
MANIFEST = ROOT / "js" / "asset-manifest.js"
QR_FILE = ROOT / "assets" / "spotify-blend-qr.svg"
IMAGE_EXT = (".webp", ".png")

# key: (folder, photo number, rough box around the subject, options)
#   thr    colour distance that still counts as background
#   halo   px of white sticker outline to peel (photo-4 cut-outs carry one)
#   holes  seed points (photo coordinates) of enclosed background to open
#   band   depth in px of the edge zone that is unmixed from the background (fur needs more)
#   outline  hand-traced top edge for clear plastic, which is almost background-coloured
#   drop   boxes that belong to a neighbouring figure
CUP_LID = ((671, 411), (689, 413), (688, 421), (671, 500), (641, 601), (690, 607), (712, 613), (719, 621),
           (721, 640), (723, 657), (730, 660), (730, 668), (718, 675), (704, 680), (464, 680), (461, 673),
           (443, 663), (444, 652), (453, 645), (454, 622), (458, 613), (470, 607), (500, 603), (560, 600),
           (616, 601), (632, 540), (652, 480), (668, 421))

ASSETS = {
    "hero-bear":   ("characters", 1, (110, 60, 690, 850),    dict(thr=12, band=4, holes=((566, 460), (270, 818)))),
    "fig-01":      ("characters", 4, (36, 592, 436, 1238),   dict(thr=9, halo=6, band=3)),
    "fig-02":      ("characters", 4, (744, 711, 1030, 1132), dict(thr=9, halo=6, band=3)),
    "fig-03":      ("characters", 3, (18, 985, 252, 1417),   dict(thr=9)),
    "fig-04":      ("characters", 3, (817, 1434, 1041, 1855), dict(thr=7, holes=((991, 1744),))),
    "fig-05":      ("characters", 3, (577, 1429, 821, 1862), dict(thr=9, holes=((667, 1656), (648, 1696), (725, 1800)))),
    "fig-06":      ("characters", 3, (784, 948, 1074, 1434), dict(thr=9, holes=((934, 1360),))),
    "keep-out":    ("characters", 3, (802, 499, 1080, 955),  dict(thr=9, holes=((902, 832),), drop=((802, 499, 811, 955), (802, 499, 819, 636)))),
    "star":        ("stickers", 5, (66, 10, 500, 426),       dict(thr=22, repair="star")),
    "button":      ("stickers", 5, (603, 13, 1027, 438),     dict(thr=12)),
    "clip":        ("stickers", 5, (10, 408, 534, 752),      dict(thr=40, holes=((272, 459),))),
    "bow":         ("stickers", 5, (550, 495, 1040, 754),    dict(thr=12, holes=((625, 560),))),
    "vinyl":       ("stickers", 5, (76, 801, 547, 1272),     dict(thr=12, holes=((311, 1038),))),
    "hibiscus":    ("stickers", 5, (582, 767, 1034, 1221),   dict(thr=12)),
    "teddy":       ("stickers", 5, (73, 1328, 483, 1815),    dict(thr=12)),
    "books":       ("stickers", 5, (519, 1371, 1039, 1802),  dict(thr=12)),
    "latte":       ("stickers", 4, (712, 10, 1080, 362),     dict(thr=7, halo=5, band=3, holes=((1028, 248),))),
    "iced-coffee": ("stickers", 4, (434, 402, 740, 938),     dict(thr=6, halo=4, outline=CUP_LID)),
    "cookies":     ("stickers", 4, (760, 1162, 1030, 1524),  dict(thr=9, halo=6, band=3)),
    "basket":      ("stickers", 4, (570, 1505, 1021, 1920),  dict(thr=9, halo=6, band=3, holes=((754, 1611),))),
}


def find_photo(n):
    for ext in (".png", ".webp", ".jpg", ".jpeg", ".PNG", ".JPG", ".JPEG"):
        p = RAW / f"photo-{n}{ext}"
        if p.exists():
            return p
    return None


def repair_star(img):
    """Replace the captioned tip (y < 112) with the star's own right arm, rotated into place."""
    import numpy as np
    from PIL import Image
    # (x, y): the same three landmarks on the top arm (dst) and on the right arm (src)
    dst = np.array([[286, 24, 1], [237, 157, 1], [331, 157, 1]], float)
    src = np.array([[489, 165], [331, 157], [375, 250]], float)
    m = np.linalg.solve(dst, src).T.ravel()
    arm = img.transform(img.size, Image.AFFINE, tuple(m), Image.BICUBIC)
    a, b = np.asarray(img, float), np.asarray(arm, float)
    out = a.copy()
    w = np.zeros(a.shape[:2])
    w[:104, 190:385] = 1
    w[104:116, 190:385] = np.linspace(1, 0, 12)[:, None]
    out = a * (1 - w[..., None]) + b * w[..., None]
    return Image.fromarray(out.round().clip(0, 255).astype("uint8"))


def cut(img, box, thr=10, halo=0, holes=(), band=2.3, outline=None, drop=(), repair=None):
    import numpy as np
    from scipy import ndimage as nd
    x0, y0, x1, y1 = box
    src = np.asarray(img.crop(box))
    a = src.astype(int)
    whole = np.asarray(img).astype(int)
    bg = np.median(np.concatenate([whole[-6:].reshape(-1, 3), whole[:, :4].reshape(-1, 3)]), axis=0)
    near = np.abs(a - bg).max(2) <= thr

    # flood fill from the border of the crop (plus explicit hole seeds)
    lab, _ = nd.label(near)
    ids = set(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    ids |= {lab[hy - y0, hx - x0] for hx, hy in holes}
    ids.discard(0)
    ext = np.isin(lab, list(ids))

    for dx0, dy0, dx1, dy1 in drop:
        ext[dy0 - y0:dy1 - y0, dx0 - x0:dx1 - x0] = True

    # peel the bright neutral sticker outline, only outward-connected and only `halo` px deep
    for _ in range(halo):
        bright = (a.min(2) >= bg.min() - 2) & (a.max(2) - a.min(2) < 14)
        ext |= nd.binary_dilation(ext) & bright

    if band > 3:  # fur: background glimpsed between outer hairs is background too
        glimpse = (a.min(2) > 196) & (a.max(2) - a.min(2) < 26)
        ext |= glimpse & nd.binary_dilation(ext, iterations=9)

    # keep the main subject only: neighbours and JPEG crumbs go
    solid = nd.binary_opening(~ext, iterations=1)
    lab, n = nd.label(solid)
    size = nd.sum(solid, lab, range(1, n + 1))
    main = lab == (1 + int(np.argmax(size)))
    subject = nd.binary_dilation(main, iterations=2) & ~ext

    if outline:
        from PIL import Image, ImageDraw
        big = Image.new("L", (src.shape[1] * 4, src.shape[0] * 4))
        ImageDraw.Draw(big).polygon([((x - x0) * 4, (y - y0) * 4) for x, y in outline], fill=255)
        cover = np.asarray(big.resize((src.shape[1], src.shape[0]), Image.BOX)) / 255
        limit = max(y for _, y in outline) - y0
        subject[:limit] = cover[:limit] > 0

    # Boundary band: unmix the background out of the anti-aliased pixels
    depth = nd.distance_transform_edt(np.pad(subject, 1))[1:-1, 1:-1]
    core = depth > band
    edge = subject & ~core
    idx = nd.distance_transform_edt(~core, return_distances=False, return_indices=True)
    fg = a[idx[0], idx[1]].astype(float)
    if band > 3:  # fur: one stray light hair must not define the edge colour
        w = nd.gaussian_filter(core.astype(float), 3) + 1e-6
        fg = np.stack([nd.gaussian_filter(a[..., c] * core, 3) / w for c in range(3)], -1)
    if halo:
        bg = np.array([250., 250., 250.])  # what is left at the rim is the white sticker outline
    num = ((a - bg) * (fg - bg)).sum(2)
    den = ((fg - bg) ** 2).sum(2)
    alpha = np.where(den > 900, num / np.maximum(den, 1), 1.0).clip(0, 1)
    alpha = np.where(depth <= 1.05, np.minimum(alpha, .62), alpha)
    alpha = np.where(alpha > .93, 1, alpha)
    if outline:
        core[:limit] = cover[:limit] == 1
        edge = subject & ~core
        alpha[:limit] = cover[:limit]
        fg[:limit] = a[:limit]
    rgba = np.zeros((*subject.shape, 4), np.uint8)
    rgba[core, :3] = src[core]
    rgba[core, 3] = 255
    mix = np.where((alpha < 1)[..., None], fg, a)
    rgba[edge, :3] = mix[edge].round().astype(np.uint8)
    rgba[edge, 3] = (alpha[edge] * 255).round().astype(np.uint8)
    rgba[rgba[..., 3] < 6] = 0

    ys, xs = np.nonzero(rgba[..., 3])
    s = np.s_[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    # proof: the opaque interior is the untouched photo
    assert (rgba[s][core[s]][:, :3] == src[s][core[s]]).all()
    return rgba[s]


def save_smallest(rgba, stem):
    """Encode lossless WebP and PNG, decode both, assert equality, keep the smaller file."""
    import numpy as np
    from PIL import Image
    im = Image.fromarray(rgba, "RGBA")
    best = None
    for ext, opt in ((".webp", dict(lossless=True, quality=100, method=6, exact=True)),
                     (".png", dict(optimize=True, compress_level=9))):
        buf = io.BytesIO()
        im.save(buf, "WEBP" if ext == ".webp" else "PNG", **opt)
        back = np.asarray(Image.open(io.BytesIO(buf.getvalue())).convert("RGBA"))
        if not np.array_equal(back, rgba):
            continue
        if best is None or buf.tell() < len(best[1]):
            best = (ext, buf.getvalue())
    assert best, f"no lossless encoding survived for {stem}"
    for ext in IMAGE_EXT:
        stem.with_suffix(ext).unlink(missing_ok=True)
    path = stem.with_suffix(best[0])
    path.write_bytes(best[1])
    return path


def write_manifest():
    found = {}
    for folder in ("characters", "stickers"):
        for p in sorted((ROOT / "assets" / folder).glob("*")):
            if p.suffix in IMAGE_EXT:
                found[p.stem] = "./" + p.relative_to(ROOT).as_posix()
    if QR_FILE.exists():
        found["blend-qr"] = "./" + QR_FILE.relative_to(ROOT).as_posix()
    MANIFEST.write_text(
        "/* AUTO-GENERATED by tools/extract_assets.py. Lists only files that exist, so nothing can 404. */\n"
        "window.POCKET_ASSETS = " + json.dumps(found, indent=2) + ";\n", encoding="utf-8")
    print(f"manifest: {len(found)} entries")


def write_qr():
    import segno
    text = (ROOT / "js" / "config.js").read_text(encoding="utf-8")
    url = re.search(r'SPOTIFY_BLEND_URL:\s*"([^"]+)"', text).group(1)
    qr = segno.make(url, error="m", micro=False, boost_error=False)
    qr.save(str(QR_FILE), kind="svg", scale=8, border=4, dark="#241B17", light="#FAF6F0",
            title="Spotify Blend QR")
    print(f"QR version {qr.version}, ECC {qr.error}: {url}")


def extract(key):
    from PIL import Image
    folder, n, box, opt = ASSETS[key]
    photo = find_photo(n)
    if not photo:
        print(f"skip {key}: assets/raw/photo-{n} not found (existing cut-out kept)")
        return None
    img = Image.open(photo).convert("RGB")
    if opt.get("repair") == "star":
        img = repair_star(img)
    rgba = cut(img, box, **opt)
    out = ROOT / "assets" / folder
    out.mkdir(parents=True, exist_ok=True)
    path = save_smallest(rgba, out / key)
    return path.relative_to(ROOT).as_posix(), rgba.shape[1], rgba.shape[0], path.stat().st_size


def main():
    if "--qr" in sys.argv:
        write_qr()
        return write_manifest()
    if "--manifest" in sys.argv:
        return write_manifest()
    from concurrent.futures import ProcessPoolExecutor
    keys = [k for k in sys.argv[1:] if k in ASSETS] or list(ASSETS)
    with ProcessPoolExecutor() as pool:
        rows = [r for r in pool.map(extract, keys) if r]
    if rows:
        print(f"{'file':<40}{'W x H':>12}{'KB':>9}")
        for f, w, h, b in rows:
            print(f"{f:<40}{f'{w}x{h}':>12}{b / 1024:>9.1f}")
        print(f"{len(rows)} assets, {sum(r[3] for r in rows) / 1048576:.2f} MB, all lossless and decode-verified")
    write_manifest()


if __name__ == "__main__":
    main()
