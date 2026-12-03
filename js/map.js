// Zinsdorf – 3D-Landschaftskarte: eine geneigte Bodenplatte mit Straße und Parzellen,
// darauf stehen Gebäude, Figuren und Bäume aufrecht ("Aufsteller").
(function () {
  const { esc, figureFor, FULL } = window.ZDV;
  const STREETS = ['Zinsstraße', 'Sparweg', 'Prozentallee', 'Kapitalring', 'Münzgasse', 'Guthabenweg', 'Faktorstraße', 'Bankplatz'];
  const TILT = 54;                       // Neigung der Landschaft in Grad
  const W0 = 1000, M = 150;              // Breite des Dorfes, Rand für die Landschaft (Entwurfseinheiten)

  // kleiner Zufallsgenerator mit festem Startwert -> Bäume stehen immer gleich
  const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const tree = (kind, s, hue) => kind === 'pine'
    ? `<svg viewBox="0 0 60 100" width="${s * 0.6}" height="${s}"><rect x="26" y="78" width="8" height="20" fill="#7a4a1e"/><polygon points="30,4 52,44 8,44" fill="hsl(${hue},45%,30%)"/><polygon points="30,22 56,66 4,66" fill="hsl(${hue},45%,34%)"/><polygon points="30,40 58,84 2,84" fill="hsl(${hue},45%,38%)"/><polygon points="30,4 38,18 30,16" fill="rgba(255,255,255,.25)"/></svg>`
    : `<svg viewBox="0 0 80 100" width="${s * 0.8}" height="${s}"><rect x="35" y="62" width="10" height="36" rx="3" fill="#86552a"/><circle cx="26" cy="52" r="20" fill="hsl(${hue},48%,36%)"/><circle cx="54" cy="52" r="20" fill="hsl(${hue},48%,36%)"/><circle cx="40" cy="34" r="26" fill="hsl(${hue},50%,42%)"/><circle cx="32" cy="26" r="9" fill="rgba(255,255,255,.18)"/></svg>`;

  function layout(n) {
    const per = 4, lane = 54, gap = 18;
    const pw = (W0 - 2 * lane - (per - 1) * gap) / per, ph = pw * 0.78;
    const road = 58, between = 30, top = 70;
    const blocks = Math.max(1, Math.ceil(n / (per * 2)));
    const blockH = ph * 2 + road + 24;
    const plazaH = 250;
    const H = top + blocks * blockH + (blocks - 1) * between + 50 + plazaH + 40;
    return { per, lane, gap, pw, ph, road, between, top, blocks, blockH, plazaH, H };
  }

  function build(v, meNick) {
    const plots = v.plots || [], L = layout(plots.length);
    const { per, lane, gap, pw, ph, road, between, top, blocks, blockH, plazaH } = L;
    const GW = W0 + 2 * M, GH = L.H + 2 * M;
    const X = x => x + M, Y = y => y + M;
    const roadY = k => top + k * (blockH + between) + 12 + ph + road / 2;
    const xL = lane / 2, xR = W0 - lane / 2;
    let flat = '';
    const up = [];                               // [y, html] -> nach Tiefe sortiert
    const stand = (x, y, w, html, cls = '') => up.push([y, `<div class="bb ${cls}" style="left:${X(x) - w / 2}px;top:${Y(y)}px;width:${w}px">${html}</div>`]);

    // Objekte eines Grundstücks einzeln an ihren Platz stellen: [x-Anteil, y-Anteil, Breiten-Anteil]
    const SPOT = {
      zaun: [0.62, 0.3, 0.5], tierstall: [0.22, 0.44, 0.36], brunnen: [0.86, 0.44, 0.26],
      steinhaus: [0.6, 0.72, 0.58], holzhuette: [0.6, 0.72, 0.56], zelt: [0.6, 0.72, 0.52],
      garten: [0.14, 0.74, 0.27], laterne: [0.94, 0.78, 0.1],
      rucksack: [0.53, 0.99, 0.11], rechner: [0.63, 0.99, 0.09], geldsack: [0.73, 0.99, 0.12], truhe: [0.85, 0.99, 0.16], pokal: [0.96, 0.99, 0.1]
    };
    const BUILD = ['steinhaus', 'holzhuette', 'zelt'];
    function lotStands(p, x, y, pw, ph, mine) {
      const items = p.items || [], house = BUILD.find(b => items.includes(b));
      for (const id of Object.keys(SPOT)) {
        if (!items.includes(id) || (BUILD.includes(id) && id !== house)) continue;
        const [fx, fy, fw] = SPOT[id];
        stand(x + pw * fx, y + ph * fy, pw * fw, `<img src="img/artikel/${id}.png" alt="">`);
      }
      const fig = figureFor(p.nickname), full = FULL.includes(fig);
      const fs = Math.min(15, 150 / Math.max(1, String(p.nickname).length));
      stand(x + pw * 0.25, y + ph * 1.0, pw * 0.5,
        `<div class="figgrp"><img class="${full ? 'full' : ''}" src="img/figuren/${fig}.png" alt=""><div class="sign ${items.includes('goldschild') ? 'gold' : ''}" style="font-size:${fs}px"><small>Grundstück von</small>${esc(p.nickname)}</div></div>`, mine ? 'me' : '');
    }

    // ---- Landschaft: Fluss, Teich, Felder
    const river = `M ${GW - 70} -20 C ${GW - 20} ${GH * 0.25}, ${GW - 120} ${GH * 0.45}, ${GW - 60} ${GH * 0.65} S ${GW - 40} ${GH * 0.9}, ${GW - 90} ${GH + 20}`;
    flat += `<svg class="land" width="${GW}" height="${GH}" viewBox="0 0 ${GW} ${GH}">
      <path d="${river}" fill="none" stroke="#4f9fcc" stroke-width="50" stroke-linecap="round"/>
      <path d="${river}" fill="none" stroke="#8fd0f0" stroke-width="12" stroke-dasharray="40 60" stroke-linecap="round" opacity=".7"/>
      <ellipse cx="${M * 0.5}" cy="${GH - M * 0.8}" rx="72" ry="50" fill="#4f9fcc"/><ellipse cx="${M * 0.5 - 14}" cy="${GH - M * 0.8 - 12}" rx="30" ry="14" fill="#8fd0f0" opacity=".6"/>
      ${[[24, 40, '#b98a4e'], [GW - 330, 24, '#d9c35a']].map(([fx, fy, c]) => `<g transform="translate(${fx},${fy})">${Array.from({ length: 6 }, (_, j) => `<rect x="${j * 22}" y="0" width="18" height="86" rx="4" fill="${c}" opacity=".9"/>`).join('')}</g>`).join('')}
    </svg>`;

    // ---- Straße (flach auf dem Boden)
    let d = `M ${X(-M)} ${Y(roadY(0))}`;
    for (let k = 0; k < blocks; k++) {
      const ry = roadY(k), rtl = k % 2 === 1, xe = rtl ? xL : xR;
      const ny = k < blocks - 1 ? roadY(k + 1) : top + blocks * blockH + (blocks - 1) * between + 50 + plazaH / 2;
      d += ` L ${X(xe)} ${Y(ry)} L ${X(xe)} ${Y(ny)}`;
    }
    const plazaTop = top + blocks * blockH + (blocks - 1) * between + 50;
    const px0 = lane + 20, px1 = W0 - lane - 20, endLeft = blocks % 2 === 0;
    d += ` L ${X(endLeft ? px0 + 30 : px1 - 30)} ${Y(plazaTop + plazaH / 2)}`;
    flat += `<svg class="roads" width="${GW}" height="${GH}" viewBox="0 0 ${GW} ${GH}">
      <path d="${d}" fill="none" stroke="#cdbf9c" stroke-width="${road + 14}" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="${d}" fill="none" stroke="#666b70" stroke-width="${road}" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="${d}" fill="none" stroke="#f4f4f0" stroke-width="3" stroke-dasharray="18 14" stroke-linejoin="round"/></svg>`;

    // ---- Parzellen + Aufsteller
    for (let k = 0; k < blocks; k++) {
      const ry = roadY(k), rtl = k % 2 === 1, street = STREETS[k % STREETS.length];
      for (let side = 0; side < 2; side++) for (let j = 0; j < per; j++) {
        const col = rtl ? per - 1 - j : j, x = lane + col * (pw + gap);
        const y = side === 0 ? ry - road / 2 - 12 - ph : ry + road / 2 + 12;
        const idx = k * per * 2 + j * 2 + side, p = plots[idx], num = idx + 1;
        const mine = !!(p && meNick && p.nickname.toLowerCase() === meNick.toLowerCase());
        flat += `<div class="lot ${p ? '' : 'free'} ${mine ? 'mine' : ''}" style="left:${X(x)}px;top:${Y(y)}px;width:${pw}px;height:${ph}px">${p ? '' : '<span>Bauland</span>'}</div>`;
        if (p) lotStands(p, x, y, pw, ph, mine);
        stand(x + pw - 16, y + (side === 0 ? ph - 6 : 24), 34, `<span class="hno" title="${esc(street)} ${num}">${num}</span>`, 'tiny');
      }
      const sx = rtl ? xR - 120 : xL + 110;
      stand(sx, ry + road / 2 + 6, 150, `<div class="street">${esc(street)}</div>`, 'tiny');
    }
    stand(-M + 70, roadY(0) - road / 2 - 4, 140, `<div class="town-sign">Zinsdorf</div><div class="post"></div>`, 'tiny');

    // ---- Marktplatz am Ende der Straße
    const pct = Math.min(100, Math.round(100 * v.class_earned / Math.max(1, v.goal))), done = pct >= 100;
    flat += `<div class="square ${done ? 'done' : ''}" style="left:${X(px0)}px;top:${Y(plazaTop)}px;width:${px1 - px0}px;height:${plazaH}px"></div>`;
    const cx = (px0 + px1) / 2, by = plazaTop + plazaH * 0.62;
    if (done) {
      stand(cx, by, 200, '<img src="img/artikel/brunnen.png" alt="">');
      stand(cx - 240, by + 20, 60, '<img src="img/artikel/laterne.png" alt="">'); stand(cx + 240, by + 20, 60, '<img src="img/artikel/laterne.png" alt="">');
      stand(px0 + 90, plazaTop + plazaH - 20, 150, '<img src="img/artikel/garten.png" alt="">'); stand(px1 - 90, plazaTop + plazaH - 20, 150, '<img src="img/artikel/garten.png" alt="">');
    } else {
      stand(cx, plazaTop + 40, px1 - px0 - 80, '<div class="barrier"></div>', 'tiny');
    }
    stand(cx, plazaTop + plazaH - 24, 380, `<div class="plaza-sign"><b>${esc(v.goal_name)}</b><br>${done ? 'Gemeinsam geschafft!' : `Baustelle – ${pct} % finanziert`}<div class="progress"><span style="width:${pct}%"></span></div><small>${v.class_earned} von ${v.goal} Münzen</small></div>`, 'tiny');

    // ---- Wald und Bäume im Randbereich
    const r = rng(7);
    for (let i = 0; i < 80; i++) {
      const edge = r();
      let x, y;
      if (edge < 0.34) { x = -M + 14 + r() * (M - 44); y = -M + 20 + r() * (GH - 60) }      // links
      else if (edge < 0.62) { x = W0 + 14 + r() * (M - 130); y = -M + 20 + r() * (GH - 60) } // rechts, vor dem Fluss
      else { x = -M + 20 + r() * (GW - 40); y = -M + 20 + r() * (M - 50) }                   // hinten
      if (Math.abs(y - roadY(0)) < 70 && x < 30) continue;                                   // Ortseingang frei
      if (x < 60 && y > L.H - 60) continue;                                                  // Teich frei
      const s = 56 + r() * 50;
      stand(x, y, s, tree(r() < 0.45 ? 'pine' : 'leaf', s, 95 + Math.round(r() * 40)), 'tree');
    }
    up.sort((a, b) => a[0] - b[0]);
    return { GW, GH, html: `<div class="ground" style="width:${GW}px;height:${GH}px">${flat}${up.map(u => u[1]).join('')}</div>` };
  }

  function renderMap(el, v, meNick) {
    el.classList.add('world');
    el.innerHTML = `<div class="sky"><svg viewBox="0 0 1000 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 120 L0 70 L90 30 L170 75 L260 20 L360 80 L450 40 L540 85 L640 25 L740 70 L830 35 L920 72 L1000 50 L1000 120Z" fill="#a9bfd0"/><path d="M0 120 L0 92 L120 60 L230 96 L340 66 L470 100 L590 62 L700 98 L820 70 L1000 92 L1000 120Z" fill="#7fa58a"/></svg></div>
      <div class="zoom"><button type="button" class="small" data-z="-1" aria-label="Verkleinern">−</button><button type="button" class="small" data-z="1" aria-label="Vergrößern">+</button></div>
      <div class="viewport"><div class="stage"></div></div>`;
    const vp = el.querySelector('.viewport'), stage = el.querySelector('.stage');
    const { GW, html } = build(v, meNick);
    stage.innerHTML = html;
    const ground = stage.querySelector('.ground');
    stage.querySelectorAll('.bb').forEach(b => b.style.transform = `translate(0,-100%) rotateX(-${TILT}deg)`);
    let zoom = vp.clientWidth < 600 ? 2.5 : 1;
    const fit = () => {
      const W = vp.clientWidth; if (!W) return;
      const s = (W / GW) * zoom;
      ground.style.transform = `scale(${s}) rotateX(${TILT}deg)`;
      stage.style.height = 'auto';
      const base = stage.getBoundingClientRect();
      let minT = Infinity, maxB = -Infinity;
      for (const n of [ground, ...stage.querySelectorAll('.bb')]) { const rc = n.getBoundingClientRect(); if (rc.width) { minT = Math.min(minT, rc.top); maxB = Math.max(maxB, rc.bottom) } }
      const g = ground.getBoundingClientRect();
      const dy = base.top - minT + 4, dx = base.left - g.left;
      ground.style.transform = `translate(${dx}px,${dy}px) scale(${s}) rotateX(${TILT}deg)`;
      stage.style.height = Math.ceil(maxB - minT + 8) + 'px';
      stage.style.width = Math.ceil(Math.max(W, g.width)) + 'px';
    };
    fit();
    el.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { zoom = Math.min(3, Math.max(1, zoom + (+b.dataset.z) * 0.5)); fit() });
    if (el._ro) el._ro.disconnect();
    let lastW = vp.clientWidth;
    el._ro = new ResizeObserver(() => { if (Math.abs(vp.clientWidth - lastW) > 4) { lastW = vp.clientWidth; fit() } });
    el._ro.observe(vp);
    stage.querySelectorAll('img').forEach(i => { if (!i.complete) i.addEventListener('load', () => { clearTimeout(el._t); el._t = setTimeout(fit, 80) }, { once: true }) });
  }
  window.ZDMAP = { renderMap };
})();
