/* HEAT INDEX ART (r1.2): stylised SVG portraits and place scenes, drawn in code (no image files). Specs live in GAME.ui.portrait. */
const ART = (() => {
const G = GAME;
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; const f = (c) => Math.max(0, Math.min(255, Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k))); return '#' + [f(r), f(g), f(b)].map((x) => x.toString(16).padStart(2, '0')).join(''); };
let uid = 0;

/* ---------- portraits ---------- */
const HAIR = {
  'long-bangs': { back: 'M50,92 C46,52 72,34 100,34 C128,34 154,52 150,92 C156,130 158,176 152,214 L48,214 C42,176 44,130 50,92Z', front: 'M58,100 C56,60 78,40 100,40 C124,40 146,58 142,100 C138,86 132,76 124,70 C122,80 116,84 110,86 C110,78 106,72 101,70 C98,80 90,86 82,88 C82,80 78,76 74,76 C68,82 62,90 58,100Z' },
  'high-knot': { back: 'M58,96 C56,62 76,42 100,42 C124,42 144,62 142,96 L142,110 C136,92 132,82 128,78 L72,78 C68,82 64,92 58,110Z', front: 'M58,100 C58,62 78,42 100,42 C122,42 142,62 142,100 C136,76 120,64 100,64 C82,64 66,76 58,100Z', extra: '<ellipse cx="100" cy="30" rx="19" ry="15"/><path d="M84,34 C80,24 88,14 98,16" fill="none" stroke-width="3" stroke="currentColor"/><path d="M60,104 C56,120 58,134 62,146" fill="none" stroke-width="3.5" stroke="currentColor" stroke-linecap="round"/><path d="M140,104 C144,118 142,128 138,138" fill="none" stroke-width="3" stroke="currentColor" stroke-linecap="round"/>' },
  'half-up': { back: 'M48,94 C44,54 72,32 100,32 C128,32 156,54 152,94 C162,132 166,180 160,216 L40,216 C34,180 38,132 48,94Z', front: 'M58,104 C56,60 78,40 100,40 C124,40 146,60 142,104 C140,80 128,62 104,58 C110,66 112,72 112,78 C98,66 80,68 70,80 C64,86 60,94 58,104Z', extra: '<path d="M100,40 L104,30" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>' },
  'low-bun': { back: 'M58,98 C56,60 78,40 100,40 C122,40 144,60 142,98 L142,112 C138,96 132,84 126,80 L74,80 C68,84 62,96 58,112Z', front: 'M58,104 C58,62 78,42 100,42 C122,42 142,62 142,104 C138,82 124,66 101,64 L99,64 C76,66 62,82 58,104Z' },
  'chignon': { back: 'M57,98 C55,60 78,40 100,40 C122,40 145,60 143,98 L143,112 C139,96 133,84 127,80 L73,80 C67,84 61,96 57,112Z', front: 'M57,106 C57,62 78,42 100,42 C122,42 143,62 143,106 C139,80 126,66 108,64 C116,70 118,74 118,78 C104,66 74,66 57,106Z' },
  'low-twist': { back: 'M56,98 C54,58 78,38 100,38 C122,38 146,58 144,98 L146,124 C140,102 134,86 126,80 L74,80 C66,86 60,102 54,124Z', front: 'M56,106 C56,60 78,40 100,40 C122,40 144,60 144,106 C140,82 128,66 92,62 C100,68 102,72 102,76 C82,70 64,82 56,106Z' },
  'waves': { back: 'M60,98 C58,62 78,42 100,42 C122,42 142,62 140,98 L138,100 L62,100Z', front: 'M60,100 C56,72 64,48 84,42 C90,34 104,34 110,40 C122,38 136,48 140,62 C144,72 142,88 140,100 C136,88 130,80 124,78 C120,84 112,84 108,78 C104,86 94,86 90,78 C84,84 76,84 72,78 C66,82 62,90 60,100Z' }
};
const FACE = 'M62,98 C62,62 79,48 100,48 C121,48 138,62 138,98 C138,128 127,150 112,162 C106,167 94,167 88,162 C73,150 62,128 62,98Z';
function eyes(mood, irisC, lash) {
  const out = []; const lookY = mood === 'sad' ? 1.8 : 0;
  for (const [cx, dir] of [[82, -1], [118, 1]]) {
    const wide = mood === 'flustered' ? 1.15 : 1; const lidLow = mood === 'annoyed' ? 4 : 0; const W = 13.5;
    const top = 104 - 12 * wide + lidLow, bot = 104 + 7 * wide - (mood === 'smile' ? 2.6 : 0);
    out.push(`<path d="M${cx - W},104 Q${cx},${top} ${cx + W},104 Q${cx},${bot} ${cx - W},104Z" fill="#fbf7f2"/>`);
    out.push(`<clipPath id="e${uid}${cx}"><path d="M${cx - W},104 Q${cx},${top} ${cx + W},104 Q${cx},${bot} ${cx - W},104Z"/></clipPath>`);
    out.push(`<g clip-path="url(#e${uid}${cx})"><circle cx="${cx}" cy="${103.5 + lookY}" r="7.6" fill="${irisC}"/><circle cx="${cx}" cy="${104.5 + lookY}" r="7.6" fill="none" stroke="#120c0a" stroke-opacity=".35" stroke-width="1.4"/><circle cx="${cx}" cy="${103.5 + lookY}" r="3.4" fill="#120c0a"/><circle cx="${cx + 2.6}" cy="${100.6 + lookY}" r="2.2" fill="#fff"/><circle cx="${cx - 2.4}" cy="${106.6 + lookY}" r="1" fill="#fff" opacity=".7"/></g>`);
    out.push(`<path d="M${cx - W - 1},${104.5} Q${cx},${top - 1.5} ${cx + W + 1},${103}" fill="none" stroke="#1a1210" stroke-width="${lash}" stroke-linecap="round"/>`);
    if (lash > 2.2) out.push(`<path d="M${cx + dir * (W - 0.5)},${102.5} l${dir * 4},-3" stroke="#1a1210" stroke-width="2" stroke-linecap="round"/>`);
  }
  return out.join('');
}
function brows(mood, col, scar) {
  const L = { neutral: 'M70,87 Q82,82 94,85', smile: 'M70,86 Q82,80 94,83', flustered: 'M70,83 Q82,77 94,81', annoyed: 'M70,84 Q83,86 95,91', sad: 'M70,88 Q83,85 94,81' }[mood] || 'M70,87 Q82,82 94,85';
  const R = L.replace(/M(\d+),(\d+) Q(\d+),(\d+) (\d+),(\d+)/, (_, a, b, c, d, e, f) => `M${200 - +a},${b} Q${200 - +c},${d} ${200 - +e},${f}`);
  let s = `<path d="${L}" fill="none" stroke="${col}" stroke-width="3.2" stroke-linecap="round"/><path d="${R}" fill="none" stroke="${col}" stroke-width="3.2" stroke-linecap="round"/>`;
  if (scar === 'R') s += '<path d="M78,79 l3,10" stroke="#d9a07c" stroke-width="2.2" stroke-linecap="round"/>'; // his RIGHT brow = viewer's left
  return s;
}
function mouth(mood, lips, male) {
  const m = { neutral: male ? 'M91,139 Q100,142 109,139' : 'M92,138 Q100,141 108,138', smile: 'M87,135 Q100,148 113,135', flustered: 'M92,140 q4,-3.5 8,0 q4,3.5 8,0', annoyed: 'M92,141 L108,139.5', sad: 'M92,142 Q100,137 108,142' }[mood] || 'M92,138 Q100,141 108,138';
  let s = '';
  if (!male && (mood === 'neutral' || mood === 'sad' || mood === 'annoyed')) s += `<path d="M90,138 Q95,134 100,136 Q105,134 110,138 Q100,146 90,138Z" fill="${lips}" opacity=".85"/>`;
  if (mood === 'smile') s += `<path d="M87,135 Q100,148 113,135 Q100,140 87,135Z" fill="${male ? '#7a3a30' : lips}"/>`;
  s += `<path d="${m}" fill="none" stroke="${shade(lips, -0.45)}" stroke-width="2.2" stroke-linecap="round"/>`;
  return s;
}
function top(kind, col, skin) {
  const base = `<path d="M26,222 C30,190 60,178 88,174 L112,174 C140,178 170,190 174,222Z" fill="${col}"/>`;
  const dk = shade(col, -0.25), lt = shade(col, 0.35);
  const k = {
    knit: `<path d="M86,174 Q100,186 114,174" fill="none" stroke="${lt}" stroke-width="5"/><path d="M50,200 v20 M62,192 v28 M138,192 v28 M150,200 v20" stroke="${dk}" stroke-width="1.5" opacity=".5"/>`,
    apron: `<path d="M74,222 L80,184 L120,184 L126,222Z" fill="#c8b9a0"/><path d="M80,184 L70,176 M120,184 L130,176" stroke="#c8b9a0" stroke-width="5"/><path d="M88,174 L100,190 L112,174" fill="${skin}"/>`,
    track: `<path d="M100,176 L100,222" stroke="${lt}" stroke-width="2"/><path d="M84,172 L100,186 L116,172 L116,166 L84,166Z" fill="${dk}"/><path d="M40,206 L60,190 M160,206 L140,190" stroke="#ffffff" stroke-width="3" opacity=".7"/>`,
    blouse: `<path d="M86,174 L100,196 L114,174" fill="${skin}"/><path d="M84,172 L100,196 L92,178Z M116,172 L100,196 L108,178Z" fill="${dk}" opacity=".35"/>`,
    suit: `<path d="M88,174 L100,198 L112,174" fill="#f2eef4"/><path d="M80,174 L100,214 L92,222 L60,222 L66,190Z M120,174 L100,214 L108,222 L140,222 L134,190Z" fill="${dk}"/>`,
    kimono: `<path d="M80,172 L100,222 L120,172" fill="#f4efe6"/><path d="M86,172 L100,206 L114,172" fill="${skin}"/><path d="M76,172 L100,222 M124,172 L100,222" stroke="${lt}" stroke-width="5"/><path d="M60,214 L140,214" stroke="#b0844c" stroke-width="10" opacity=".85"/>`,
    shirt: `<path d="M88,174 L100,192 L112,174" fill="${skin}"/><path d="M86,170 L98,186 L82,184Z M114,170 L102,186 L118,184Z" fill="${lt}"/><path d="M100,192 L100,222" stroke="${dk}" stroke-width="1.4"/>`
  }[kind] || '';
  return base + k;
}
function acc(list, skin, hair) {
  return list.map((a) => ({
    hoops: '<circle cx="60" cy="118" r="5" fill="none" stroke="#d9dde6" stroke-width="1.8"/><circle cx="140" cy="118" r="5" fill="none" stroke="#d9dde6" stroke-width="1.8"/>',
    studs: '<circle cx="60" cy="114" r="2" fill="#e8e4ee"/><circle cx="140" cy="114" r="2" fill="#e8e4ee"/>',
    gold: '<circle cx="60" cy="114" r="2.2" fill="#e2b85c"/><circle cx="140" cy="114" r="2.2" fill="#e2b85c"/>',
    pendant: '<path d="M88,174 Q100,192 112,174" fill="none" stroke="#cfd4de" stroke-width="1.2"/><rect x="96.5" y="188" width="7" height="6" rx="1" fill="#dfe3ea"/>',
    choker: '<rect x="88" y="152" width="24" height="5" rx="2" fill="#141214"/>',
    cartilage: '<circle cx="142" cy="100" r="2.6" fill="none" stroke="#dfe3ea" stroke-width="1.4"/>',
    glasses: '<rect x="66" y="93" width="32" height="21" rx="8" fill="none" stroke="#2a2a33" stroke-width="1.8"/><rect x="102" y="93" width="32" height="21" rx="8" fill="none" stroke="#2a2a33" stroke-width="1.8"/><path d="M98,101 Q100,98 102,101" fill="none" stroke="#2a2a33" stroke-width="1.6"/>',
    kanzashi: '<path d="M118,58 L150,36" stroke="#8e2430" stroke-width="3.4" stroke-linecap="round"/><circle cx="151" cy="35" r="4" fill="#e7c06a"/>',
    stubble: `<path d="M70,128 C76,150 90,164 100,164 C110,164 124,150 130,128 C122,150 110,158 100,158 C90,158 78,150 70,128Z" fill="${shade(skin, -0.35)}" opacity=".22"/>`
  }[a] || '')).join('');
}
function portrait(id, mood = 'neutral', opts = {}) {
  const p = (G.ui.portrait || {})[id]; if (!p) return '';
  uid++; const male = id === 'yash'; const H = HAIR[p.style] || HAIR.waves; const bg = (G.ui.colors || {})[id] || '#6a6488'; const sk = p.skin, skd = shade(sk, -0.18);
  const mark = p.mark === 'L' ? '<circle cx="127" cy="116" r="1.6" fill="#3a2418"/>' : p.mark === 'R' ? '<circle cx="73" cy="116" r="1.6" fill="#3a2418"/>' : p.mark === 'lip' ? '<circle cx="100" cy="149" r="1.6" fill="#3a2418"/>' : '';
  const blush = mood === 'flustered' ? 0.55 : mood === 'smile' ? 0.28 : male ? 0 : 0.14;
  const svg = `<svg class="pt" viewBox="0 0 200 222" role="img" aria-label="${(G.chars[id] || {}).name || id}" xmlns="http://www.w3.org/2000/svg">`
    + (opts.bare ? '' : `<defs><radialGradient id="bg${uid}" cx="50%" cy="38%" r="70%"><stop offset="0" stop-color="${shade(bg, 0.15)}"/><stop offset="1" stop-color="${shade(bg, -0.55)}"/></radialGradient></defs><rect width="200" height="222" fill="url(#bg${uid})"/>`)
    + `<g fill="${p.hair}" color="${p.hair}"><path d="${H.back}"/>${H.nape || ''}</g>`
    + top(p.top[1], p.top[0], sk)
    + `<path d="M88,146 L88,178 Q100,186 112,178 L112,146Z" fill="${skd}"/>`
    + `<ellipse cx="62" cy="108" rx="6" ry="9" fill="${skd}"/><ellipse cx="138" cy="108" rx="6" ry="9" fill="${skd}"/>`
    + `<path d="${FACE}" fill="${sk}"/>`
    + `<ellipse cx="76" cy="124" rx="9" ry="5" fill="#ff6b8a" opacity="${blush}"/><ellipse cx="124" cy="124" rx="9" ry="5" fill="#ff6b8a" opacity="${blush}"/>`
    + eyes(mood, p.eyes, male ? 2 : 2.8) + brows(mood, shade(p.hair, 0.08), p.scar)
    + `<path d="M100,110 Q103.5,119 99,123" fill="none" stroke="${shade(sk, -0.3)}" stroke-width="1.8" stroke-linecap="round"/>`
    + mouth(mood, p.lips, male) + mark
    + `<g fill="${p.hair}" color="${p.hair}"><path d="${H.front}"/>${H.extra || ''}</g>`
    + acc(p.acc, sk, p.hair)
    + (mood === 'flustered' ? '<path d="M146,70 q4,6 0,10 q-4,-4 0,-10Z" fill="#bfe3ff" opacity=".85"/>' : '')
    + '</svg>';
  return svg;
}

