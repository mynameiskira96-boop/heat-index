"""Character sheets -> game art. LOCKED pipeline (ASSET-GUIDE): native source, no upscaling/sharpening/grain, WebP 90.
python3 art_build.py main <ID> <src_dir> <out_dir>   NAME-O<n>-S<k>.PNG (k=1..7; S0 is a reference sheet, skipped), NAME-E<nn>.PNG
python3 art_build.py side <ID> <src_dir> <out_dir>   Name-S0<k>.PNG (k=1,2 -> poses 2k-1, 2k of outfit 1), Name-E01.PNG"""
import sys, os, glob, re, time, numpy as np
from PIL import Image
KIND, ID, SRC, OUT = sys.argv[1:5]
CW, CH, TOP, BODY = 832, 1248, 0.03, 0.94
os.makedirs(OUT, exist_ok=True)
_sess = None
TIGHT = {'mio': (0.86, 0.37), 'yash': (0.86, 0.37), 'anand': (0.86, 0.37), 'amit': (0.86, 0.37), 'meena': (0.86, 0.37)}  # face-icon crop (share of width, centre height) for close-ups framed tighter than Airi's
def sess():
    global _sess
    if _sess is None:
        from rembg import new_session; _sess = new_session('isnet-general-use')
    return _sess
def panels(sheet):
    a = np.asarray(sheet).astype(int); w = a.min(axis=2) > 235; col = w.mean(0)
    idx = [i for i in np.where(col > 0.9)[0] if .3 * a.shape[1] < i < .7 * a.shape[1]]
    if not idx: m = sheet.width // 2; return sheet.crop((0, 0, m, sheet.height)), sheet.crop((m, 0, sheet.width, sheet.height))
    return sheet.crop((0, 0, idx[0], sheet.height)), sheet.crop((idx[-1] + 1, 0, sheet.width, sheet.height))
def sprite(im):
    from rembg import remove
    rgba = remove(im, session=sess()); a = np.asarray(rgba)[:, :, 3] > 128
    ys, xs = np.where(a); top, bot = ys.min(), ys.max(); H = bot - top
    band = a[top + int(.2 * H): top + int(.5 * H)]; cx = np.where(band)[1].mean()
    s = CH * BODY / H; big = rgba.resize((round(rgba.width * s), round(rgba.height * s)), Image.LANCZOS)
    c = Image.new('RGBA', (CW, CH), (0, 0, 0, 0)); c.paste(big, (round(CW / 2 - cx * s), round(TOP * CH - top * s)), big); return c
def save_pose(panel, o, p):
    fn = f'{OUT}/{ID}-o{o}-p{p}.webp'
    if not os.path.exists(fn): sprite(panel).save(fn, 'WEBP', quality=90, method=6)
def face(src, n):  # close-up at native size + the small face icon (the one allowed resize)
    im = Image.open(src).convert('RGB'); e, f = f'{OUT}/{ID}-e{n}.webp', f'{OUT}/{ID}-f{n}.webp'
    if not os.path.exists(e): im.save(e, 'WEBP', quality=90, method=6)
    if not os.path.exists(f):
        W, H = im.size; k, yc = TIGHT.get(ID, (0.645, 0.39)); side = int(W * k); cx, cy = W // 2, int(H * yc); y0 = max(0, cy - side // 2)
        im.crop((cx - side // 2, y0, cx + side // 2, y0 + side)).resize((204, 204), Image.LANCZOS).save(f, 'WEBP', quality=90, method=6)
files = {os.path.basename(x).upper(): x for x in glob.glob(SRC + '/*') if x.upper().endswith('.PNG')}
for name, path in sorted(files.items()):
    t = time.time()
    if KIND == 'main':
        m = re.match(r'^[A-Z]+-O(\d)-S([1-7])\.PNG$', name); e = re.match(r'^[A-Z]+-E(\d+)\.PNG$', name)
        if m:
            L, R = panels(Image.open(path).convert('RGB')); s = int(m.group(2)); save_pose(L, m.group(1), 2 * s - 1); save_pose(R, m.group(1), 2 * s)
        elif e: face(path, int(e.group(1)))
        else: continue
    else:
        m = re.match(r'^[A-Z]+-S0(\d)\.PNG$', name); e = re.match(r'^[A-Z]+-E01\.PNG$', name)
        if m:
            L, R = panels(Image.open(path).convert('RGB')); s = int(m.group(1)); save_pose(L, 1, 2 * s - 1); save_pose(R, 1, 2 * s)
        elif e: face(path, 1)
        else: continue
    print(ID, name, round(time.time() - t, 1), 's', flush=True)
print('done', ID, flush=True)
