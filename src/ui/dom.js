/* HEAT INDEX screens: tiny DOM helpers. */
HI.UI = HI.UI || {};
(function (U) {
  U.h = function (tag, attrs, ...kids) {
    const [name, ...cls] = tag.split('.'); const el = document.createElement(name || 'div'); if (cls.length) el.className = cls.join(' ');
    for (const k in attrs || {}) { const v = attrs[k]; if (v == null || v === false) continue; if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else if (k === 'style' && typeof v === 'object') { for (const sk in v) if (sk.startsWith('--')) el.style.setProperty(sk, v[sk]); else el.style[sk] = v[sk]; } else if (k === 'html') el.innerHTML = v; else el.setAttribute(k, v === true ? '' : v); }
    for (const c of kids.flat(Infinity)) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(String(c)));
    return el;
  };
  U.mount = (el) => { const app = document.getElementById('app'); app.replaceChildren(el); return el; };
  U.toast = function (text, ms) { if (!text) return; document.querySelectorAll('.toast').forEach((x) => x.remove()); const t = U.h('div.toast' + (document.querySelector('.screen.scene') ? '.high' : ''), {}, text); /* in a scene the bottom holds the options */ document.body.append(t); requestAnimationFrame(() => t.classList.add('on')); setTimeout(() => { t.classList.remove('on'); setTimeout(() => t.remove(), 400); }, ms || 2600); };
  U.color = (id) => (HI.cast[id] && HI.cast[id].color) || '#999';
})(HI.UI);
