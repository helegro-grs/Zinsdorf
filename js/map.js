// Zinsdorf – isometrische Stadtkarte im Stil von Städtebau-Spielen.
// Bodenplatte: rotateX(60) rotateZ(45) -> Rautenperspektive (2:1).
// Gebäude, Figuren, Bäume stehen als aufrechte "Aufsteller" darauf und schauen zur Kamera.
(function () {
  const { esc, figureFor, FULL } = window.ZDV;
  const TX = 60, TZ = 45;
  const LOT = 120, GAP = 10, R = 56, BS = 2 * LOT + GAP, M = 230;
  const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const tree = (kind, s, hue) => kind === 'pine'
    ? `<svg viewBox="0 0 60 100" width="${s * 0.6}" height="${s}"><ellipse cx="30" cy="97" rx="20" ry="4" fill="rgba(0,0,0,.18)"/><rect x="26" y="78" width="8" height="19" fill="#7a4a1e"/><polygon points="30,4 52,44 8,44" fill="hsl(${hue},48%,30%)"/><polygon points="30,22 56,66 4,66" fill="hsl(${hue},48%,34%)"/><polygon points="30,40 58,84 2,84" fill="hsl(${hue},48%,38%)"/><polygon points="30,4 40,22 30,18" fill="rgba(255,255,255,.28)"/></svg>`
    : `<svg viewBox="0 0 80 100" width="${s * 0.8}" height="${s}"><ellipse cx="40" cy="96" rx="26" ry="5" fill="rgba(0,0,0,.18)"/><rect x="35" y="62" width="10" height="34" rx="3" fill="#86552a"/><circle cx="24" cy="52" r="20" fill="hsl(${hue},52%,35%)"/><circle cx="56" cy="52" r="20" fill="hsl(${hue},52%,35%)"/><circle cx="40" cy="34" r="27" fill="hsl(${hue},55%,42%)"/><circle cx="30" cy="24" r="10" fill="rgba(255,255,255,.22)"/></svg>`;
  const crane = `<svg viewBox="0 0 120 170" width="100%"><rect x="50" y="20" width="12" height="148" fill="#f2b632" stroke="#8a5a00" stroke-width="2"/>${Array.from({ length: 12 }, (_, i) => `<line x1="50" y1="${24 + i * 12}" x2="62" y2="${36 + i * 12}" stroke="#8a5a00" stroke-width="1.5"/>`).join('')}<rect x="4" y="14" width="114" height="10" fill="#f2b632" stroke="#8a5a00" stroke-width="2"/><rect x="58" y="4" width="10" height="12" fill="#e8452c"/><line x1="18" y1="24" x2="18" y2="80" stroke="#444" stroke-width="2"/><rect x="10" y="80" width="16" height="12" fill="#c98a4b" stroke="#6b3b12"/><rect x="98" y="24" width="16" height="16" fill="#777"/><rect x="40" y="160" width="32" height="10" fill="#666"/></svg>`;

  function build(v, meNick) {
    const plots = v.plots || [];
    const lotBlocks = Math.max(1, Math.ceil(plots.length / 4));
    const total = lotBlocks + 1;
    const cols = Math.max(2, Math.ceil(Math.sqrt(total))), rows = Math.ceil(total / cols);
    const plazaCell = Math.floor(rows / 2) * cols + Math.floor(cols / 2);
    const TW = cols * (BS + R) + R, TH = rows * (BS + R) + R;
    const GW = TW + 2 * M, GH = TH + 2 * M;
    const X = x => x + M, Y = y => y + M;
    let flat = '';
    const up = [];
    const stand = (x, y, w, html, cls = '') => up.push({ gx: X(x), gy: Y(y), w, html, cls });
    const r = rng(11);

    // ---- Landschaft: Meer mit Strand hinten rechts, Wiese, Wald
    flat += `<svg class="land" width="${GW}" height="${GH}" viewBox="0 0 ${GW} ${GH}">
      <rect x="${GW - M * 0.62}" y="0" width="${M * 0.62}" height="${GH}" fill="#e9d79c"/>
      <path d="M ${GW - M * 0.42} 0 C ${GW - M * 0.55} ${GH * 0.3}, ${GW - M * 0.3} ${GH * 0.55}, ${GW - M * 0.46} ${GH} L ${GW} ${GH} L ${GW} 0 Z" fill="#3fa3d8"/>
      <path d="M ${GW - M * 0.42} 0 C ${GW - M * 0.55} ${GH * 0.3}, ${GW - M * 0.3} ${GH * 0.55}, ${GW - M * 0.46} ${GH}" fill="none" stroke="#bfe9fb" stroke-width="8" stroke-dasharray="30 22"/>
      <rect x="0" y="${GH - M * 0.45}" width="${GW - M * 0.62}" height="${M * 0.45}" fill="#86c267"/>
    </svg>`;

    // ---- Straßenraster
    let roads = '', marks = '';
    for (let i = 0; i <= cols; i++) { const x = X(i * (BS + R)); roads += `<rect x="${x}" y="${Y(0)}" width="${R}" height="${TH}"/>`; marks += `<line x1="${x + R / 2}" y1="${Y(0)}" x2="${x + R / 2}" y2="${Y(TH)}"/>` }
    for (let j = 0; j <= rows; j++) { const y = Y(j * (BS + R)); roads += `<rect x="${X(0)}" y="${y}" width="${TW}" height="${R}"/>`; marks += `<line x1="${X(0)}" y1="${y + R / 2}" x2="${X(TW)}" y2="${y + R / 2}"/>` }
    let cross = '';
    for (let i = 0; i <= cols; i++) for (let j = 0; j <= rows; j++) {
      const x = X(i * (BS + R)), y = Y(j * (BS + R));
      cross += `<rect x="${x + 2}" y="${y + 2}" width="${R - 4}" height="${R - 4}" fill="#5d6267"/>`;
      for (let k = 0; k < 5; k++) { cross += `<rect x="${x + 6 + k * 10}" y="${y - 12}" width="6" height="10" fill="#f4f4f0"/><rect x="${x - 12}" y="${y + 6 + k * 10}" width="10" height="6" fill="#f4f4f0"/>` }
    }
    // Zufahrt zum Ortsrand
    flat += `<svg class="roads" width="${GW}" height="${GH}" viewBox="0 0 ${GW} ${GH}">
      <rect x="${X(-M)}" y="${Y(TH / 2 - R / 2 + (rows % 2 ? 0 : 0))}" width="0" height="0"/>
      <rect x="${X(-12)}" y="${Y(-12)}" width="${TW + 24}" height="${TH + 24}" rx="18" fill="#cfc9b8"/>
      <g fill="#666b70">${roads}</g>
      <g stroke="#f4f4f0" stroke-width="3" stroke-dasharray="16 14">${marks}</g>${cross}
    </svg>`;

    // ---- Blöcke: Grundstücke, Marktplatz, Parks
    let p = 0, num = 0;
    const pct = Math.min(100, Math.round(100 * v.class_earned / Math.max(1, v.goal))), done = pct >= 100;
    for (let c = 0; c < rows * cols; c++) {
      const bx = R + (c % cols) * (BS + R), by = R + Math.floor(c / cols) * (BS + R);
      if (c === plazaCell) {
        flat += `<div class="square ${done ? 'done' : ''}" style="left:${X(bx)}px;top:${Y(by)}px;width:${BS}px;height:${BS}px"></div>`;
        const cx = bx + BS / 2, cy = by + BS / 2;
        if (done) {
          stand(cx, cy, 130, '<img src="img/artikel/brunnen.png" alt="">');
          for (const [dx, dy] of [[-90, -90], [90, -90], [-90, 90], [90, 90]]) stand(cx + dx, cy + dy, 34, '<img src="img/artikel/laterne.png" alt="">');
          stand(bx + 40, by + BS - 30, 90, '<img src="img/artikel/garten.png" alt="">'); stand(bx + BS - 30, by + 40, 90, '<img src="img/artikel/garten.png" alt="">');
        } else {
          stand(bx + 60, by + 60, 120, crane);
          for (let k = 0; k < 4; k++) stand(bx + 30 + k * 60, by + BS - 8, 58, '<div class="barrier"></div>');
        }
        stand(cx + 40, cy + 40, 230, `<div class="goal-sign"><b>${esc(v.goal_name)}</b><span>${done ? 'Fertig!' : `Baustelle · ${pct} %`}</span><div class="bar"><i style="width:${pct}%"></i></div></div>`, 'tag');
        continue;
      }
      if (p >= plots.length && c !== plazaCell) {
        // Park
        flat += `<div class="park" style="left:${X(bx)}px;top:${Y(by)}px;width:${BS}px;height:${BS}px"><i style="left:30%;top:28%;width:42%;height:34%"></i></div>`;
        for (let k = 0; k < 9; k++) { const s = 46 + r() * 30; const tx = bx + 20 + r() * (BS - 40), ty = by + 20 + r() * (BS - 40); if (tx > bx + BS * 0.25 && tx < bx + BS * 0.75 && ty > by + BS * 0.25 && ty < by + BS * 0.65) continue; stand(tx, ty, s, tree(r() < 0.4 ? 'pine' : 'leaf', s, 95 + Math.round(r() * 35))) }
        continue;
      }
      for (let k = 0; k < 4; k++) {
        const lx = bx + (k % 2) * (LOT + GAP), ly = by + Math.floor(k / 2) * (LOT + GAP);
        const pl = plots[p++]; num++;
        const mine = !!(pl && meNick && pl.nickname.toLowerCase() === meNick.toLowerCase());
        flat += `<div class="lot ${pl ? '' : 'free'} ${mine ? 'mine' : ''}" style="left:${X(lx)}px;top:${Y(ly)}px;width:${LOT}px;height:${LOT}px"><b>${num}</b>${pl ? '' : '<span>frei</span>'}</div>`;
        if (pl) lotStands(pl, lx, ly, mine);
      }
    }

    function lotStands(pl, x, y, mine) {
      const SPOT = {
        tierstall: [0.2, 0.18, 0.62], zaun: [0.1, 0.6, 0.6], brunnen: [0.78, 0.14, 0.42],
        steinhaus: [0.5, 0.5, 1.02], holzhuette: [0.5, 0.5, 0.98], zelt: [0.5, 0.5, 0.9],
        garten: [0.22, 0.9, 0.5], laterne: [0.94, 0.42, 0.17],
        pokal: [0.98, 0.6, 0.18], rucksack: [0.98, 0.78, 0.18], truhe: [0.45, 0.98, 0.3], rechner: [0.62, 1.0, 0.16], geldsack: [0.99, 0.97, 0.22]
      };
      const items = pl.items || [], BUILD = ['steinhaus', 'holzhuette', 'zelt'], house = BUILD.find(b => items.includes(b));
      for (const id of Object.keys(SPOT)) {
        if (!items.includes(id) || (BUILD.includes(id) && id !== house)) continue;
        const [fx, fy, fw] = SPOT[id];
        stand(x + LOT * fx, y + LOT * fy, LOT * fw, `<img src="img/artikel/${id}.png" alt="">`);
      }
      const fig = figureFor(pl.nickname), full = FULL.includes(fig);
      const fs = Math.min(13, 118 / Math.max(1, String(pl.nickname).length));
      stand(x + LOT * 0.86, y + LOT * 0.86, LOT * 0.72,
        `<div class="figgrp"><img class="${full ? 'full' : ''}" src="img/figuren/${fig}.png" alt=""><div class="sign ${items.includes('goldschild') ? 'gold' : ''}" style="font-size:${fs}px">${esc(pl.nickname)}</div></div>`, mine ? 'me' : '');
    }

    // ---- Wald rund um die Stadt
    for (let i = 0; i < 90; i++) {
      const e = r(); let x, y;
      if (e < 0.3) { x = -M + 20 + r() * (M - 50); y = -M + 20 + r() * (GH - 40) }
      else if (e < 0.6) { x = -M + 20 + r() * (GW - M * 0.7 - 40); y = -M + 20 + r() * (M - 50) }
      else if (e < 0.8) { x = -M + 20 + r() * (GW - M * 0.7 - 40); y = TH + 30 + r() * (M - 60) }
      else { x = TW + 30 + r() * (M * 0.35); y = -M + 20 + r() * (GH - 40) }
      const s = 50 + r() * 46; stand(x, y, s, tree(r() < 0.5 ? 'pine' : 'leaf', s, 92 + Math.round(r() * 40)));
    }
    up.sort((a, b) => (a.gx + a.gy) - (b.gx + b.gy));
    return { GW, GH, objs: up, html: `<div class="ground" style="width:${GW}px;height:${GH}px">${flat}</div><div class="objs">${up.map((u, i) => `<div class="bb ${u.cls}" data-i="${i}" style="z-index:${i + 1}"><div class="bbi" style="width:${u.w}px;left:${-u.w / 2}px">${u.html}</div></div>`).join('')}</div>` };
  }

  function renderMap(el, v, meNick, hud) {
    el.classList.add('iso');
    el.innerHTML = `<div class="viewport" tabindex="0" aria-label="Klassendorf, mit der Maus ziehen zum Verschieben"><div class="stage"></div></div>${hud || ''}
      <div class="hud-zoom"><button type="button" data-z="1" aria-label="Vergrößern">+</button><button type="button" data-z="-1" aria-label="Verkleinern">−</button></div>`;
    const vp = el.querySelector('.viewport'), stage = el.querySelector('.stage');
    const { GW, GH, objs, html } = build(v, meNick);
    stage.innerHTML = html;
    const ground = stage.querySelector('.ground'), bbs = [...stage.querySelectorAll('.bb')];
    let zoom = vp.clientWidth < 600 ? 2.2 : 1.15;
    const C = Math.SQRT1_2, TOP = 80;
    const fit = keepCenter => {
      const W = vp.clientWidth; if (!W) return;
      const cx = (vp.scrollLeft + vp.clientWidth / 2) / Math.max(1, stage.offsetWidth), cy = (vp.scrollTop + vp.clientHeight / 2) / Math.max(1, stage.offsetHeight);
      const S = (W / ((GW + GH) * C)) * zoom;
      const dx = C * GH * S;
      const place = dy => {
        ground.style.transform = `translate(${dx}px,${dy}px) scale(${S}) rotateX(${TX}deg) rotateZ(${TZ}deg)`;
        objs.forEach((o, i) => { const b = bbs[i]; b.style.left = (dx + S * C * (o.gx - o.gy)) + 'px'; b.style.top = (dy + S * C * 0.5 * (o.gx + o.gy)) + 'px'; b.style.transform = `scale(${S})` });
      };
      place(0);
      const base = stage.getBoundingClientRect();
      let minT = 0; for (const b of bbs) { const rc = b.firstElementChild.getBoundingClientRect(); if (rc.height) minT = Math.min(minT, rc.top - base.top) }
      const dy = -minT + TOP;
      place(dy);
      stage.style.width = Math.ceil((GW + GH) * C * S) + 'px';
      stage.style.height = Math.ceil(dy + C * 0.5 * (GW + GH) * S + 20) + 'px';
      if (keepCenter) { vp.scrollLeft = cx * stage.offsetWidth - vp.clientWidth / 2; vp.scrollTop = cy * stage.offsetHeight - vp.clientHeight / 2 }
    };
    fit(false);
    // Start: Stadtmitte bzw. eigenes Grundstück in die Mitte holen
    const focus = (node, smooth) => { if (!node) return; const a = node.getBoundingClientRect(), b = vp.getBoundingClientRect(); vp.scrollTo({ left: vp.scrollLeft + a.left + a.width / 2 - b.left - vp.clientWidth / 2, top: vp.scrollTop + a.top + a.height / 2 - b.top - vp.clientHeight / 2, behavior: smooth ? 'smooth' : 'auto' }) };
    focus(stage.querySelector('.bb.me .bbi') || stage.querySelector('.goal-sign'), false);
    el.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { zoom = Math.min(4, Math.max(0.6, zoom * (+b.dataset.z > 0 ? 1.35 : 1 / 1.35))); fit(true) });
    // Ziehen mit der Maus verschiebt die Karte
    let drag = null;
    vp.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button !== 0) return; drag = { x: e.clientX, y: e.clientY, l: vp.scrollLeft, t: vp.scrollTop }; vp.classList.add('drag') });
    window.addEventListener('pointermove', e => { if (!drag) return; vp.scrollLeft = drag.l - (e.clientX - drag.x); vp.scrollTop = drag.t - (e.clientY - drag.y) });
    window.addEventListener('pointerup', () => { drag = null; vp.classList.remove('drag') });
    if (el._ro) el._ro.disconnect();
    let lastW = vp.clientWidth;
    el._ro = new ResizeObserver(() => { if (Math.abs(vp.clientWidth - lastW) > 4) { lastW = vp.clientWidth; fit(true) } });
    el._ro.observe(vp);
    stage.querySelectorAll('img').forEach(i => { if (!i.complete) i.addEventListener('load', () => { clearTimeout(el._t); el._t = setTimeout(() => fit(true), 120) }, { once: true }) });
    return { focusMe: () => focus(stage.querySelector('.bb.me .bbi'), true) };
  }
  window.ZDMAP = { renderMap };
})();