/* ---------- places ---------- */
const SKY = { dawn: ['#f6b38a', '#7e6aa8', '#2b2650'], day: ['#bfe0f2', '#86b6dc', '#5d86b8'], dusk: ['#ffb27a', '#c2607e', '#3a2a5e'], night: ['#2a2350', '#171332', '#0d0b20'] };
const phase = (min) => { const m = ((min % 1440) + 1440) % 1440; return m >= 300 && m < 450 ? 'dawn' : m >= 450 && m < 1020 ? 'day' : m >= 1020 && m < 1140 ? 'dusk' : 'night'; };
function skyline(seed, col, y0, n) { let s = '', x = 0, k = seed; while (x < 400) { k = (k * 9301 + 49297) % 233280; const w = 14 + (k % 26), h = 18 + ((k >> 3) % (n || 46)); s += `<rect x="${x}" y="${y0 - h}" width="${w}" height="${h + 40}" fill="${col}"/>`; x += w + 2; } return s; }
function windows(seed, x0, y0, cols, rows, lit) { let s = '', k = seed; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { k = (k * 9301 + 49297) % 233280; if ((k % 10) / 10 < lit) s += `<rect x="${x0 + c * 13}" y="${y0 + r * 13}" width="7" height="8" fill="#ffd27a" opacity=".85"/>`; } return s; }
const MOTIF = {
  train: (ph) => `<rect x="0" y="0" width="400" height="140" fill="none" stroke="#1d1a2e" stroke-width="26"/><rect x="186" y="0" width="28" height="140" fill="#1d1a2e"/><path d="M0,128 H400" stroke="#2a2640" stroke-width="10"/><g opacity=".5" stroke="#ffffff" stroke-width="1.4"><path d="M30,60 h60 M240,80 h90 M60,100 h40 M300,46 h50"/></g>`,
  residence: (ph, nightish) => `<rect x="120" y="40" width="160" height="100" fill="#3b3550"/><rect x="120" y="36" width="160" height="8" fill="#2a2540"/>${windows(7, 132, 52, 11, 5, nightish ? 0.55 : 0.12)}<rect x="186" y="110" width="28" height="30" fill="#ffd27a" opacity="${nightish ? 0.8 : 0.35}"/><rect x="190" y="104" width="20" height="6" fill="#c9c2dd"/>`,
  gate: () => `<rect x="150" y="62" width="100" height="10" fill="#b8302e"/><rect x="142" y="54" width="116" height="10" rx="3" fill="#2a2032"/><rect x="160" y="72" width="12" height="68" fill="#c23a34"/><rect x="228" y="72" width="12" height="68" fill="#c23a34"/><rect x="184" y="80" width="32" height="60" fill="#8e2622"/><circle cx="96" cy="86" r="26" fill="#d6b24a" opacity=".85"/><rect x="93" y="100" width="6" height="40" fill="#3a2a20"/><circle cx="312" cy="80" r="30" fill="#d6b24a" opacity=".8"/><rect x="309" y="98" width="6" height="42" fill="#3a2a20"/>`,
  campus: (ph, n) => `<rect x="90" y="50" width="220" height="90" fill="#6a5a5a"/><path d="M80,52 L200,26 L320,52Z" fill="#4a3c42"/>${windows(3, 104, 66, 15, 4, n ? 0.5 : 0.1)}<circle cx="60" cy="90" r="24" fill="#5f8a4a"/><circle cx="350" cy="94" r="22" fill="#5f8a4a"/>`,
  tower: (ph, n) => `<rect x="170" y="10" width="64" height="130" fill="#4a4660"/>${windows(11, 178, 20, 4, 9, n ? 0.6 : 0.15)}<rect x="90" y="80" width="70" height="60" fill="#3d3a52"/><rect x="246" y="90" width="80" height="50" fill="#3d3a52"/>`,
  track: (ph, n) => `<ellipse cx="200" cy="140" rx="210" ry="44" fill="#b8584a"/><ellipse cx="200" cy="142" rx="170" ry="30" fill="#3d7a4a"/><path d="M-10,128 Q200,80 410,128" fill="none" stroke="#fff" stroke-width="1.4" opacity=".6"/><rect x="40" y="20" width="4" height="90" fill="#555"/><rect x="30" y="16" width="24" height="10" fill="${n ? '#fff6c8' : '#bbb'}"/><rect x="356" y="20" width="4" height="90" fill="#555"/><rect x="346" y="16" width="24" height="10" fill="${n ? '#fff6c8' : '#bbb'}"/>`,
  arcade: (ph, n) => `<path d="M0,40 Q200,10 400,40 L400,52 Q200,22 0,52Z" fill="#8a8aa0" opacity=".85"/>${[30, 110, 190, 270, 350].map((x, i) => `<rect x="${x - 34}" y="70" width="68" height="70" fill="${['#5a3d3a', '#3d4a5a', '#5a4a3a', '#4a3a5a', '#3a5a4a'][i]}"/><rect x="${x - 30}" y="76" width="60" height="8" fill="#f2e2c4" opacity=".8"/>`).join('')}${[60, 150, 240, 330].map((x) => `<ellipse cx="${x}" cy="62" rx="7" ry="10" fill="#e8443a"/><rect x="${x - 1}" y="50" width="2" height="4" fill="#222"/>`).join('')}`,
  cafe: (ph, n) => `<rect x="100" y="44" width="200" height="96" fill="#4a3428"/><rect x="118" y="64" width="80" height="56" fill="${n ? '#ffcf7a' : '#e8d8b8'}" opacity=".9"/><rect x="214" y="64" width="64" height="76" fill="#2a1e18"/><path d="M110,44 h180 v14 h-180Z" fill="#2e4a6a"/><path d="M124,58 v12 M144,58 v12 M164,58 v12 M184,58 v12" stroke="#2e4a6a" stroke-width="10"/><ellipse cx="300" cy="74" rx="9" ry="13" fill="#e8443a"/><path d="M150,92 q8,-10 16,0" stroke="#2a1e18" stroke-width="2" fill="none"/>`,
  temple: () => `<path d="M90,70 Q200,30 310,70 L290,74 Q200,44 110,74Z" fill="#2c2a34"/><rect x="130" y="74" width="140" height="66" fill="#6a3a2e"/><rect x="146" y="84" width="16" height="56" fill="#3a2420"/><rect x="238" y="84" width="16" height="56" fill="#3a2420"/>${[30, 360].map((x) => `<circle cx="${x}" cy="84" r="30" fill="#3f5a3a"/>`).join('')}<path d="M330,118 q6,-10 12,0 l2,-6 l2,6 q4,4 0,10 h-14Z" fill="#1a1820"/>`,
  books: () => `${[0, 1, 2, 3].map((i) => `<rect x="${40 + i * 84}" y="70" width="74" height="70" fill="#4a3a30"/>${Array.from({ length: 10 }, (_, j) => `<rect x="${44 + i * 84 + j * 7}" y="${76 + (j % 3) * 2}" width="5" height="${26 - (j % 3) * 2}" fill="${['#b8584a', '#d6b24a', '#5a7a9a', '#7a9a5a', '#e8dcc4'][(i + j) % 5]}"/>`).join('')}<rect x="${44 + i * 84}" y="108" width="66" height="26" fill="#3a2c24"/>`).join('')}<path d="M20,52 h360 v10 h-360Z" fill="#7a2a2a"/>`,
  restaurant: (ph, n) => `<rect x="90" y="54" width="220" height="86" fill="#5a3a2a"/><path d="M84,54 h232 l-12,22 h-208Z" fill="#e0882a"/><path d="M96,76 q10,8 20,0 q10,8 20,0 q10,8 20,0 q10,8 20,0 q10,8 20,0 q10,8 20,0 q10,8 20,0 q10,8 20,0 q10,8 20,0 q10,8 20,0" fill="#c86a1e"/><rect x="120" y="88" width="76" height="40" fill="${n ? '#ffd27a' : '#e8d8b8'}"/><rect x="226" y="88" width="56" height="52" fill="#2a1a14"/>`,
  garden: () => `<ellipse cx="200" cy="134" rx="220" ry="26" fill="#3a6a7a"/><path d="M120,112 Q200,56 280,112" fill="none" stroke="#c23a34" stroke-width="7"/><path d="M128,114 v-14 M272,114 v-14 M200,84 v-8" stroke="#c23a34" stroke-width="4"/>${[40, 340, 90].map((x, i) => `<circle cx="${x}" cy="${80 + i * 6}" r="${30 - i * 6}" fill="#4a7a4a"/>`).join('')}`,
  houses: (ph, n) => `${[60, 170, 290].map((x, i) => `<rect x="${x}" y="78" width="80" height="62" fill="${['#cfc6b8', '#b8b0a4', '#d8d0c4'][i]}"/><path d="M${x - 6},80 L${x + 40},50 L${x + 86},80Z" fill="#4a4050"/><rect x="${x + 14}" y="94" width="16" height="16" fill="${n ? '#ffd27a' : '#8aa0b8'}"/>`).join('')}<circle cx="150" cy="104" r="16" fill="#4a7a4a"/>`,
  konbini: (ph, n) => `<rect x="100" y="56" width="200" height="84" fill="#e8ecf2"/><rect x="100" y="56" width="200" height="12" fill="#2a8a5a"/><rect x="100" y="68" width="200" height="6" fill="#2a5aa8"/><rect x="116" y="82" width="168" height="52" fill="#fff7d6" opacity="${n ? 1 : 0.7}"/>${[130, 160, 190, 220, 250].map((x) => `<rect x="${x}" y="92" width="18" height="36" fill="#c8d0dc"/>`).join('')}`,
  sento: () => `<rect x="300" y="6" width="16" height="110" fill="#6a5a5a"/><rect x="110" y="66" width="180" height="74" fill="#5a4a40"/><path d="M100,68 Q200,40 300,68Z" fill="#2c2a34"/><rect x="170" y="86" width="60" height="30" fill="#2a4a8a"/><path d="M176,86 v26 M190,86 v26 M204,86 v26 M218,86 v26" stroke="#1a2a5a" stroke-width="2"/>`,
  room: (ph, n, gid) => `<rect x="0" y="0" width="400" height="140" fill="#2a2438"/><rect x="230" y="18" width="120" height="88" fill="url(#${gid})"/><path d="M290,18 v88 M230,62 h120" stroke="#2a2438" stroke-width="4"/><rect x="226" y="14" width="128" height="96" fill="none" stroke="#3e3654" stroke-width="6"/><rect x="40" y="96" width="150" height="10" fill="#6a4a36"/><rect x="50" y="106" width="8" height="34" fill="#5a3e2e"/><rect x="172" y="106" width="8" height="34" fill="#5a3e2e"/><path d="M80,96 l14,-26 h10 l-6,26Z" fill="#c9b27a"/>${n ? '<ellipse cx="96" cy="74" rx="34" ry="22" fill="#ffd27a" opacity=".25"/>' : ''}`
};
const PLACE_MOTIF = { 'PL-STREET': 'houses', 'PL-STATION': 'train', 'PL-METRO': 'train', 'PL-PARK': 'garden', 'PL-IZAKAYA': 'restaurant', 'PL-SHRINE': 'temple', 'PL-TRAIN': 'train', 'PL-EATERY': 'cafe', 'PL-RES-LOBBY': 'residence', 'PL-RES-305': 'room', 'PL-RES-304': 'room', 'PL-RES-KITCH': 'room', 'PL-RES-LAUNDRY': 'room', 'PL-RES-FIRE': 'residence', 'PL-GATE': 'gate', 'PL-ISO': 'campus', 'PL-ECON1': 'campus', 'PL-ADMIN': 'tower', 'PL-LIB': 'campus', 'PL-TRACK': 'track', 'PL-HILL': 'temple', 'PL-COOP': 'campus', 'PL-FOUND': 'campus', 'PL-TAM-CAFE': 'cafe', 'PL-TAM-BAR': 'cafe', 'PL-TAM-KITCHEN': 'cafe', 'PL-TAM-BACK': 'arcade', 'PL-TAM-FLAT': 'room', 'PL-TAM-ROOF': 'arcade', 'PL-PEARL': 'arcade', 'PL-AIRI-1K': 'room', 'PL-SAKI-STUDIO': 'room', 'PL-AKARI-HOME': 'houses', 'PL-HARUKA-HOME': 'houses', 'PL-NAK': 'temple', 'PL-NAK-ATTIC': 'room', 'PL-NAK-ANNEX': 'temple', 'PL-NISHI': 'restaurant', 'PL-YANAKA': 'temple', 'PL-JIMBOCHO': 'books', 'PL-KAPPABASHI': 'arcade', 'PL-KORAKUEN': 'garden', 'PL-SENTO': 'sento', 'PL-KONBINI': 'konbini', 'PL-TORA': 'arcade', 'PL-FEST': 'campus', 'PL-KAMAKURA': 'temple', 'PL-MARU': 'room', 'PL-KARAOKE': 'room', 'PL-HOTEL': 'room', 'PL-LEGAL': 'tower' };
function place(code, min, day, wx, month) {
  uid++; const gid = 'skyG' + uid; const ph = phase(min); const sky = SKY[ph]; const night = ph === 'night' || ph === 'dusk'; const motif = MOTIF[PLACE_MOTIF[code] || 'campus'];
  const stars = ph === 'night' ? Array.from({ length: 22 }, (_, i) => `<circle cx="${(i * 73) % 400}" cy="${(i * 37) % 70}" r="${i % 3 ? 0.8 : 1.3}" fill="#fff" opacity=".7"/>`).join('') : '';
  const orb = ph === 'night' ? '<circle cx="330" cy="30" r="12" fill="#f4eccf"/><circle cx="335" cy="26" r="11" fill="#171332"/>' : ph === 'day' ? '<circle cx="330" cy="30" r="16" fill="#fff4c4" opacity=".9"/>' : `<circle cx="80" cy="${ph === 'dawn' ? 70 : 74}" r="20" fill="#ffd08a" opacity=".85"/>`;
  const rain = wx === 'rain' ? `<g class="rain" stroke="#cfe3ff" stroke-width="1" opacity=".55">${Array.from({ length: 46 }, (_, i) => `<path d="M${(i * 37) % 410},${(i * 23) % 140} l-4,12"/>`).join('')}</g>` : '';
  const cloud = wx !== 'clear' ? `<g fill="${ph === 'night' ? '#2c2846' : '#e8eef6'}" opacity="${wx === 'rain' ? 0.8 : 0.55}"><ellipse cx="120" cy="24" rx="60" ry="14"/><ellipse cx="160" cy="18" rx="40" ry="12"/><ellipse cx="290" cy="34" rx="70" ry="13"/></g>` : '';
  const petals = month === 4 && day <= 14 && wx !== 'rain' ? `<g class="petals" fill="#ffc2d6">${Array.from({ length: 12 }, (_, i) => `<ellipse cx="${(i * 61) % 400}" cy="${(i * 29) % 120}" rx="2.6" ry="1.6" transform="rotate(${i * 30} ${(i * 61) % 400} ${(i * 29) % 120})"/>`).join('')}</g>` : '';
  const isRoom = PLACE_MOTIF[code] === 'room';
  const rainIn = isRoom ? (wx === 'rain' ? `<g class="rain" stroke="#cfe3ff" stroke-width="1" opacity=".6">${Array.from({ length: 10 }, (_, i) => `<path d="M${236 + (i * 13) % 110},${22 + (i * 17) % 76} l-3,9"/>`).join('')}</g>` : '') : rain;
  return `<svg class="scene-art" viewBox="0 0 400 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[2]}"/><stop offset=".6" stop-color="${sky[1]}"/><stop offset="1" stop-color="${sky[0]}"/></linearGradient></defs>`
    + `<rect width="400" height="140" fill="url(#${gid})"/>${stars}${orb}${cloud}`
    + (isRoom ? '' : `<g opacity=".55">${skyline(day * 7 + 3, night ? '#1e1a36' : '#7d86a8', 92, 50)}</g>`)
    + motif(ph, night, gid) + (isRoom ? '' : `<rect x="0" y="134" width="400" height="6" fill="${night ? '#141026' : '#5a5470'}"/>`)
    + rainIn + (isRoom ? '' : petals) + '</svg>';
}
function keyArt() { // title: Tokyo at night in the rain, the heat glow rising
  return `<svg class="key-art" viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="kaS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#120f26"/><stop offset=".7" stop-color="#2a1f4e"/><stop offset="1" stop-color="#5a2a5a"/></linearGradient><radialGradient id="kaG" cx="50%" cy="100%" r="70%"><stop offset="0" stop-color="#ff6b94" stop-opacity=".55"/><stop offset=".5" stop-color="#ffc35a" stop-opacity=".18"/><stop offset="1" stop-color="#52c7d6" stop-opacity="0"/></radialGradient></defs><rect width="400" height="220" fill="url(#kaS)"/><rect width="400" height="220" fill="url(#kaG)"/>`
    + Array.from({ length: 30 }, (_, i) => `<circle cx="${(i * 89) % 400}" cy="${(i * 31) % 90}" r="${i % 4 ? 0.7 : 1.2}" fill="#fff" opacity=".6"/>`).join('')
    + `<g opacity=".5">${skyline(11, '#1a1534', 150, 80)}</g><g>${skyline(5, '#0f0c22', 180, 60)}</g>${windows(9, 20, 140, 28, 3, 0.25)}<rect x="270" y="56" width="30" height="130" fill="#0f0c22"/><rect x="282" y="20" width="6" height="40" fill="#0f0c22"/><circle cx="285" cy="18" r="3" fill="#ff6b94"/>`
    + `<g class="rain" stroke="#cfe3ff" stroke-width="1" opacity=".35">${Array.from({ length: 70 }, (_, i) => `<path d="M${(i * 41) % 410},${(i * 29) % 220} l-5,14"/>`).join('')}</g></svg>`;
}
return { portrait, place, keyArt, phase, shade, motifOf: (c) => PLACE_MOTIF[c] || 'campus', has: (id) => !!(G.ui.portrait || {})[id] };
})();
