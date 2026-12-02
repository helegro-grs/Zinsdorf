// Zeichnet ein Grundstück aus Figur, Gebäude und Deko.
(function () {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function figureFor(nick) {
    const list = window.ZD_NICKS || [];
    const hit = list.find(n => n.toLowerCase() === String(nick).toLowerCase());
    if (hit) return hit;
    let h = 0; for (const ch of String(nick)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return list[h % list.length];
  }
  // Position in Prozent: [links, unten, Breite, Ebene]
  const POS = {
    tierstall: [2, 40, 32, 1], steinhaus: [30, 30, 44, 2], holzhuette: [31, 30, 42, 2], zelt: [31, 30, 42, 2],
    brunnen: [74, 30, 23, 3], garten: [3, 12, 30, 4], zaun: [2, -2, 60, 5], laterne: [78, 6, 15, 6]
  };
  const BUILD = ['steinhaus', 'holzhuette', 'zelt'];
  function plotHTML(plot, opt = {}) {
    const items = plot.items || [];
    const house = BUILD.find(b => items.includes(b));
    let h = `<div class="plot ${opt.me ? 'me' : ''} ${opt.big ? 'big' : ''}" role="img" aria-label="Grundstück von ${esc(plot.nickname)}${house ? '' : ', noch leer'}">`;
    const show = [...items.filter(i => POS[i] && !BUILD.includes(i)), house].filter(Boolean);
    if (!house) h += `<div class="empty">Bauplatz</div>`;
    for (const id of show) {
      const [l, b, w, z] = POS[id];
      h += `<img src="img/artikel/${id}.png" alt="" style="left:${l}%;bottom:${b}%;width:${w}%;z-index:${z}">`;
    }
    h += `<img src="img/figuren/${figureFor(plot.nickname)}.png" alt="" style="left:2%;bottom:2%;width:${opt.big ? 26 : 28}%;z-index:8">`;
    h += `<div class="sign">${esc(plot.nickname)}</div></div>`;
    return h;
  }
  window.ZDV = { plotHTML, figureFor, esc };
})();
