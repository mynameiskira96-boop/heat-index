"""Character art -> packed sheets + preview tiers + art/pics.json (r2.2.6).

python3 -I art_pack.py <cells_dir> <originals_dir> <out_dir>

cells_dir     lossless RGBA cut-outs from the LOCKED pipeline (the old art_build.py geometry): <id>-o<n>-p<k>.png
originals_dir the owner's PNGs: <Name>/<NAME>-E<nn>.PNG (main), Sides/<Name>-E01.PNG, Crowd/CROWD-<X>-FACE.PNG
out_dir       becomes work/art (character part): sheets, pv/ and md/ tiers, pics.json

Every picture is saved ONCE at WebP 90 from its lossless source (same as the old single files).
Cells are multiples of 16 px and gutters are 16 px, so WebP's 16x16 blocks never straddle two pictures.
Tiers: pv = tiny preview (shows within a second on a slow line), md = half size (romance poses and faces).
Face icons: a 384 px square centred on the face found by face_find.py (tools/face-boxes.json), at one zoom per person
(2.05 x their median face width), so an expression change never jumps or rescales the frame.
"""
import sys, os, re, glob, json, hashlib, statistics
from PIL import Image

CELLS, ORIG, OUT = sys.argv[1:4]
os.makedirs(OUT + '/pv', exist_ok=True); os.makedirs(OUT + '/md', exist_ok=True)
G = 16
ROMANCE = ('airi', 'mio', 'saki', 'akari', 'haruka', 'kaede')
GROUPS = {'a': [1, 2, 3, 6], 'b': [4, 5, 7, 8], 'c': [9, 10, 12, 14], 'd': [11, 13]}  # everyday, feelings, moves, charged (downloads only when a scene allows it)
CPAIRS = [(1, 2), (3, 5), (4, 6), (7, 8), (10, 12), (14, 16), (9, 15), (11, 13)]       # charged close-ups pair only with each other
FGROUPS = {'fa': [1, 2, 4, 6], 'fb': [3, 5, 10, 12], 'fc': [7, 8, 14, 16], 'fd': [9, 11, 13, 15]}  # everyday, lively, sad, charged (as the close-up pairs)
FACE, FZOOM, FUP = 384, 2.05, 0.06
BOX = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'face-boxes.json')))
SIDE_FACES = 'mummy papa dadi diya amit anand genda hamada hiro ihara koji meena minh miyu natsu okabe ono priya raghav ren rika sumire tanabe tora ume'.split()   # family first: they share an atlas
SIDE_CLOSE = 'amit anand dadi diya genda hamada hiro ihara koji meena minh miyu mummy natsu okabe ono papa priya raghav ren rika sumire tanabe tora ume'.split()
CROWD = 'clerk offm offw oldm oldw staff stum stuw'.split()
MAIN_CLOSE = ('airi', 'mio', 'yash', 'saki', 'akari', 'haruka', 'kaede')   # r2.3.8: the others as their originals arrive
Q = dict(quality=90, method=6)
pics = {'v': 1, 'sheets': {}}

def save(im, name, tiers):
    im.save(f'{OUT}/{name}', 'WEBP', **Q)
    for t, k, q, aq in tiers:   # (tier, scale, quality, alpha quality)
        s = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
        kw = dict(quality=q, method=6)
        if s.mode == 'RGBA': kw['alpha_quality'] = aq
        s.save(f'{OUT}/{t}/{name}', 'WEBP', **kw)

