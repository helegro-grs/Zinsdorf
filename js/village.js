// Zeichnet ein Grundstück: Figur hinter ihrem Namensschild, Gebäude, Deko und Ausrüstung.
(function () {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Figuren, die als ganze Figur gezeichnet sind (die übrigen schauen über das Schild)
  const FULL = [];
  function figureFor(nick) {
    const list = window.ZD_NICKS || [];
    const norm = t => String(t).toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/\s+/g, '');
    const hit = list.find(n => norm(n) === norm(nick));
    if (hit) return hit;
    let h = 0; for (const ch of String(nick)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return list[h % list.length];
  }
  // [links, unten, Breite, Ebene] in Prozent des Grundstücks
  const POS = {
    brunnen: [2, 46, 20, 1], tierstall: [20, 46, 26, 1],
    schloss: [42, 30, 54, 2], bank: [43, 30, 52, 2], villa: [43, 30, 52, 2], steinhaus: [45, 30, 46, 2], holzhuette: [46, 30, 44, 2], zelt: [47, 30, 42, 2],
    garten: [47, 14, 22, 4], laterne: [89, 22, 10, 3], zaun: [52, 12, 44, 3]
  };
  const BUILD = ['schloss', 'bank', 'villa', 'steinhaus', 'holzhuette', 'zelt'];
  const GEAR = ['truhe', 'pokal', 'geldsack', 'rechner', 'rucksack'];
  const GEARPOS = { truhe: [70, 1, 17], pokal: [87, 2, 12], geldsack: [58, 1, 13], rechner: [48, 2, 10], rucksack: [33, 17, 13] };
  function plotHTML(plot, opt = {}) {
    const items = plot.items || [];
    const house = BUILD.find(b => items.includes(b));
    const fig = figureFor(plot.nickname), full = FULL.includes(fig);
    let h = `<div class="plot ${opt.me && !opt.bb ? 'me' : ''} ${opt.big ? 'big' : ''} ${opt.bb ? 'bbplot' : ''}" role="img" aria-label="Grundstück von ${esc(plot.nickname)}${house ? '' : ', noch leer'}">`;
    if (!house && !opt.bb) h += `<div class="empty">Bauplatz</div>`;
    for (const id of [...items.filter(i => POS[i] && !BUILD.includes(i)), house].filter(Boolean)) {
      const [l, b, w, z] = POS[id];
      h += `<img src="img/artikel/${id}.png" alt="" style="left:${l}%;bottom:${b}%;width:${w}%;z-index:${z}">`;
    }
    for (const id of GEAR.filter(g => items.includes(g))) {
      const [l, b, w] = GEARPOS[id];
      h += `<img src="img/artikel/${id}.png" alt="" style="left:${l}%;bottom:${b}%;width:${w}%;z-index:${id === 'rucksack' ? 7 : 10}">`;
    }
    h += full
      ? `<img class="fig" src="img/figuren/${fig}.png" alt="" style="left:6%;bottom:9%;width:32%;z-index:8">`
      : `<img class="fig" src="img/figuren/${fig}.png" alt="" style="left:2%;bottom:17%;width:42%;max-height:44%;object-fit:contain;object-position:bottom;z-index:8">`;
    const fs = Math.min(5.6, 66 / Math.max(1, String(plot.nickname).length));
    h += `<div class="sign ${items.includes('goldschild') ? 'gold' : ''}" style="font-size:clamp(7px,${fs.toFixed(2)}cqw,24px)"><small>Grundstück von</small>${esc(plot.nickname)}</div></div>`;
    return h;
  }
  window.ZDV = { plotHTML, figureFor, esc, FULL, BUILD };
})();
