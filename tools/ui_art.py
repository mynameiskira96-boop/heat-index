#!/usr/bin/env python3
"""Heat Index UI art: turn ChatGPT image sheets and Sora clips into the page's ui-* files.

  python3 tools/ui_art.py sheet  <sheet.png> <cols> <rows> <kind> <name> [<name> ...]
      kind = ic (icons, 128 px) | fx (mood stickers, 256 px)
      Cuts a grid sheet into cells, trims empty edges, centres each on a square,
      writes hi/art/ui-<kind>-<name>.webp (WebP q90, alpha kept). Use '-' to skip a cell.
      A white or black backdrop is keyed out if the sheet has no transparency.
  python3 tools/ui_art.py image  <file> <name> [max_px]
      One still (title key art, panel texture) -> hi/art/ui-<name>.webp, q90, longest side <= max_px (default 1400).
  python3 tools/ui_art.py video  <clip.mp4> <name> [height]
      One loop filmed on black -> hi/art/ui-v-<name>.mp4: H.264, no audio, <= height px tall
      (default 720), blacks crushed to pure black so the page's screen blend shows only the light.
      Title loops are not blended; use name 'title' and the blacks are left alone.
"""
import subprocess, sys
from pathlib import Path
from PIL import Image

ART = Path(__file__).resolve().parent.parent / 'hi' / 'art'
SIZE = {'ic': 128, 'fx': 256}


def key_out(im):
    """Sheets without transparency: make the backdrop (sampled from the corners) transparent."""
    im = im.convert('RGBA')
    if im.getextrema()[3][0] < 250:
        return im
    import numpy as np
    a = np.asarray(im).astype(np.int16); h, w = a.shape[:2]
    bg = np.array([a[2, 2, :3], a[2, w - 3, :3], a[h - 3, 2, :3], a[h - 3, w - 3, :3]]).mean(0)
    d = np.abs(a[..., :3] - bg).max(-1)
    a[..., 3] = np.where(d < 18, 0, np.where(d < 40, np.minimum(255, (d - 18) * 12), a[..., 3]))
    return Image.fromarray(a.astype(np.uint8), 'RGBA')


def drop_slivers(cell):
    """Remove small fragments touching the cell edge (bits of the neighbouring object)."""
    import numpy as np
    from scipy import ndimage
    a = np.asarray(cell).copy(); lab, n = ndimage.label(a[..., 3] > 12)
    if n < 2:
        return cell
    sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1)); big = sizes.max()
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    for i in edge:
        if sizes[i - 1] < 0.08 * big:
            a[lab == i, 3] = 0
    return Image.fromarray(a, 'RGBA')


def sheet(path, cols, rows, kind, names):
    im = key_out(Image.open(path)); W, H = im.size; cw, ch = W / cols, H / rows; out = SIZE[kind]
    for k, name in enumerate(names):
        if name == '-':
            continue
        c, r = k % cols, k // cols
        cell = im.crop((round(c * cw), round(r * ch), round((c + 1) * cw), round((r + 1) * ch)))
        cell = drop_slivers(cell)
        box = cell.getbbox()
        if not box:
            print('empty cell', k, name); continue
        cell = cell.crop(box); side = max(cell.size); pad = round(side * 0.06)
        sq = Image.new('RGBA', (side + 2 * pad, side + 2 * pad), (0, 0, 0, 0))
        sq.paste(cell, (pad + (side - cell.size[0]) // 2, pad + (side - cell.size[1]) // 2))
        sq = sq.resize((out, out), Image.LANCZOS)
        dst = ART / f'ui-{kind}-{name}.webp'; sq.save(dst, quality=90, method=6)
        print(dst.name, dst.stat().st_size, 'bytes')


def image(path, name, mx=1400):
    im = Image.open(path); im.thumbnail((mx, mx), Image.LANCZOS)
    dst = ART / f'ui-{name}.webp'; im.save(dst, quality=90, method=6); print(dst.name, im.size, dst.stat().st_size, 'bytes')


def video(path, name, height=720):
    vf = [f"scale=-2:'min({height},ih)'", 'format=yuv420p']
    if name != 'title':
        vf.insert(1, "curves=all='0/0 0.07/0 1/1'")
    dst = ART / f'ui-v-{name}.mp4'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(path), '-an', '-vf', ','.join(vf), '-c:v', 'libx264',
                    '-preset', 'veryfast', '-crf', '28', '-movflags', '+faststart', str(dst)], check=True)
    print(dst.name, dst.stat().st_size, 'bytes')


if __name__ == '__main__':
    a = sys.argv[1:]
    if not a:
        sys.exit(__doc__)
    if a[0] == 'sheet':
        sheet(a[1], int(a[2]), int(a[3]), a[4], a[5:])
    elif a[0] == 'image':
        image(a[1], a[2], int(a[3]) if len(a) > 3 else 1400)
    elif a[0] == 'video':
        video(a[1], a[2], int(a[3]) if len(a) > 3 else 720)
    else:
        sys.exit(__doc__)