def grid(ims, cols, cw, ch, gut=G, mode='RGBA'):
    rows = (len(ims) + cols - 1) // cols
    sh = Image.new(mode, (cols * cw + (cols - 1) * gut, rows * ch + (rows - 1) * gut), (0, 0, 0, 0) if mode == 'RGBA' else (0, 0, 0))
    for i, im in enumerate(ims): sh.paste(im, ((i % cols) * (cw + gut), (i // cols) * (ch + gut)))
    return sh

def sheet(name, ims, names, cols, cw, ch, tiers, gut=G, mode='RGBA'):
    sh = grid(ims, cols, cw, ch, gut, mode); save(sh, name, tiers)
    pics['sheets'][name] = {'w': sh.width, 'h': sh.height, 'cw': cw, 'ch': ch, 'cols': cols, 'gut': gut, 't': [t[0] for t in tiers], 'n': names}

def icon(im, key):
    who = key.rsplit('-', 1)[0]; W, H = im.size
    ws = [b[4] / b[0] for k, b in BOX.items() if k.rsplit('-', 1)[0] == who and len(b) == 6]   # face widths as a share of the picture width
    s = min(W, H, int(W * (statistics.median(ws) * FZOOM if ws else 0.645)))
    b = BOX.get(key, [])
    if len(b) == 6: k = W / b[0]; cx, cy = (b[2] + b[4] / 2) * k, (b[3] + b[5] / 2) * k - FUP * s
    else: cx, cy = W / 2, H * 0.39   # no face found: the old fixed crop
    x0 = int(min(max(cx - s / 2, 0), W - s)); y0 = int(min(max(cy - s / 2, 0), H - s))
    return im.crop((x0, y0, x0 + s, y0 + s)).resize((FACE, FACE), Image.LANCZOS)

def chunks(L, n):   # a lone leftover joins the previous atlas (2 x 3) rather than taking a file of its own
    c = [L[i:i + n] for i in range(0, len(L), n)]
    return c[:-2] + [c[-2] + c[-1]] if len(c) > 1 and len(c[-1]) == 1 else c

def orig(pattern):
    g = [f for f in glob.glob(ORIG + '/**/*', recursive=True) if re.fullmatch(pattern, os.path.basename(f), re.I)]
    return Image.open(sorted(g)[0]).convert('RGB') if g else None

POSE_T = [('pv', 160 / 832, 50, 60), ('md', 0.5, 75, 80)]
SIDE_T = [('pv', 160 / 832, 50, 60)]
FACE_T = [('pv', 0.25, 50, 60), ('md', 0.5, 75, 80)]
# poses
ids = sorted({re.match(r'(.+)-o\d-p\d+\.png$', os.path.basename(f)).group(1) for f in glob.glob(CELLS + '/*-o?-p*.png') if 'native' not in f})
for id_ in ids:
    if id_ == 'yash': continue   # Yash is never on stage: his poses would only use space
    main = id_ in ROMANCE
    for o in '12345':
        for g, ps in (GROUPS if main else {'a': [1, 2, 3, 4]}).items():
            have = [p for p in ps if os.path.exists(f'{CELLS}/{id_}-o{o}-p{p}.png')]
            if not have: continue
            ims = [Image.open(f'{CELLS}/{id_}-o{o}-p{p}.png') for p in have]; cw, ch = ims[0].size
            sheet(f'{id_}-o{o}-{g}.webp', ims, [f'{id_}-o{o}-p{p}' for p in have], 2, cw, ch, POSE_T if main else SIDE_T)
# main close-ups (pairs) and face atlases
for who in MAIN_CLOSE:
    E = {n: orig(rf'{who}-E{n:02d}\.png') for n in range(1, 17)}; E = {n: im for n, im in E.items() if im}
    if not E: continue
    for a, b in CPAIRS:
        if a not in E or b not in E: continue
        cw, ch = E[a].size; ib = E[b] if E[b].size == (cw, ch) else E[b].resize((cw, ch), Image.LANCZOS)
        sheet(f'{who}-e{a}-{b}.webp', [E[a], ib], [f'{who}-e{a}', f'{who}-e{b}'], 2, cw, ch, [('pv', 0.25, 50, 60)], mode='RGB')
    for g, ns in FGROUPS.items():
        ns = [n for n in ns if n in E]
        if ns: sheet(f'{who}-{g}.webp', [icon(E[n], f'{who}-{n}') for n in ns], [f'{who}-f{n}' for n in ns], 2, FACE, FACE, FACE_T, mode='RGB')
# side cast and crowd faces (atlases of four) and close-ups (one file each, no tiers: shown on a tap)
side = [f for f in [(f'{id_}-f1', orig(rf'{id_}-E01\.png'), f'{id_}-1') for id_ in SIDE_FACES] if f[1]]
crowd = [f for f in [(f'x{c}-f1', orig(rf'CROWD-{c}-FACE\.png'), f'x{c}-1') for c in CROWD] if f[1]]
for tag, L in (('side', side), ('crowd', crowd)):
    for i, grp in enumerate(chunks(L, 4)):
        sheet(f'{tag}-f{i + 1}.webp', [icon(im, k) for _, im, k in grp], [n for n, _, _ in grp], 2, FACE, FACE, FACE_T, mode='RGB')
for id_ in SIDE_CLOSE:
    im = orig(rf'{id_}-E01\.png')
    if im: sheet(f'{id_}-e1.webp', [im], [f'{id_}-e1'], 1, im.width, im.height, [], mode='RGB')
# content hashes (the loader's phone copies are keyed by them, so a changed picture is never served stale)
for name, s in pics['sheets'].items():
    s['h8'] = hashlib.sha256(open(f'{OUT}/{name}', 'rb').read()).hexdigest()[:8]
json.dump(pics, open(f'{OUT}/pics.json', 'w'), separators=(',', ':'))
print('sheets', len(pics['sheets']), 'pictures', sum(len(s['n']) for s in pics['sheets'].values()), 'files', len(glob.glob(OUT + '/*.webp')) + len(glob.glob(OUT + '/pv/*')) + len(glob.glob(OUT + '/md/*')))
