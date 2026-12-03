// Zinsdorf – isometrische Stadtkarte im Stil von Städtebau-Spielen.
// Bodenplatte: rotateX(60) rotateZ(45) -> Rautenperspektive (2:1).
// Gebäude, Figuren, Bäume und Parkgeräte stehen als aufrechte Aufsteller darauf.
(function () {
  const { esc, figureFor, FULL } = window.ZDV;
  const TX = 60, TZ = 45;
  const LOT = 240, GAP = 12, SW = 22, R = 74, M = 360;   // Grundstück, Abstand, Gehweg, Straße, Landschaftsrand
  const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // ---------- kleine Zeichnungen (SVG) ----------
  const IMG = n => `<img src="img/dorf/${n}.png" alt="">`;
  const LEAF = ['baum_laub', 'baum_rund', 'baum_kirsche', 'baum_apfel', 'birke', 'baum_laub', 'baum_rund'];
  const tree = (kind, s, hue) => kind === 'pine' ? IMG('tanne') : kind === 'round' ? IMG(hue % 3 === 0 ? 'busch_bluete' : hue % 3 === 1 ? 'busch' : 'birke') : IMG(LEAF[hue % LEAF.length]);
  const ART = {
    bench: `<svg viewBox="0 0 100 50"><ellipse cx="50" cy="47" rx="44" ry="3" fill="rgba(0,0,0,.18)"/><rect x="12" y="30" width="5" height="16" fill="#444"/><rect x="83" y="30" width="5" height="16" fill="#444"/><rect x="6" y="26" width="88" height="7" rx="2" fill="#b5723a"/><rect x="6" y="8" width="88" height="6" rx="2" fill="#c98a4b"/><rect x="6" y="16" width="88" height="6" rx="2" fill="#b5723a"/><rect x="12" y="6" width="4" height="22" fill="#444"/><rect x="84" y="6" width="4" height="22" fill="#444"/></svg>`,
    swing: `<svg viewBox="0 0 120 100"><ellipse cx="60" cy="96" rx="52" ry="4" fill="rgba(0,0,0,.18)"/><line x1="10" y1="96" x2="26" y2="8" stroke="#d9452f" stroke-width="6"/><line x1="42" y1="96" x2="26" y2="8" stroke="#d9452f" stroke-width="6"/><line x1="78" y1="96" x2="94" y2="8" stroke="#d9452f" stroke-width="6"/><line x1="110" y1="96" x2="94" y2="8" stroke="#d9452f" stroke-width="6"/><rect x="20" y="4" width="80" height="8" rx="3" fill="#2f74b8"/><line x1="46" y1="12" x2="46" y2="70" stroke="#555" stroke-width="2"/><line x1="62" y1="12" x2="62" y2="70" stroke="#555" stroke-width="2"/><rect x="40" y="68" width="28" height="6" rx="2" fill="#f2b632"/><line x1="72" y1="12" x2="76" y2="64" stroke="#555" stroke-width="2"/><line x1="86" y1="12" x2="88" y2="64" stroke="#555" stroke-width="2"/><rect x="70" y="62" width="22" height="6" rx="2" fill="#3fb46a"/></svg>`,
    slide: `<svg viewBox="0 0 120 100"><ellipse cx="60" cy="96" rx="54" ry="4" fill="rgba(0,0,0,.18)"/><rect x="14" y="20" width="5" height="76" fill="#777"/><rect x="34" y="20" width="5" height="76" fill="#777"/>${[30, 44, 58, 72, 86].map(y => `<rect x="14" y="${y}" width="25" height="4" fill="#999"/>`).join('')}<rect x="10" y="14" width="34" height="10" rx="3" fill="#2f74b8"/><path d="M40 16 C 70 20, 80 70, 116 92 L 108 98 C 72 76, 62 30, 40 26 Z" fill="#f2b632" stroke="#c98a0f" stroke-width="2"/></svg>`,
    goal: `<svg viewBox="0 0 120 70"><ellipse cx="60" cy="67" rx="54" ry="3" fill="rgba(0,0,0,.15)"/><g stroke="#ccc" stroke-width="1">${Array.from({ length: 11 }, (_, i) => `<line x1="${10 + i * 10}" y1="8" x2="${10 + i * 10}" y2="64"/>`).join('')}${Array.from({ length: 6 }, (_, i) => `<line x1="8" y1="${12 + i * 10}" x2="112" y2="${12 + i * 10}"/>`).join('')}</g><path d="M8 66 V6 H112 V66" fill="none" stroke="#fff" stroke-width="6"/><path d="M8 66 V6 H112 V66" fill="none" stroke="#bbb" stroke-width="1"/></svg>`,
    duck: `<svg viewBox="0 0 40 30"><ellipse cx="20" cy="22" rx="14" ry="7" fill="#fff" stroke="#999"/><circle cx="29" cy="12" r="6" fill="#2e8b57"/><polygon points="34,12 40,14 34,16" fill="#f2a33a"/><circle cx="30" cy="11" r="1.2" fill="#111"/></svg>`,
    picnic: `<svg viewBox="0 0 120 60"><ellipse cx="60" cy="57" rx="54" ry="3" fill="rgba(0,0,0,.18)"/><rect x="10" y="38" width="100" height="6" rx="2" fill="#b5723a"/><rect x="22" y="18" width="76" height="8" rx="2" fill="#c98a4b"/><line x1="34" y1="26" x2="22" y2="56" stroke="#8b5a2b" stroke-width="5"/><line x1="86" y1="26" x2="98" y2="56" stroke="#8b5a2b" stroke-width="5"/><rect x="40" y="10" width="40" height="8" rx="2" fill="#e05a4f"/><rect x="44" y="10" width="6" height="8" fill="#fff"/><rect x="58" y="10" width="6" height="8" fill="#fff"/><rect x="72" y="10" width="6" height="8" fill="#fff"/></svg>`,
    kiosk: `<svg viewBox="0 0 100 110"><ellipse cx="50" cy="106" rx="44" ry="4" fill="rgba(0,0,0,.18)"/><rect x="14" y="50" width="72" height="56" fill="#fff4dc" stroke="#b5723a" stroke-width="2"/><rect x="24" y="60" width="52" height="22" fill="#bfe3f5" stroke="#7a4a1e"/>${Array.from({ length: 6 }, (_, i) => `<path d="M${8 + i * 14} 34 h14 v14 q-7 8 -14 0 z" fill="${i % 2 ? '#fff' : '#e8452c'}"/>`).join('')}<rect x="6" y="30" width="88" height="6" fill="#c0392b"/><circle cx="50" cy="16" r="12" fill="#f7c6d9"/><polygon points="42,22 58,22 50,40" fill="#e3a54b"/><text x="50" y="98" text-anchor="middle" font-family="Rubik,sans-serif" font-weight="800" font-size="11" fill="#7a4a1e">EIS</text></svg>`,
    fountain: `<svg viewBox="0 0 120 90"><ellipse cx="60" cy="74" rx="56" ry="14" fill="#a89a76"/><ellipse cx="60" cy="70" rx="50" ry="11" fill="#5fb7e6"/><rect x="54" y="30" width="12" height="40" fill="#c7c2b4"/><ellipse cx="60" cy="30" rx="20" ry="5" fill="#c7c2b4"/><path d="M60 28 C 50 6, 40 10, 34 30 M60 28 C 70 6, 80 10, 86 30 M60 28 V 4" stroke="#8fd3ff" stroke-width="3" fill="none"/></svg>`,
    lamp: `<svg viewBox="0 0 30 110"><ellipse cx="15" cy="107" rx="9" ry="3" fill="rgba(0,0,0,.2)"/><rect x="13" y="20" width="4" height="86" fill="#3d4a55"/><rect x="9" y="102" width="12" height="5" fill="#3d4a55"/><path d="M5 20 h20 l-4 -12 h-12 z" fill="#3d4a55"/><rect x="9" y="12" width="12" height="8" fill="#ffe27a"/></svg>`,
    car: k => CAR.replace(/TOP/g, CARPAL[k % CARPAL.length][0]).replace(/FRONT/g, CARPAL[k % CARPAL.length][1]).replace(/SIDE/g, CARPAL[k % CARPAL.length][2]),
    flag: `<svg viewBox="0 0 40 100"><rect x="6" y="6" width="3" height="92" fill="#666"/><path d="M9 8 h26 l-6 9 l6 9 h-26 z" fill="#2f74b8"/></svg>`
  };
  const CAR = "<svg viewBox=\"0 0 130 112\"><ellipse cx=\"63.0\" cy=\"82.5\" rx=\"52\" ry=\"20\" fill=\"rgba(0,0,0,.25)\"/><polygon points=\"20.0,71.0 80.0,101.0 80.0,86.0 20.0,56.0\" fill=\"SIDE\"/><polygon points=\"106.0,88.0 80.0,101.0 80.0,86.0 106.0,73.0\" fill=\"FRONT\"/><polygon points=\"46.0,43.0 106.0,73.0 80.0,86.0 20.0,56.0\" fill=\"TOP\"/><polygon points=\"35.8,61.3 65.8,76.3 63.2,61.0 41.6,50.2\" fill=\"#2d4a63\"/><polygon points=\"86.6,65.9 65.8,76.3 63.2,61.0 82.0,51.6\" fill=\"#7fb6da\"/><polygon points=\"60.4,40.8 82.0,51.6 63.2,61.0 41.6,50.2\" fill=\"TOP\"/><line x1=\"52.6\" y1=\"69.7\" x2=\"53.0\" y2=\"55.9\" stroke=\"SIDE\" stroke-width=\"2.5\"/><ellipse cx=\"32.0\" cy=\"74.0\" rx=\"7\" ry=\"8\" fill=\"#1c1c1c\"/><ellipse cx=\"32.0\" cy=\"74.0\" rx=\"3\" ry=\"3.5\" fill=\"#9a9a9a\"/><ellipse cx=\"68.0\" cy=\"92.0\" rx=\"7\" ry=\"8\" fill=\"#1c1c1c\"/><ellipse cx=\"68.0\" cy=\"92.0\" rx=\"3\" ry=\"3.5\" fill=\"#9a9a9a\"/><ellipse cx=\"100.8\" cy=\"82.3\" rx=\"3\" ry=\"2.2\" fill=\"#fff6c4\"/><ellipse cx=\"85.2\" cy=\"90.2\" rx=\"3\" ry=\"2.2\" fill=\"#fff6c4\"/><line x1=\"49.0\" y1=\"44.5\" x2=\"103.0\" y2=\"71.5\" stroke=\"rgba(255,255,255,.45)\" stroke-width=\"2\"/></svg>";
  const CARPAL = [['#f05a45','#d6402d','#a92d1f'],['#4a90d9','#2f74b8','#22568a'],['#ffd451','#f0b429','#c08a12'],['#5cc97a','#3fae5f','#2b8346'],['#f4f4f4','#d9d9d9','#b5b5b5'],['#9b7ef0','#7b5be0','#5a3fb3'],['#56606a','#3e464e','#2a3036']];
  ART.bench = IMG('bank'); ART.swing = IMG('schaukel'); ART.slide = IMG('spielturm'); ART.kiosk = IMG('eiswagen'); ART.lamp = IMG('laterne');
  const crane = IMG('kran'); const crane_old = `<svg viewBox="0 0 120 170" width="100%"><rect x="50" y="20" width="12" height="148" fill="#f2b632" stroke="#8a5a00" stroke-width="2"/>${Array.from({ length: 12 }, (_, i) => `<line x1="50" y1="${24 + i * 12}" x2="62" y2="${36 + i * 12}" stroke="#8a5a00" stroke-width="1.5"/>`).join('')}<rect x="4" y="14" width="114" height="10" fill="#f2b632" stroke="#8a5a00" stroke-width="2"/><rect x="58" y="4" width="10" height="12" fill="#e8452c"/><line x1="18" y1="24" x2="18" y2="80" stroke="#444" stroke-width="2"/><rect x="10" y="80" width="16" height="12" fill="#c98a4b" stroke="#6b3b12"/><rect x="98" y="24" width="16" height="16" fill="#777"/><rect x="40" y="160" width="32" height="10" fill="#666"/></svg>`;

  // ---------- Stadtplan ----------
  // Spaltenbreiten und Zeilenhöhen in Grundstücken: so entstehen unterschiedlich große Blöcke
  const COLW = [2, 1, 3, 1, 2, 3, 1, 2], ROWH = [2, 1, 2, 1, 2, 1, 2, 1, 2];
  const PARKS = ['spielplatz', 'teich', 'sport', 'bach', 'blumen', 'picknick'];
  const lotsIn = cell => Math.min(3, cell.w);           // höchstens 3 Grundstücke nebeneinander
  function plan(n) {
    for (let size = 0; size < 12; size++) {
      const cols = 4 + Math.ceil(size / 2), rows = 3 + Math.floor(size / 2);
      for (let seed = 1; seed < 40; seed++) {
        const r = rng(seed * 97 + size);
        const cells = [];
        for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
          const edge = y === 0 || x === 0 || y === rows - 1 || x === cols - 1, corner = (y === 0 || y === rows - 1) && (x === 0 || x === cols - 1);
          cells.push({ r: y, c: x, w: COLW[x % COLW.length], h: ROWH[y % ROWH.length], type: (y + x) % 2 === 0 ? 'lots' : 'park', void: corner ? r() < 0.75 : edge ? r() < 0.35 : false });
        }
        // zusammenhängend? (Breitensuche über bebaute Felder)
        const live = cells.filter(c => !c.void); if (!live.length) continue;
        const key = c => c.r * cols + c.c, seen = new Set([key(live[0])]), q = [live[0]];
        while (q.length) { const c = q.pop(); for (const [dy, dx] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nb = cells.find(o => o.r === c.r + dy && o.c === c.c + dx && !o.void); if (nb && !seen.has(key(nb))) { seen.add(key(nb)); q.push(nb) } } }
        if (seen.size !== live.length) continue;
        const parks = live.filter(c => c.type === 'park'); if (!parks.length) continue;
        const mr = (rows - 1) / 2, mc = (cols - 1) / 2;
        parks.sort((a, b) => (Math.abs(a.r - mr) + Math.abs(a.c - mc)) - (Math.abs(b.r - mr) + Math.abs(b.c - mc)) || b.w * b.h - a.w * a.h)[0].type = 'plaza';
        const cap = live.filter(c => c.type === 'lots').reduce((a, c) => a + lotsIn(c), 0);
        if (cap >= n) return { cols, rows, cells };
      }
    }
  }

  function build(v, meNick) {
    const plots = v.plots || [];
    const P = plan(plots.length);
    const bw = c => COLW[c % COLW.length] * LOT + (COLW[c % COLW.length] - 1) * GAP + 2 * SW, bh = r => ROWH[r % ROWH.length] * LOT + (ROWH[r % ROWH.length] - 1) * GAP + 2 * SW;
    const colX = [R], rowY = [R];
    for (let c = 0; c < P.cols; c++) colX.push(colX[c] + bw(c) + R);
    for (let r = 0; r < P.rows; r++) rowY.push(rowY[r] + bh(r) + R);
    const TW = colX[P.cols], TH = rowY[P.rows];
    const GW = TW + 2 * M, GH = TH + 2 * M;
    const X = x => x + M, Y = y => y + M;
    let flat = '';
    const up = [];
    const stand = (x, y, w, html, cls = '', depth) => up.push({ gx: X(x), gy: Y(y), w, html, cls, d: depth ?? (X(x) + Y(y)) });
    // flaches Bild auf quadratischer Grundfläche (Mitte cx,cy, Kantenlänge d): unten an der vorderen Ecke verankert
    const decal = (cx, cy, d, html) => stand(cx + d / 2, cy + d / 2, d * 1.414, html, 'decal', -1e6 + X(cx) + Y(cy));
    // Baum mit Abstand zu Straßen
    const TREES = ['baum_laub', 'baum_rund', 'baum_kirsche', 'baum_apfel', 'birke', 'tanne'];
    const treeAt = (x, y, kind, s) => stand(x, y, s, IMG(kind), 'tree');
    const r = rng(11);

    // ---- Landschaft: Strand und Meer hinten rechts, Wiesen
    flat += `<svg class="land" width="${GW}" height="${GH}" viewBox="0 0 ${GW} ${GH}">
      <rect x="${GW - M * 0.55}" y="0" width="${M * 0.55}" height="${GH}" fill="#e9d79c"/>
      <path d="M ${GW - M * 0.36} 0 C ${GW - M * 0.5} ${GH * 0.3}, ${GW - M * 0.24} ${GH * 0.55}, ${GW - M * 0.4} ${GH} L ${GW} ${GH} L ${GW} 0 Z" fill="#3fa3d8"/>
      <path d="M ${GW - M * 0.36} 0 C ${GW - M * 0.5} ${GH * 0.3}, ${GW - M * 0.24} ${GH * 0.55}, ${GW - M * 0.4} ${GH}" fill="none" stroke="#bfe9fb" stroke-width="10" stroke-dasharray="34 26"/>
    </svg>`;

    // ---- Straßen: nur rund um bebaute Blöcke -> unregelmäßige Ortsform
    const live = P.cells.filter(c => !c.void);
    let curb = '', asph = '', marks = '', cross = '';
    for (const c of live) {
      const x0 = colX[c.c] - R, y0 = rowY[c.r] - R, w = bw(c.c) + 2 * R, h = bh(c.r) + 2 * R;
      curb += `<rect x="${X(x0) - 14}" y="${Y(y0) - 14}" width="${w + 28}" height="${h + 28}" rx="44"/>`;
      asph += `<rect x="${X(x0)}" y="${Y(y0)}" width="${w}" height="${h}" rx="34"/>`;
      const xl = X(x0 + R / 2), xr = X(x0 + w - R / 2), yt = Y(y0 + R / 2), yb = Y(y0 + h - R / 2);
      marks += `<path d="M${xl + R / 2} ${yt} H${xr - R / 2} M${xl + R / 2} ${yb} H${xr - R / 2} M${xl} ${yt + R / 2} V${yb - R / 2} M${xr} ${yt + R / 2} V${yb - R / 2}"/>`;
      for (const [cx, cy] of [[x0, y0], [x0 + w - R, y0], [x0, y0 + h - R], [x0 + w - R, y0 + h - R]]) {
        for (let k = 0; k < 6; k++) cross += `<rect x="${X(cx) + 6 + k * 11}" y="${Y(cy) + R + 4}" width="7" height="14"/><rect x="${X(cx) + R + 4}" y="${Y(cy) + 6 + k * 11}" width="14" height="7"/>`;
      }
    }
    flat += `<svg class="roads" width="${GW}" height="${GH}" viewBox="0 0 ${GW} ${GH}">
      <g fill="#cfcabd">${curb}</g><g fill="#62676c">${asph}</g>
      <g stroke="#f4f4f0" stroke-width="4" stroke-dasharray="22 18" fill="none">${marks}</g><g fill="#f2f2ee">${cross}</g>
    </svg>`;

    // ---- Blöcke
    let p = 0, num = 0, parkNo = 0;
    const pct = Math.min(100, Math.round(100 * v.class_earned / Math.max(1, v.goal))), done = pct >= 100;
    const plazaCell = P.cells.find(x => x.type === 'plaza');
    for (const cell of P.cells) {
      if (cell.void) {
        const bx = colX[cell.c], by = rowY[cell.r], W = bw(cell.c), H = bh(cell.r);
        const count = Math.floor((H - 140) / 150 + 1) * Math.floor((W - 140) / 150 + 1);
        for (let k = 0; k < count; k++) treeAt(bx + 70 + r() * (W - 140), by + 70 + r() * (H - 140), TREES[Math.floor(r() * TREES.length)], 78 + r() * 50);
        continue;
      }
      const bx = colX[cell.c], by = rowY[cell.r], W = bw(cell.c), H = bh(cell.r);
      const ix = bx + SW, iy = by + SW, iw = W - 2 * SW, ih = H - 2 * SW;
      flat += `<div class="blk" style="left:${X(bx)}px;top:${Y(by)}px;width:${W}px;height:${H}px"></div>`;
      // Laternen an den Blockecken
      for (const [lx, ly] of [[bx + 10, by + 10], [bx + W - 10, by + H - 10], [bx + W - 10, by + 10], [bx + 10, by + H - 10]]) stand(lx, ly, 26, ART.lamp);
      if (r() < 0.45) stand(bx + 34, by + H - 12, 22, IMG(r() < 0.5 ? 'hydrant' : 'muelleimer'));
      if (cell.type === 'plaza') {
        flat += `<div class="square ${done ? 'done' : ''}" style="left:${X(ix)}px;top:${Y(iy)}px;width:${iw}px;height:${ih}px"></div>`;
        const cx = ix + iw / 2, cy = iy + ih / 2;
        if (done) {
          stand(cx, cy, 200, ART.fountain);
          stand(ix + 70, iy + ih - 50, 130, '<img src="img/artikel/garten.png" alt="">'); stand(ix + iw - 50, iy + 70, 130, '<img src="img/artikel/garten.png" alt="">');
          for (const [dx, dy] of [[-0.35, -0.35], [0.35, -0.35], [-0.35, 0.35], [0.35, 0.35]]) stand(cx + dx * iw, cy + dy * ih, 46, '<img src="img/artikel/laterne.png" alt="">');
        } else {
          stand(ix + iw * 0.34, iy + ih * 0.36, 340, crane);
          stand(ix + iw - 40, iy + 30, 60, IMG('wegweiser'));
          const n2 = Math.max(3, Math.round(iw / 90));
          for (let k = 0; k < n2; k++) stand(ix + 40 + k * (iw - 80) / Math.max(1, n2 - 1), iy + ih - 12, 80, '<div class="barrier"></div>');
        }
        stand(cx + iw * 0.12, cy + ih * 0.12, 300, `<div class="goal-sign"><b>${esc(v.goal_name)}</b><span>${done ? 'Fertig!' : `Baustelle · ${pct} %`}</span><div class="bar"><i style="width:${pct}%"></i></div></div>`, 'tag');
        continue;
      }
      if (cell.type === 'park') { park(PARKS[parkNo++ % PARKS.length], ix, iy, iw, ih); continue }
      // Grundstücke: höchstens 3 nebeneinander in der vorderen Reihe, dahinter ein grüner Hinterhof
      const nL = lotsIn(cell), rowTop = iy + ih - LOT, off = (iw - (nL * LOT + (nL - 1) * GAP)) / 2;
      if (ih > LOT + 1 || iw > nL * LOT + (nL - 1) * GAP + 1) {
        flat += `<div class="yard" style="left:${X(ix)}px;top:${Y(iy)}px;width:${iw}px;height:${ih}px"></div>`;
        const yh = ih - LOT - GAP;
        if (yh > 40) {
          for (let hx = ix + 70; hx <= ix + iw - 60; hx += 100) stand(hx, iy + 30, 118, `<div class="flip">${IMG('hecke')}</div>`);
          treeAt(ix + iw - 60, iy + yh * 0.55, TREES[(cell.r + cell.c) % 5], 96);
          const extra = ['hundehuette', 'blumenbeet', 'steinbeet'][(cell.r * 5 + cell.c) % 3];
          if (extra === 'hundehuette') stand(ix + 90, iy + yh * 0.85, 90, IMG(extra)); else decal(ix + 110, iy + yh * 0.6, Math.min(130, yh * 0.8), IMG(extra));
        }
      }
      for (let k = 0; k < nL; k++) {
        const lx = ix + off + k * (LOT + GAP), ly = rowTop;
        const pl = plots[p++]; num++;
        const mine = !!(pl && meNick && pl.nickname.toLowerCase() === meNick.toLowerCase());
        flat += `<div class="lot ${pl ? '' : 'free'} ${mine ? 'mine' : ''}" style="left:${X(lx)}px;top:${Y(ly)}px;width:${LOT}px;height:${LOT}px"><b>${num}</b>${pl ? '' : '<span>frei</span>'}</div>`;
        if (pl) lotStands(pl, lx, ly, mine);
        else stand(lx + LOT * 0.3, ly + LOT * 0.7, 30, ART.flag);
      }
    }

    function park(kind, x, y, w, h) {
      const cx = x + w / 2, cy = y + h / 2, wide = w >= h, m = Math.min(w, h);
      let g = `<rect width="${w}" height="${h}" rx="16" fill="#62bd44"/>`;
      const path = wide ? `<path d="M0 ${h * 0.72} Q ${w / 2} ${h * 0.55} ${w} ${h * 0.72}" stroke="#e8dcb5" stroke-width="22" fill="none"/>` : `<path d="M${w * 0.72} 0 Q ${w * 0.55} ${h / 2} ${w * 0.72} ${h}" stroke="#e8dcb5" stroke-width="22" fill="none"/>`;
      const P = (fx, fy) => [x + w * fx, y + h * fy];
      if (kind === 'spielplatz') {
        g += path + `<rect x="${w * 0.1}" y="${h * 0.14}" width="${w * 0.8}" height="${h * 0.5}" rx="14" fill="#efd99a" stroke="#c99a5a" stroke-width="5"/>`;
        stand(...P(0.3, 0.46), Math.min(170, w * 0.36), ART.swing); stand(...P(0.72, 0.5), Math.min(170, w * 0.36), ART.slide);
        stand(...P(0.3, 0.9), 96, ART.bench); stand(...P(0.82, 0.9), 26, IMG('muelleimer'));
      } else if (kind === 'teich' || kind === 'bach') {
        const pw = w * 0.62, ph = h * 0.52, px = (w - pw) / 2, py = h * 0.16;
        if (kind === 'teich') {
          g += path + `<ellipse cx="${w / 2}" cy="${py + ph / 2}" rx="${pw / 2 + 10}" ry="${ph / 2 + 10}" fill="#b7a98a"/><ellipse cx="${w / 2}" cy="${py + ph / 2}" rx="${pw / 2}" ry="${ph / 2}" fill="#3d9ed6"/><ellipse cx="${w / 2 - pw * 0.12}" cy="${py + ph * 0.38}" rx="${pw * 0.22}" ry="${ph * 0.12}" fill="#7cc8ef" opacity=".7"/>` +
            [[0.35, 0.6], [0.62, 0.42], [0.55, 0.7]].map(([a, b]) => `<ellipse cx="${px + pw * a}" cy="${py + ph * b}" rx="12" ry="8" fill="#4caf50"/><circle cx="${px + pw * a + 4}" cy="${py + ph * b - 2}" r="3" fill="#f7b6d2"/>`).join('');
          stand(x + w / 2 + pw * 0.12, y + py + ph * 0.62, 70, IMG('enten'));
          stand(x + px + 16, y + py + ph * 0.5, 60, IMG('schilf'));
        } else {
          const d = wide ? `M ${w * 0.08} 0 C ${w * 0.35} ${h * 0.5}, ${w * 0.25} ${h * 0.6}, ${w * 0.6} ${h * 0.62} S ${w * 0.9} ${h * 0.4}, ${w} ${h * 0.45}` : `M 0 ${h * 0.08} C ${w * 0.5} ${h * 0.35}, ${w * 0.6} ${h * 0.25}, ${w * 0.62} ${h * 0.6} S ${w * 0.4} ${h * 0.9}, ${w * 0.45} ${h}`;
          g += path + `<path d="${d}" stroke="#b7a98a" stroke-width="58" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#3d9ed6" stroke-width="44" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#5fb4e4" stroke-width="18" fill="none" stroke-linecap="round" opacity=".55"/>`;
          stand(...(wide ? P(0.6, 0.7) : P(0.7, 0.6)), Math.min(140, m * 0.55), IMG('bruecke'));
          stand(...P(0.18, 0.36), 56, IMG('schilf'));
        }
        stand(...(wide ? P(0.16, 0.92) : P(0.92, 0.16)), 96, ART.bench);
      } else if (kind === 'sport') {
        const fw = w * 0.84, fh = h * 0.66, fx = (w - fw) / 2, fy = (h - fh) / 2;
        g += `<rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" fill="#4fae36"/>${Array.from({ length: 8 }, (_, i) => `<rect x="${fx + i * fw / 8}" y="${fy}" width="${fw / 16}" height="${fh}" fill="rgba(255,255,255,.08)"/>`).join('')}<g stroke="#fff" stroke-width="4" fill="none"><rect x="${fx + 6}" y="${fy + 6}" width="${fw - 12}" height="${fh - 12}"/>${wide ? `<line x1="${w / 2}" y1="${fy + 6}" x2="${w / 2}" y2="${fy + fh - 6}"/>` : `<line x1="${fx + 6}" y1="${h / 2}" x2="${fx + fw - 6}" y2="${h / 2}"/>`}<circle cx="${w / 2}" cy="${h / 2}" r="${Math.min(fw, fh) * 0.14}"/></g>`;
        if (wide) { stand(...P(0.13, 0.5), 66, ART.goal); stand(...P(0.88, 0.5), 66, ART.goal) } else { stand(...P(0.5, 0.18), 76, ART.goal); stand(...P(0.5, 0.84), 76, ART.goal) }
        stand(...P(0.5, 0.97), 96, ART.bench);
      } else if (kind === 'blumen') {
        g += `<path d="M${w / 2} 0 V${h} M0 ${h / 2} H${w}" stroke="#e8dcb5" stroke-width="18"/><circle cx="${w / 2}" cy="${h / 2}" r="${m * 0.2}" fill="#e8dcb5"/>`;
        const q = m * 0.32;
        decal(x + w * 0.25, y + h * 0.25, q, IMG('blumenbeet')); decal(x + w * 0.75, y + h * 0.25, q, IMG('steinbeet'));
        decal(x + w * 0.25, y + h * 0.75, q, IMG('steinbeet')); decal(x + w * 0.75, y + h * 0.75, q, IMG('blumenbeet'));
        stand(cx, cy + 10, Math.min(120, m * 0.36), ART.fountain); stand(...P(0.5, 0.97), 90, ART.bench);
      } else {
        g += path + `<ellipse cx="${w * 0.3}" cy="${h * 0.45}" rx="${w * 0.1}" ry="${h * 0.08}" fill="#e05a4f" opacity=".85"/>`;
        stand(...P(0.3, 0.48), 110, ART.picnic); stand(...P(0.7, 0.4), Math.min(160, m * 0.55), IMG('pavillon')); stand(...P(0.86, 0.9), 110, ART.kiosk); stand(...P(0.08, 0.92), 26, IMG('muelleimer'));
      }
      flat += `<svg class="parkg" style="left:${X(x)}px;top:${Y(y)}px" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${g}</svg>`;
      // ordentliche Baumreihe am hinteren Rand (oben und links), mit Abstand zu den Straßen
      const kind2 = TREES[(Math.round(x + y) / 7 | 0) % TREES.length];
      for (let tx = x + 60; tx <= x + w - 50; tx += 150) treeAt(tx, y + 34, kind2, 96);
      for (let ty = y + 184; ty <= y + h - 70; ty += 150) treeAt(x + 34, ty, kind2, 96);
    }

    function lotStands(pl, x, y, mine) {
      const SPOT = {
        tierstall: [0.2, 0.18, 0.5], zaun: [0.1, 0.62, 0.42], brunnen: [0.8, 0.14, 0.3],
        schloss: [0.52, 0.5, 0.92], bank: [0.52, 0.5, 0.9], villa: [0.52, 0.5, 0.88], steinhaus: [0.5, 0.48, 0.74], holzhuette: [0.5, 0.48, 0.7], zelt: [0.5, 0.48, 0.62],
        garten: [0.14, 0.42, 0.34], laterne: [0.94, 0.36, 0.12],
        pokal: [0.1, 0.68, 0.2], truhe: [0.16, 0.98, 0.27], geldsack: [0.37, 1.0, 0.22], rechner: [0.57, 1.02, 0.2], rucksack: [0.98, 0.64, 0.18]
      };
      const items = pl.items || [], BUILD = window.ZDV.BUILD, house = BUILD.find(b => items.includes(b));
      for (const id of Object.keys(SPOT)) {
        if (!items.includes(id) || (BUILD.includes(id) && id !== house)) continue;
        const [fx, fy, fw] = SPOT[id];
        stand(x + LOT * fx, y + LOT * fy, LOT * fw, `<img src="img/artikel/${id}.png" alt="">`);
      }
      const fig = figureFor(pl.nickname), full = FULL.includes(fig);
      const fs = Math.min(20, 190 / Math.max(1, String(pl.nickname).length));
      stand(x + LOT * 0.84, y + LOT * 0.84, LOT * 0.5,
        `<div class="figgrp"><img class="${full ? 'full' : ''}" src="img/figuren/${fig}.png" alt=""><div class="sign ${items.includes('goldschild') ? 'gold' : ''}" style="font-size:${fs}px">${esc(pl.nickname)}</div></div>`, mine ? 'me' : '');
    }

    // ---- Autos auf den Straßen, in Fahrtrichtung
    const carSpots = [];
    for (let k = 0, tries = 0; k < Math.max(6, Math.round(live.length * 0.7)) && tries < 200; tries++) {
      const c = live[Math.floor(r() * live.length)], x0 = colX[c.c] - R, y0 = rowY[c.r] - R, w = bw(c.c) + 2 * R, h = bh(c.r) + 2 * R;
      const side = Math.floor(r() * 4), t = 0.2 + r() * 0.6, lane = r() < 0.5 ? 0.3 : 0.7;
      const horiz = side < 2;
      const x = horiz ? x0 + w * t : (side === 2 ? x0 : x0 + w - R) + R * lane;
      const y = horiz ? (side === 0 ? y0 : y0 + h - R) + R * lane : y0 + h * t;
      if (carSpots.some(([cx2, cy2]) => Math.hypot(cx2 - x, cy2 - y) < 260)) continue;
      carSpots.push([x, y]); k++;
      const kind = k % 5 === 3 ? 'bus' : k % 2 ? 'auto_rot' : 'auto_blau';
      stand(x, y + 14, kind === 'bus' ? 110 : 84, `<div class="${horiz ? 'flip' : ''}">${IMG(kind)}</div>`);
    }

    // ---- Natürlicher Wald außerhalb des Ortes: lockere, unregelmäßige Gruppen aus gemischten Bäumen
    const inTown = (x, y) => x > -90 && x < TW + 90 && y > -90 && y < TH + 90;
    const centers = [];
    for (let k = 0; k < 11; k++) {
      const side = Math.floor(r() * 3);
      centers.push(side === 0 ? [-M * (0.25 + r() * 0.55), -M * 0.6 + r() * (TH + M * 1.2)] : side === 1 ? [-M * 0.6 + r() * (TW * 0.85 + M), -M * (0.25 + r() * 0.55)] : [-M * 0.6 + r() * (TW * 0.85 + M), TH + M * (0.25 + r() * 0.5)]);
    }
    for (let k = 0, tries = 0; k < 49 && tries < 600; tries++) {
      const [cx0, cy0] = centers[Math.floor(r() * centers.length)];
      const ang = r() * Math.PI * 2, dist = Math.pow(r(), 0.7) * 150;
      const x = cx0 + Math.cos(ang) * dist, y = cy0 + Math.sin(ang) * dist;
      if (inTown(x, y) || x < -M + 30 || y < -M + 30 || y > TH + M - 30 || x > TW + M * 0.2) continue;
      treeAt(x, y, r() < 0.35 ? 'tanne' : TREES[Math.floor(r() * TREES.length)], 80 + r() * 60); k++;
    }
    up.sort((a, b) => a.d - b.d);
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
    let zoom = vp.clientWidth < 600 ? 3 : 1.6;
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
      stage.style.marginLeft = Math.max(0, (vp.clientWidth - stage.offsetWidth) / 2) + 'px';
      stage.style.marginTop = Math.max(0, (vp.clientHeight - stage.offsetHeight) / 2) + 'px';
      if (keepCenter) { vp.scrollLeft = cx * stage.offsetWidth - vp.clientWidth / 2; vp.scrollTop = cy * stage.offsetHeight - vp.clientHeight / 2 }
    };
    fit(false);
    // Start: Stadtmitte bzw. eigenes Grundstück in die Mitte holen
    const focus = (node, smooth) => { if (!node) return; const a = node.getBoundingClientRect(), b = vp.getBoundingClientRect(); vp.scrollTo({ left: vp.scrollLeft + a.left + a.width / 2 - b.left - vp.clientWidth / 2, top: vp.scrollTop + a.top + a.height / 2 - b.top - vp.clientHeight / 2, behavior: smooth ? 'smooth' : 'auto' }) };
    focus(stage.querySelector('.bb.me .bbi') || stage.querySelector('.goal-sign'), false);
    el.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { zoom = Math.min(5, Math.max(0.8, zoom * (+b.dataset.z > 0 ? 1.35 : 1 / 1.35))); fit(true) });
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
