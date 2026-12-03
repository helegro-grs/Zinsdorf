// Zinsdorf – Schüler-App
(function () {
  const $ = s => document.querySelector(s);
  const app = $('#app');
  const { esc, plotHTML } = window.ZDV;
  let me = null, status = null, items = [], st = {};

  function loadLogin() { try { return JSON.parse(localStorage.getItem('zinsdorf_login')) } catch (e) { return null } }
  function saveLogin(v) { try { v ? localStorage.setItem('zinsdorf_login', JSON.stringify(v)) : localStorage.removeItem('zinsdorf_login') } catch (e) {} }
  function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 3200) }
  function wallet(anim) {
    $('#wal').textContent = status ? status.balance : 0;
    if (anim) { const c = $('#coinIco'); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump') }
  }
  const itemById = id => items.find(i => i.id === id);

  // ---------- Anmeldung ----------
  function loginView(msg) {
    $('#nav').hidden = true; $('#walletBox').hidden = true;
    app.innerHTML = `<h2>Willkommen im Zinsdorf!</h2>
      <p class="muted" style="margin:0">Melde dich mit deinem Nickname und deinem Zugangscode an. Beides bekommst du von deiner Lehrkraft.</p>
      <form id="lf" style="margin-top:10px">
        <label for="nk">Nickname</label><input type="text" id="nk" autocomplete="username" maxlength="30">
        <label for="cd">Zugangscode</label><input type="password" id="cd" autocomplete="current-password" maxlength="20">
        <div class="row" style="margin-top:16px"><button type="submit" id="lb">Anmelden</button><span id="lm" class="err" role="alert">${msg ? esc(msg) : ''}</span></div>
      </form>`;
    $('#nk').focus();
    $('#lf').onsubmit = async e => {
      e.preventDefault();
      const nick = $('#nk').value.trim(), code = $('#cd').value.trim();
      if (!nick || !code) { $('#lm').textContent = 'Bitte Nickname und Code eingeben.'; return }
      $('#lb').disabled = true; $('#lm').textContent = '';
      try { status = await ZD.login(nick, code); me = { nick: status.nickname, code }; saveLogin(me); start() }
      catch (err) { $('#lm').textContent = err.message; $('#lb').disabled = false }
    };
  }

  async function start() {
    $('#nav').hidden = false; $('#walletBox').hidden = false; wallet();
    if (!location.hash || location.hash === '#') location.hash = '#mein'; else route();
  }

  function route() {
    if (!me) return loginView();
    const v = (location.hash || '#mein').slice(1);
    document.querySelectorAll('#nav a[data-v]').forEach(a => a.classList.toggle('on', a.dataset.v === v));
    app.classList.remove('game');
    ({ mein: viewMein, tests: viewTests, shop: viewShop, dorf: viewDorf }[v] || viewMein)();
    window.scrollTo(0, 0);
  }

  // ---------- Mein Grundstück ----------
  function viewMein() {
    const owned = status.owned || [];
    const rewards = owned.filter(id => itemById(id)?.kind === 'belohnung');
    const chapters = Object.keys(status.best || {}).length;
    app.innerHTML = `<h2>Grundstück von ${esc(status.nickname)}</h2>
      <div style="display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:24px;align-items:start" class="meg">
        <div>${plotHTML({ nickname: status.nickname, items: owned }, { big: true, me: true })}</div>
        <div>
          <div class="stats"><div><b>${status.balance}</b><span class="note">Münzen zum Ausgeben</span></div><div><b>${status.earned}</b><span class="note">verdient</span></div><div><b>${chapters}/9</b><span class="note">Kapitel getestet</span></div></div>
          <p>${owned.some(i => ZDV.BUILD.includes(i)) ? 'Dein Dorf wächst! Mit mehr Münzen kannst du weiter ausbauen.' : 'Noch wohnst du unter freiem Himmel. Mach einen Kurztest – mit 30 Münzen kannst du dir dein erstes Zelt kaufen!'}</p>
          <div class="row"><button id="g1">Zu den Kurztests</button><button class="ghost" id="g2">Zum Shop</button></div>
          ${rewards.length ? `<h3>Deine Belohnungen</h3><ul>${rewards.map(id => `<li>${esc(itemById(id).name)}</li>`).join('')}</ul><p class="note">Löse sie bei deiner Lehrkraft ein.</p>` : ''}
        </div>
      </div>`;
    if (matchMedia('(max-width:700px)').matches) app.querySelector('.meg').style.gridTemplateColumns = '1fr';
    $('#g1').onclick = () => location.hash = '#tests'; $('#g2').onclick = () => location.hash = '#shop';
  }

  // ---------- Klassendorf ----------
  async function viewDorf() {
    app.innerHTML = '<p class="muted">Das Zinsdorf wird geladen …</p>';
    try {
      const v = await ZD.village();
      const pct = Math.min(100, Math.round(100 * v.class_earned / Math.max(1, v.goal)));
      const lvl = 1 + Math.floor(status.earned / 100), xp = status.earned % 100;
      const hud = `<div class="hud">
          <div><div class="pill"><span class="ico"><img src="img/figuren/${ZDV.figureFor(status.nickname)}.png" alt=""></span><span>${esc(status.nickname)}<small>Stufe ${lvl}</small><div class="bar"><i style="width:${xp}%"></i></div></span></div></div>
          <div><div class="pill goal"><span class="ico"><img src="img/artikel/brunnen.png" alt="" style="object-fit:contain;width:80%;height:80%"></span><span>${esc(v.goal_name)}<small>${pct} % gebaut</small><div class="bar"><i style="width:${pct}%"></i></div></span></div>
          <div class="pill coins"><span class="ico"><svg viewBox="0 0 52 52" width="34" height="34"><circle cx="26" cy="28" r="22" fill="#c98a0f"/><circle cx="26" cy="25" r="22" fill="#f2b632"/><text x="26" y="32" text-anchor="middle" font-family="Rubik,sans-serif" font-weight="800" font-size="19" fill="#8a5a00">Z</text></svg></span><b>${status.balance}</b></div></div></div>
        <div class="hud-btns"><button class="hud-btn blue" id="hMe"><img src="img/figuren/${ZDV.figureFor(status.nickname)}.png" alt="">Ich</button><button class="hud-btn" id="hTest"><img src="img/artikel/rechner.png" alt="">Tests</button><button class="hud-btn" id="hShop"><img src="img/artikel/geldsack.png" alt="">Shop</button></div>`;
      app.classList.add('game');
      app.innerHTML = `<h2 class="sr-only" style="position:absolute;left:-9999px">Klassendorf</h2><div class="mapwrap" id="map"></div>`;
      const m = ZDMAP.renderMap($('#map'), v, me.nick, hud);
      $('#hMe').onclick = () => m.focusMe();
      $('#hTest').onclick = () => location.hash = '#tests';
      $('#hShop').onclick = () => location.hash = '#shop';
    } catch (e) { app.innerHTML = `<h2>Klassendorf</h2><p class="err">${esc(e.message)}</p>` }
  }

  // ---------- Shop ----------
  function viewShop() {
    const owned = status.owned || [];
    const group = (kind, title, sub) => {
      const list = items.filter(i => i.kind === kind);
      return `<h3>${title}</h3><p class="note" style="margin:-4px 0 0">${sub}</p><div class="grid">${list.map(it => {
        const has = owned.includes(it.id) && kind !== 'belohnung';
        const lock = it.requires && !owned.includes(it.requires);
        const poor = status.balance < it.price;
        const n = owned.filter(x => x === it.id).length;
        let btn = has ? '<button disabled>Gehört dir ✓</button>' : lock ? `<button disabled>Erst ${esc(itemById(it.requires).name)} kaufen</button>` : poor ? `<button disabled>Noch ${it.price - status.balance} Münzen fehlen</button>` : `<button class="gold" data-buy="${it.id}">Kaufen</button>`;
        return `<div class="item ${has ? 'owned' : ''}"><img src="img/artikel/${it.id}.png" alt=""><span class="t">${esc(it.name)}</span><span class="p">${it.price} Münzen</span>${it.hint ? `<span class="note">${esc(it.hint)}</span>` : ''}${kind === 'belohnung' && n ? `<span class="note">Schon ${n}× gekauft</span>` : ''}${btn}</div>`
      }).join('')}</div>`;
    };
    app.innerHTML = `<h2>Shop</h2><p class="muted" style="margin:0">Du hast <b>${status.balance} Münzen</b>. Was möchtest du dir leisten?</p>
      ${group('gebaeude', 'Gebäude', 'Baue dein Zuhause Schritt für Schritt aus: Zelt → Holzhütte → Steinhaus. Wer ein Steinhaus hat, kann sich eine Villa, eine Bank oder sogar ein Schloss leisten.')}
      ${group('deko', 'Für dein Grundstück', 'Jedes Teil kannst du einmal kaufen.')}
      ${group('ausruestung', 'Ausrüstung für deine Figur', 'Damit zeigt deine Figur im Klassendorf, was sie schon erreicht hat.')}
      ${group('belohnung', 'Belohnungen', 'Kannst du öfter kaufen. Einlösen bei deiner Lehrkraft.')}`;
    app.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => confirmBuy(itemById(b.dataset.buy)));
  }
  function confirmBuy(it) {
    app.insertAdjacentHTML('afterbegin', `<div id="dlg" class="fb show hint" role="dialog" aria-label="Kauf bestätigen" style="margin:0 0 16px"><h3>${esc(it.name)} für ${it.price} Münzen kaufen?</h3><div class="sol">Danach hast du noch ${status.balance - it.price} Münzen.</div><div class="row" style="margin-top:10px"><button class="gold" id="yes">Ja, kaufen</button><button class="ghost" id="no">Abbrechen</button></div></div>`);
    window.scrollTo(0, 0); $('#yes').focus();
    $('#no').onclick = () => $('#dlg').remove();
    $('#yes').onclick = async () => {
      $('#yes').disabled = true;
      try { status = await ZD.buy(me.nick, me.code, it.id); wallet(true); toast(`${it.name} gekauft!`); location.hash = it.kind === 'belohnung' ? '#shop' : '#mein'; route() }
      catch (e) { $('#dlg .sol').innerHTML = `<span class="err">${esc(e.message)}</span>`; $('#yes').disabled = false }
    };
  }

  // ---------- Kurztests ----------
  function parse(s) {
    s = String(s).replace(/[\s€%]/g, '').replace(/tage|jahre/gi, ''); if (!s) return NaN;
    if (s.includes(',') && s.includes('.')) s = s.replace(/\./g, '').replace(',', '.');
    else if (s.includes(',')) s = s.replace(',', '.');
    else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    return /^-?\d*\.?\d+$/.test(s) ? parseFloat(s) : NaN;
  }
  function viewTests() {
    const b = status.best || {};
    app.innerHTML = `<h2>Kurztests</h2><p class="muted" style="margin:0">Pro Kapitel zählt dein bester Versuch. Kapitel 7–9 sind Zusatzkapitel für Profis.</p>
      <div class="grid">${Object.entries(CHAPTERS).map(([n, c]) => { const r = b[n]; const badge = r && r.right >= 5;
        return `<button class="tile ${badge ? 'done' : ''}" data-ch="${n}"><span class="n">Kapitel ${n}${c.extra ? ' · Zusatz' : ''}</span><span class="t">${c.t}</span><span class="s"><span>${r ? `<b>${r.coins}</b> / 80 Münzen` : 'noch nicht gemacht'}</span></span>${badge ? `<span class="pill g badge">${c.badge}</span>` : ''}</button>` }).join('')}</div>`;
    app.querySelectorAll('.tile').forEach(t => t.onclick = () => intro(+t.dataset.ch));
  }
  function intro(ch) {
    const c = CHAPTERS[ch], best = status.best?.[ch]?.coins;
    app.innerHTML = `<span class="tag">Kapitel ${ch}${c.extra ? ' · Zusatzkapitel' : ''}</span><h2>${c.t}</h2>
      <p class="muted" style="margin:0">6 Aufgaben – bei jedem Versuch mit neuen Zahlen. Taschenrechner ist erlaubt.</p>
      <ul class="muted"><li>Richtig beim 1. Versuch: <b>10 Münzen</b> · beim 2. Versuch: <b>5 Münzen</b></li><li>Ein Tipp kostet <b>3 Münzen</b> von der Aufgabe</li><li>Alles fehlerfrei: <b>+20 Bonus</b> · ab 5 von 6 gibt es das Abzeichen „${c.badge}“</li><li>Es zählt dein <b>bester</b> Versuch.${best != null ? ` Bisher: ${best} Münzen.` : ''}</li></ul>
      <div class="foot"><button class="ghost" id="bk">Zurück</button><button id="go">Test starten</button></div>`;
    $('#bk').onclick = viewTests; $('#go').onclick = () => { st = { ch, qs: c.gen(), i: 0, res: [], coins: 0 }; ask() };
  }
  const dots = () => `<div class="dots">${st.qs.map((_, j) => { const r = st.res[j]; return `<div class="dot ${r ? (r.pts >= 10 ? 'ok' : r.pts > 0 ? 'half' : 'bad') : ''} ${j === st.i ? 'now' : ''}"></div>` }).join('')}</div>`;
  function ask() {
    const Q = st.qs[st.i]; Object.assign(st, { tries: 0, hint: false, sel: null, done: false });
    app.innerHTML = `${dots()}<span class="tag">Kapitel ${st.ch} · Aufgabe ${st.i + 1} von 6 · ${Q.k}</span><p class="q">${Q.q}</p>
      ${Q.mc ? `<div class="opts">${Q.mc.map((o, j) => `<button class="opt" data-j="${j}">${o[0]}</button>`).join('')}</div>` : `<div class="row"><input type="text" id="ans" inputmode="decimal" autocomplete="off" aria-label="Deine Antwort"><span class="unit">${Q.unit}</span></div>`}
      <div class="foot"><button class="ghost" id="hb">Tipp (−3)</button><button id="cb">Prüfen</button></div><div class="fb" id="fb" aria-live="polite"></div>`;
    if (Q.mc) app.querySelectorAll('.opt').forEach(b => b.onclick = () => { if (st.done) return; st.sel = +b.dataset.j; app.querySelectorAll('.opt').forEach(x => x.classList.toggle('sel', x === b)) });
    else { const a = $('#ans'); a.focus(); a.onkeydown = e => { if (e.key === 'Enter') $('#cb').click() } }
    $('#hb').onclick = () => { st.hint = true; $('#hb').disabled = true; fb('hint', 'Tipp', Q.hint) };
    $('#cb').onclick = () => st.done ? next() : test();
  }
  function fb(cls, h, body) { const f = $('#fb'); f.className = 'fb show ' + cls; f.innerHTML = `<h3>${h}</h3><div class="sol">${body}</div>` }
  function test() {
    const Q = st.qs[st.i]; let ok;
    if (Q.mc) { if (st.sel == null) { fb('hint', 'Wähle zuerst eine Antwort aus.', ''); return } ok = Q.mc[st.sel][1] == 1 }
    else { const v = parse($('#ans').value); if (isNaN(v)) { fb('hint', 'Bitte gib eine Zahl ein.', 'Zum Beispiel 175,50'); return } ok = Math.abs(v - Q.a) <= Q.tol + 1e-9 }
    st.tries++;
    if (ok || st.tries >= 2 || (Q.mc && Q.mc.length === 2)) {
      const pts = ok ? Math.max(0, (st.tries === 1 ? 10 : 5) - (st.hint ? 3 : 0)) : 0;
      st.res[st.i] = { k: Q.k, pts, ok }; st.coins += pts; st.done = true;
      fb(ok ? 'ok' : 'bad', ok ? `Richtig! +${pts} Münzen` : 'Leider nicht richtig – so geht es:', Q.sol);
      $('#hb').disabled = true; if (Q.mc) app.querySelectorAll('.opt').forEach(b => b.disabled = true); else $('#ans').disabled = true;
      const cb = $('#cb'); cb.textContent = st.i < 5 ? 'Nächste Aufgabe' : 'Auswertung'; cb.focus();
    } else fb('bad', 'Noch nicht richtig.', 'Prüfe deine Rechnung und versuche es noch einmal – es gibt noch 5 Münzen. ' + (st.hint ? '' : 'Du kannst auch einen Tipp nehmen.'));
  }
  function next() { if (st.i < 5) { st.i++; ask() } else finish() }
  async function finish() {
    const c = CHAPTERS[st.ch], right = st.res.filter(r => r.ok).length, perfect = st.res.every(r => r.pts === 10);
    if (perfect) st.coins += 20;
    app.innerHTML = `${dots()}<p class="muted">Ergebnis wird gespeichert …</p>`;
    let gained = 0, saveErr = '';
    const before = status.earned;
    try { status = await ZD.submitResult(me.nick, me.code, st.ch, right, st.coins); gained = status.earned - before; wallet(gained > 0) }
    catch (e) { saveErr = e.message }
    app.innerHTML = `${dots()}<div class="row" style="justify-content:space-between;align-items:flex-end">
      <div><p style="margin:0" class="muted">Du hast</p><div class="big">${right} / 6</div><p style="margin:4px 0 0">Aufgaben richtig gelöst</p></div>
      <div style="text-align:right"><div class="big">${st.coins}</div><p style="margin:4px 0 0">Münzen in diesem Versuch${perfect ? ' (inkl. 20 Bonus)' : ''}</p></div></div>
      ${saveErr ? `<p class="err">Speichern hat nicht geklappt: ${esc(saveErr)} Bitte sag deiner Lehrkraft Bescheid.</p>` :
        `<p class="${gained > 0 ? 'okc' : 'muted'}">${gained > 0 ? `+${gained} Münzen wurden deiner Börse gutgeschrieben!` : 'Dein bisheriger Bestwert in diesem Kapitel war gleich hoch oder höher – deshalb kommen diesmal keine neuen Münzen dazu.'}</p>`}
      ${right >= 5 ? `<div class="fb show ok"><h3>Abzeichen „${c.badge}“</h3><div>Kapitel ${st.ch} geschafft!${st.ch < 9 ? ` Weiter geht es mit Kapitel ${st.ch + 1}.` : ''}</div></div>` : `<div class="fb show hint"><h3>Fast geschafft!</h3><div>Für das Abzeichen brauchst du 5 von 6. Schau dir die Lösungswege an, notiere deine Fehler im Lerntagebuch und versuche es mit neuen Zahlen noch einmal.</div></div>`}
      <h3>Deine Kompetenzen</h3><table class="res"><tr><th>Kompetenz</th><th class="n">Münzen</th></tr>${st.res.map(r => `<tr><td>${r.ok ? '✓' : '✗'} ${r.k}</td><td class="n">${r.pts}</td></tr>`).join('')}${perfect ? '<tr><td>Bonus: alles fehlerfrei</td><td class="n">20</td></tr>' : ''}</table>
      <div class="foot"><button class="ghost" id="hm">Zur Übersicht</button><button class="gold" id="ag">Neuer Versuch</button></div>`;
    $('#hm').onclick = viewTests; $('#ag').onclick = () => intro(st.ch);
  }

  // ---------- Start ----------
  $('#logout').onclick = e => { e.preventDefault(); me = null; status = null; saveLogin(null); location.hash = ''; loginView() };
  window.addEventListener('hashchange', route);
  (async () => {
    if (ZD.mode === 'demo') $('#demoNote').hidden = false;
    try { items = await ZD.items() } catch (e) { app.innerHTML = `<p class="err">Verbindung zur Datenbank fehlgeschlagen: ${esc(e.message)}</p>`; return }
    const saved = loadLogin();
    if (saved) { try { status = await ZD.login(saved.nick, saved.code); me = saved; return start() } catch (e) { saveLogin(null) } }
    loginView();
  })();
})();
