"""Cut originals into lossless RGBA cells with the LOCKED pipeline geometry (the geometry of the old tools/art_build.py sprite(), removed in r2.12.1; in git history).
python3 -I tools/art_cells.py <out_dir> <job> ...   job = main:<ID>:<SRCDIR>:<outfits>  side:<id>:<SRCDIR>:<Prefix>  crowd:<id>:<SRCDIR>:<NAME>"""
import sys, os, re, glob, time, numpy as np
from PIL import Image
from rembg import remove, new_session
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
CW, CH, TOP, BODY = 832, 1248, 0.03, 0.94
sess = new_session('isnet-general-use')
def panels(sheet):
    a = np.asarray(sheet).astype(int); w = a.min(axis=2) > 235; col = w.mean(0)
    idx = [i for i in np.where(col > 0.9)[0] if .3 * a.shape[1] < i < .7 * a.shape[1]]
    if not idx: m = sheet.width // 2; return sheet.crop((0, 0, m, sheet.height)), sheet.crop((m, 0, sheet.width, sheet.height))
    return sheet.crop((0, 0, idx[0], sheet.height)), sheet.crop((idx[-1] + 1, 0, sheet.width, sheet.height))
def cut(im):
    rgba = remove(im, session=sess); a = np.asarray(rgba)[:, :, 3] > 128
    ys, xs = np.where(a); top, bot = ys.min(), ys.max(); H = bot - top
    band = a[top + int(.2 * H): top + int(.5 * H)]; cx = np.where(band)[1].mean(); return rgba, top, H, cx
def place(rgba, top, H, cx, cw, ch):
    s = ch * BODY / H; big = rgba.resize((round(rgba.width * s), round(rgba.height * s)), Image.LANCZOS)
    c = Image.new('RGBA', (cw, ch), (0, 0, 0, 0)); c.paste(big, (round(cw / 2 - cx * s), round(TOP * ch - top * s)), big); return c, s
def do(sheet, id_, o, p0, native=False):
    L, R = panels(Image.open(sheet).convert('RGB'))
    for k, pan in enumerate((L, R)):
        fn = f'{OUT}/{id_}-o{o}-p{p0 + k}.png'
        if os.path.exists(fn): continue
        rgba, top, H, cx = cut(pan); c, s = place(rgba, top, H, cx, CW, CH); c.save(fn)
        if native: n, s2 = place(rgba, top, H, cx, 704, 1056); n.save(f'{OUT}/{id_}-o{o}-p{p0 + k}-native.png')
        with open(f'{OUT}/scale.txt', 'a') as fh: fh.write(f'{id_}-o{o}-p{p0+k} figure {H}px scale {s:.3f}\n')
for job in sys.argv[2:]:
    kind, id_, src, arg = job.split(':'); t = time.time()
    files = {os.path.basename(x).upper(): x for x in glob.glob(src + '/*') if x.upper().endswith('.PNG')}
    if kind == 'main':
        for o in arg:
            for s in range(1, 8):
                f = files.get(f'{id_.upper()}-O{o}-S{s}.PNG')
                if f: do(f, id_, o, 2 * s - 1, native=(id_ == 'airi' and o == '1'))
    elif kind == 'side':
        for s in (1, 2):
            f = files.get(f'{arg.upper()}-S0{s}.PNG')
            if f: do(f, id_, 1, 2 * s - 1)
    elif kind == 'crowd':
        f = files.get(f'CROWD-{arg}-S1.PNG')
        if f: do(f, id_, 1, 1)
    print(job, round(time.time() - t), 's', flush=True)
print('ALL DONE', flush=True)
