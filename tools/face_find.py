"""Find the face in every close-up original -> tools/face-boxes.json (r2.2.6). Run once when close-ups change.

python3 -I face_find.py <originals_dir> [out.json]     (needs opencv-python-headless<5: its Haar cascades)

Key: <id>-<n> from <Name>-E<nn>.PNG, x<crowd>-1 from CROWD-<X>-FACE.PNG. Value: [W, H, x, y, w, h] or [W, H] when no face
was found (art_pack.py then falls back to a fixed crop). Look at the face sheets after any change.Review the crops by eye after any change: art_pack.py --faces-sheet.
"""
import cv2, glob, re, os, json, sys
ORIG = sys.argv[1]; OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(os.path.abspath(__file__)), 'face-boxes.json')
casc = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
alt = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_alt2.xml')
res = {}
for f in sorted(glob.glob(ORIG + '/**/*', recursive=True)):
    b = os.path.basename(f); m = re.fullmatch(r'([A-Za-z]+)-E(\d+)\.png', b, re.I) or re.fullmatch(r'CROWD-([A-Z]+)-FACE\.png', b, re.I)
    if not m: continue
    crowd = b.upper().startswith('CROWD'); key = ('x' + m.group(1).lower() + '-1') if crowd else f'{m.group(1).lower()}-{int(m.group(2))}'
    g = cv2.cvtColor(cv2.imread(f), cv2.COLOR_BGR2GRAY); H, W = g.shape; mn = (W // 6, W // 6)
    fs = list(casc.detectMultiScale(g, 1.1, 6, minSize=mn)) or list(alt.detectMultiScale(g, 1.1, 4, minSize=mn))
    res[key] = [W, H] + (max(fs, key=lambda r: r[2] * r[3]).tolist() if fs else [])
json.dump(res, open(OUT, 'w'), separators=(',', ':'), sort_keys=True)
miss = [k for k, v in res.items() if len(v) < 6]; print(len(res), 'close-ups,', len(miss), 'without a face:', miss)
