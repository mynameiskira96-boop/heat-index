# Heat Index voice files: cut the owner's sound pack into short graded clips, one MP3 per woman (hi/voice/).
# Run: python3 -I tools/voice_cut.py   (SRC = the unpacked pack, OUT = a fresh folder; then copy vo-*.mp3 and voices.json to hi/voice/).
# Screen (r2.3.14): the five highest-pitched takes (median voiced pitch above ~470 Hz: the 'Cute'/'Kawaii' medium-rough, muffled, plain and giggling moans) are left out so nothing reads as young; the owner listens to the rest.
# Cut the pack into short clips and build one sprite per voice (a woman's own set, plus a shared kiss set).
import os, json, subprocess, numpy as np, warnings
from scipy.io import wavfile
warnings.filterwarnings('ignore')
SRC = '/home/claude/audio-in/Audio'; OUT = '/home/claude/voice-out'; os.makedirs(OUT, exist_ok=True)
SR = 32000
def load(fn):
    sr, x = wavfile.read(os.path.join(SRC, fn)); x = x.astype(np.float32)
    if x.ndim > 1: x = x.mean(1)
    x /= (np.abs(x).max() or 1)
    idx = np.arange(0, len(x), sr / SR); return np.interp(idx, np.arange(len(x)), x).astype(np.float32)
def segments(x, rel=0.10, gap=0.28, lo=0.7, hi=4.5):
    h = int(SR * 0.02); env = np.array([np.sqrt((x[i:i+h]**2).mean()) for i in range(0, len(x) - h, h)])
    on = env > max(np.percentile(env, 10) * 2.5, np.percentile(env, 95) * rel); segs = []; i = 0
    while i < len(on):
        if not on[i]: i += 1; continue
        j = i; last = i
        while j < len(on) and (on[j] or (j - last) * 0.02 < gap):
            if on[j]: last = j
            j += 1
        segs.append((i, last + 1)); i = j
    out = []
    for a, b in segs:
        a = max(0, a - 3); b = min(len(env), b + 4)
        while (b - a) * 0.02 > hi:   # split long runs at the quietest point after 2 s
            k = a + int(2.0 / 0.02); m = k + int(np.argmin(env[k:min(b, a + int(hi / 0.02))])); out.append((a, m)); a = m
        if (b - a) * 0.02 >= lo: out.append((a, b))
    if len(out) < 4:   # a continuous take (no pauses): cut ~2.2 s pieces at the quietest moments
        out = []; a = 0; L = len(env); W = int(2.2 / 0.02)
        while a + W // 2 < L:
            b = min(L, a + W); lo2 = a + int(1.5 / 0.02)
            if b < L and lo2 < b: b = lo2 + int(np.argmin(env[lo2:min(L, a + int(3.0 / 0.02))]))
            if env[a:b].mean() > np.percentile(env, 20): out.append((a, b))
            a = b
    return [(a * h, b * h, float(env[a:b].mean())) for a, b in out]
