// Zinsdorf – Lageplan: Grundstücke entlang einer Straße, die sich durchs Dorf schlängelt.
(function () {
  const { plotHTML, esc } = window.ZDV;
  const STREETS = ['Zinsstraße', 'Sparweg', 'Prozentallee', 'Kapitalring', 'Münzgasse', 'Guthabenweg', 'Faktorstraße', 'Bankplatz'];

  function renderMap(el, v, meNick) {
    const plots = v.plots || [];
    const draw = () => {
      const W = el.clientWidth; if (!W) return;
      const per = W >= 900 ? 4 : W >= 560 ? 3 : 2;          // Grundstücke pro Straßenseite
      const lane = Math.max(34, Math.round(W * 0.05));        // seitlicher Platz für die Kurven
      const gap = Math.round(W * 0.012) + 6;
      const pw = (W - 2 * lane - (per - 1) * gap) / per, ph = pw * 0.9;
      const road = Math.max(34, Math.round(pw * 0.2));
      const between = Math.round(road * 0.9);
      const perBlock = per * 2, blocks = Math.max(1, Math.ceil(plots.length / perBlock));
      const blockH = ph * 2 + road + 2 * 10;
      const top = 54;                                         // Platz für das Ortsschild
      const plazaH = Math.max(ph * 1.05, 170);
      const H = top + blocks * blockH + (blocks - 1) * between + 40 + plazaH + 24;
      const roadY = k => top + k * (blockH + between) + 10 + ph + road / 2;
      const xL = lane / 2, xR = W - lane / 2;

      let html = '', n = 0;
      for (let k = 0; k < blocks; k++) {
        const ry = roadY(k), rtl = k % 2 === 1;
        for (let side = 0; side < 2; side++) {
          for (let j = 0; j < per; j++) {
            const col = rtl ? per - 1 - j : j;
            const x = lane + col * (pw + gap);
            const y = side === 0 ? ry - road / 2 - 10 - ph : ry + road / 2 + 10;
            const idx = k * perBlock + j * 2 + side;          // abwechselnd links/rechts der Straße
            const p = plots[idx];
            const num = k * perBlock + j * 2 + side + 1;
            const street = STREETS[k % STREETS.length];
            html += `<div class="parcel ${side ? 'south' : 'north'}" style="left:${x}px;top:${y}px;width:${pw}px;height:${ph}px">` +
              (p ? plotHTML(p, { me: meNick && p.nickname.toLowerCase() === meNick.toLowerCase(), map: true })
                 : `<div class="plot map free"><div class="empty">Bauland<br><small>frei</small></div></div>`) +
              `<span class="hno" title="${esc(street)} ${num}">${num}</span></div>`;
          }
        }
        const sx = rtl ? xR - lane - Math.min(170, pw) : xL + lane * 0.6;
        html += `<div class="street" style="left:${sx}px;top:${ry - 11}px">${esc(STREETS[k % STREETS.length])}</div>`;
      }
      // Straße als ein durchgehender Pfad
      let d = `M 0 ${roadY(0)}`;
      for (let k = 0; k < blocks; k++) {
        const ry = roadY(k), rtl = k % 2 === 1;
        d += ` L ${rtl ? xL : xR} ${ry}`;
        const nextY = k < blocks - 1 ? roadY(k + 1) : top + blocks * blockH + (blocks - 1) * between + 40 + plazaH / 2;
        d += ` L ${rtl ? xL : xR} ${nextY}`;
      }
      const endLeft = blocks % 2 === 0;
      const plazaTop = top + blocks * blockH + (blocks - 1) * between + 40;
      const px0 = lane + 10, px1 = W - lane - 10;
      d += ` L ${endLeft ? px0 + 20 : px1 - 20} ${plazaTop + plazaH / 2}`;
      const svg = `<svg class="roads" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">
        <path d="${d}" fill="none" stroke="#d9cfb4" stroke-width="${road + 10}" stroke-linejoin="round" stroke-linecap="round"/>
        <path d="${d}" fill="none" stroke="#6f7478" stroke-width="${road}" stroke-linejoin="round" stroke-linecap="round"/>
        <path d="${d}" fill="none" stroke="#f4f4f0" stroke-width="2.5" stroke-dasharray="14 12" stroke-linejoin="round"/>
      </svg>`;
      // Marktplatz am Ende der Straße
      const pct = Math.min(100, Math.round(100 * v.class_earned / Math.max(1, v.goal)));
      const done = pct >= 100;
      const plaza = `<div class="plaza ${done ? 'done' : ''}" style="left:${px0}px;top:${plazaTop}px;width:${px1 - px0}px;height:${plazaH}px">
        ${done ? `<img src="img/artikel/brunnen.png" alt="" style="left:41%;bottom:22%;width:18%"><img src="img/artikel/laterne.png" alt="" style="left:28%;bottom:18%;width:6%"><img src="img/artikel/laterne.png" alt="" style="left:66%;bottom:18%;width:6%"><img src="img/artikel/garten.png" alt="" style="left:10%;bottom:10%;width:14%"><img src="img/artikel/garten.png" alt="" style="left:76%;bottom:10%;width:14%">` : ''}
        <div class="plaza-sign"><b>${esc(v.goal_name)}</b><br>${done ? 'Gemeinsam geschafft!' : `Baustelle – ${pct} % finanziert`}
        <div class="progress" style="margin-top:6px"><span style="width:${pct}%"></span></div><small>${v.class_earned} von ${v.goal} Münzen</small></div></div>`;
      const entry = `<div class="town-sign" style="left:${lane}px;top:12px">Zinsdorf</div>`;
      el.style.height = H + 'px';
      el.innerHTML = svg + entry + html + plaza;
    };
    draw();
    if (el._ro) el._ro.disconnect();
    let lastW = el.clientWidth;
    el._ro = new ResizeObserver(() => { if (Math.abs(el.clientWidth - lastW) > 4) { lastW = el.clientWidth; draw() } });
    el._ro.observe(el);
  }
  window.ZDMAP = { renderMap };
})();