def fade(c):
    n = min(int(SR * 0.04), len(c) // 4); w = np.linspace(0, 1, n); c = c.copy(); c[:n] *= w; c[-n:] *= w[::-1]; return c
FILES = {
 'breathT': 'Tomboy Raspy Horny Breathing Sound Effect (30 Second Sample).wav', 'breathS': 'Soft Cute Voice Horny Breathing Sound Effect (30 Second Sample).wav', 'breathL': 'Cute Lewd Breaths Sound Effect (Free Sample).wav',
 'kiss': 'Mystic Kawaii Kissing Moan Sound Effect (30 Second Sample).wav', 'laughT': 'Tomboy Raspy Voice Giggling Sound Effects (Sample Version).wav',
 'oralT': 'Tomboy Raspy Licking Moan Sound Effect (30 Second Sample).wav', 'oralS': 'Soft Cute Voice Licking Sound Effect (30 Second Sample).wav', 'oralF': 'Female Licking Sound Effect (Free Sample).wav', 'oralX': 'Sexy Female Blowjob Sound Effect (Free Sample).wav',
 'mBreathy': 'Mystic Kawaii Breathy Moan Sound Effect (30 Second Sample).wav', 'mCalm': 'Mystic Kawaii Calm Moan Sound Effect (30 Second Sample).wav', 'mClosed': 'Mystic Kawaii Closed Mouth Moan Sound Effect (30 Second Sample).wav',
 'tMoan': 'Tomboy Raspy Voice Moan Sound Effect (30 Second Sample).wav', 'tClosed': 'Tomboy Raspy Voice Closed Mouth Moan Sound Effect (30 Second Sample).wav',
 'raspy': 'Cute Raspy Female Moan Sound Effect (Free Sample).wav', 'sexy1': 'Sexy Female Moan Sound Effect (Free Sample).wav', 'sexy2': 'Sexy Female Moan Sound Effect 2 (Free Sample).wav', 'sexy3': 'Sexy Female Moan Sound Effect 3 (Free Sample).wav',
 'sexy4': 'Sexy Female Moan Sound Effect 4 (Free Sample).wav', 'sexy5': 'Sexy Female Moan Sound Effect 5 (Free Sample).wav', 'mature': 'Mommy Voice Female Moan Sound Effect (Free Sample).wav' }
# who gets what (canon voice notes): moans graded soft/mid/loud/peak inside each woman's own files; breath, oral and laugh by kind
VOICE = {
 'airi':   {'moan': ['mBreathy'], 'after': ['mBreathy'], 'breath': ['breathS'], 'oral': ['oralS']},
 'mio':    {'moan': ['raspy', 'sexy1'], 'after': ['raspy'], 'breath': ['breathL'], 'oral': ['oralX']},
 'saki':   {'moan': ['tMoan', 'tClosed'], 'after': ['tClosed'], 'breath': ['breathT'], 'oral': ['oralT'], 'laugh': ['laughT']},
 'akari':  {'moan': ['mClosed', 'mCalm'], 'after': ['mCalm'], 'breath': ['breathL'], 'oral': ['oralF']},
 'haruka': {'moan': ['sexy2', 'sexy4', 'sexy5'], 'after': ['sexy5'], 'breath': ['breathL'], 'oral': ['oralX']},
 'kaede':  {'moan': ['mature', 'sexy3'], 'after': ['mature'], 'breath': ['breathL'], 'oral': ['oralF']},
 }
for v in VOICE.values(): v['kiss'] = ['kiss']   # the one kissing take, in every woman's file (saves a file slot)
GAIN = {'breath': .55, 'soft': .6, 'after': .55, 'mid': .8, 'loud': 1.0, 'peak': 1.0, 'kiss': .7, 'oral': .75, 'laugh': .7}
CAP = {'breath': 4, 'soft': 4, 'mid': 4, 'loud': 3, 'peak': 2, 'after': 3, 'kiss': 4, 'oral': 4, 'laugh': 3}
cache = {}
def segs_of(key):
    if key not in cache: x = load(FILES[key]); cache[key] = (x, segments(x, rel=0.18))
    return cache[key]
manifest = {}
for who, kinds in VOICE.items():
    clips = []   # (kind, samples)
    for kind, keys in kinds.items():
        if kind == 'moan':
            pool = [(k, a, b, e) for k in keys for (a, b, e) in segs_of(k)[1]]; pool.sort(key=lambda s: s[3])
            n = len(pool); grade = {'soft': pool[:n // 3], 'mid': pool[n // 3: 2 * n // 3], 'loud': pool[2 * n // 3:]}
            peak = sorted(grade['loud'], key=lambda s: -(s[2] - s[1]) * s[3])[:CAP['peak']]
            grade['loud'] = [s for s in grade['loud'] if s not in peak]; grade['peak'] = peak
            for g, lst in grade.items():
                step = max(1, len(lst) // CAP[g]); pick = lst[::step][:CAP[g]]
                clips += [(g, segs_of(k)[0][a:b]) for (k, a, b, e) in pick]
        else:
            pool = [(k, a, b, e) for k in keys for (a, b, e) in segs_of(k)[1]]
            if kind == 'after': pool = sorted(pool, key=lambda s: s[3])[:max(3, len(pool) // 3)]
            step = max(1, len(pool) // CAP[kind]); pick = pool[::step][:CAP[kind]]
            clips += [(kind, segs_of(k)[0][a:b]) for (k, a, b, e) in pick]
    buf = []; t = 0.0; idx = {}
    for kind, c in clips:
        c = fade(c); c = c / (np.abs(c).max() or 1) * 0.89 * GAIN[kind]
        idx.setdefault(kind, []).append([round(t, 3), round(len(c) / SR, 3)]); buf.append(c); buf.append(np.zeros(int(SR * 0.25), np.float32)); t += len(c) / SR + 0.25
    pcm = np.concatenate(buf); wav = os.path.join(OUT, who + '.wav'); wavfile.write(wav, SR, (pcm * 32767).astype(np.int16))
    m4a = os.path.join(OUT, 'vo-' + who + '.mp3'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '64k', m4a], check=True); os.remove(wav)
    manifest[who] = {'dur': round(t, 2), 'bytes': os.path.getsize(m4a), 'clips': idx}
json.dump(manifest, open(os.path.join(OUT, 'voices.json'), 'w'), indent=1)
for k, v in manifest.items(): print(k, v['dur'], 's', v['bytes'], 'B', {kk: len(vv) for kk, vv in v['clips'].items()})
