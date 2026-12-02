// Zinsdorf – Lehrkraft-Bereich
(function () {
  const $ = s => document.querySelector(s);
  const app = $('#app');
  const { esc, plotHTML } = window.ZDV;
  const T = ZD.teacher;
  let items = [];
  const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const newCode = () => { const a = new Uint32Array(5); crypto.getRandomValues(a); return [...a].map(x => ALPHA[x % ALPHA.length]).join('') };
  const itemName = id => (items.find(i => i.id === id) || {}).name || id;
  const kindOf = id => (items.find(i => i.id === id) || {}).kind;

  function loginView(msg) {
    $('#nav').hidden = true;
    app.innerHTML = `<h2>Anmeldung für Lehrkräfte</h2><p class="muted" style="margin:0">Mit der E-Mail-Adresse und dem Passwort deines Supabase-Kontos.</p>
      <form id="lf"><label for="em">E-Mail</label><input type="email" id="em" autocomplete="username">
      <label for="pw">Passwort</label><input type="password" id="pw" autocomplete="current-password">
      <div class="row" style="margin-top:16px"><button type="submit" id="lb">Anmelden</button><span class="err" id="lm" role="alert">${msg ? esc(msg) : ''}</span></div></form>`;
    $('#lf').onsubmit = async e => {
      e.preventDefault(); $('#lb').disabled = true;
      try { await T.signIn($('#em').value.trim(), $('#pw').value); start() } catch (err) { $('#lm').textContent = err.message; $('#lb').disabled = false }
    };
  }
  function start() { $('#nav').hidden = false; if (!location.hash || location.hash === '#') location.hash = '#uebersicht'; else route() }
  function route() {
    const v = (location.hash || '#uebersicht').slice(1);
    document.querySelectorAll('#nav a[data-v]').forEach(a => a.classList.toggle('on', a.dataset.v === v));
    ({ uebersicht: vOverview, belohnungen: vRewards, schueler: vStudents, dorf: vDorf, einstellungen: vSettings }[v] || vOverview)();
  }
  const fail = e => { app.innerHTML += `<p class="err">${esc(e.message)}</p>` };

  async function vOverview() {
    app.innerHTML = '<h2>Übersicht</h2><p class="muted">Wird geladen …</p>';
    try {
      const rows = await T.overview();
      const H = [1, 2, 3, 4, 5, 6, 7, 8, 9];
      const sum = k => rows.reduce((a, r) => a + r[k], 0);
      let tsv = ['Nickname', 'Kontostand', 'Verdient', 'Ausgegeben', ...H.map(h => 'K' + h), 'Abzeichen'].join('\t') + '\n';
      const body = rows.map(r => {
        const b = r.best || {}; const badges = H.filter(h => b[h] && b[h].right >= 5).length;
        tsv += [r.nickname, r.balance, r.earned, r.spent, ...H.map(h => b[h] ? b[h].coins : ''), badges].join('\t') + '\n';
        return `<tr><td><b>${esc(r.nickname)}</b></td><td class="n"><b>${r.balance}</b></td><td class="n">${r.earned}</td><td class="n">${r.spent}</td>${H.map(h => `<td class="n" title="${b[h] ? b[h].right + ' von 6 richtig' : ''}">${b[h] ? b[h].coins : ''}</td>`).join('')}<td class="n">${badges}</td></tr>`
      }).join('');
      app.innerHTML = `<h2>Übersicht</h2>
        <div class="stats"><div><b>${rows.length}</b><span class="note">Schüler</span></div><div><b>${sum('earned')}</b><span class="note">Münzen verdient</span></div><div><b>${sum('spent')}</b><span class="note">ausgegeben</span></div></div>
        <p class="note">K1–K9: bester Münzwert pro Kapitel (Maus über der Zahl zeigt die richtigen Aufgaben). Abzeichen: Kapitel mit mindestens 5 von 6 richtig.</p>
        <div class="row noprint" style="margin-bottom:8px"><button class="ghost small" id="cp">Tabelle kopieren (für Excel)</button><button class="ghost small" onclick="window.print()">Drucken</button><span class="note" id="cpm"></span></div>
        <div class="scroll"><table class="res"><tr><th>Nickname</th><th class="n">Konto</th><th class="n">Verdient</th><th class="n">Ausgeg.</th>${H.map(h => `<th class="n">K${h}</th>`).join('')}<th class="n">Abz.</th></tr>${body || '<tr><td colspan="14">Noch keine Schüler angelegt – siehe „Schüler &amp; Codes“.</td></tr>'}</table></div>`;
      $('#cp').onclick = async () => { try { await navigator.clipboard.writeText(tsv); $('#cpm').textContent = 'Kopiert.' } catch (e) { $('#cpm').textContent = 'Kopieren nicht möglich – Tabelle markieren und Strg+C.' } };
    } catch (e) { fail(e) }
  }

  async function vRewards() {
    app.innerHTML = '<h2>Belohnungen</h2><p class="muted">Wird geladen …</p>';
    try {
      const all = (await T.purchases()).filter(p => kindOf(p.item_id) === 'belohnung');
      const open = all.filter(p => !p.redeemed), done = all.filter(p => p.redeemed);
      const row = (p, btn) => `<tr><td>${new Date(p.created_at).toLocaleDateString('de-DE')}</td><td><b>${esc(p.nickname)}</b></td><td>${esc(itemName(p.item_id))}</td><td class="n">${btn}</td></tr>`;
      app.innerHTML = `<h2>Belohnungen</h2><p class="muted" style="margin:0">Hier siehst du, welche Belohnungen gekauft wurden. Hake sie ab, sobald sie eingelöst sind.</p>
        <h3>Offen (${open.length})</h3><div class="scroll"><table class="res">${open.map(p => row(p, `<button class="small" data-r="${p.id}">Eingelöst</button>`)).join('') || '<tr><td>Keine offenen Belohnungen.</td></tr>'}</table></div>
        <details style="margin-top:18px"><summary>Bereits eingelöst (${done.length})</summary><table class="res">${done.map(p => row(p, `<button class="ghost small" data-u="${p.id}">Rückgängig</button>`)).join('')}</table></details>`;
      app.querySelectorAll('[data-r]').forEach(b => b.onclick = async () => { b.disabled = true; await T.redeem(+b.dataset.r, true); vRewards() });
      app.querySelectorAll('[data-u]').forEach(b => b.onclick = async () => { b.disabled = true; await T.redeem(+b.dataset.u, false); vRewards() });
    } catch (e) { fail(e) }
  }

  async function vStudents() {
    app.innerHTML = '<h2>Schüler &amp; Codes</h2><p class="muted">Wird geladen …</p>';
    try {
      const rows = await T.overview();
      const known = new Set(rows.map(r => r.nickname.toLowerCase()));
      const suggest = ZD_NICKS.filter(n => !known.has(n.toLowerCase())).join('\n');
      app.innerHTML = `<h2>Schüler &amp; Codes</h2>
        <p class="muted" style="margin:0">Lege die Nicknames an. Jeder bekommt einen zufälligen Zugangscode. <b>Die Codes werden nur einmal angezeigt</b> (sie werden verschlüsselt gespeichert) – also gleich ausdrucken.</p>
        <label for="nl">Neue Nicknames (einer pro Zeile)</label><textarea id="nl" spellcheck="false">${esc(suggest)}</textarea>
        <div class="row" style="margin-top:10px"><button id="mk">Anlegen und Codes erzeugen</button><span id="mm" class="note"></span></div>
        <div id="out"></div>
        <h3>Bereits angelegt (${rows.length})</h3>
        <div class="scroll"><table class="res">${rows.map(r => `<tr><td><b>${esc(r.nickname)}</b></td><td class="n"><button class="ghost small" data-new="${esc(r.nickname)}">Neuer Code</button> <button class="ghost small" data-del="${esc(r.id)}" data-name="${esc(r.nickname)}">Löschen</button></td></tr>`).join('') || '<tr><td>Noch niemand.</td></tr>'}</table></div>`;
      const show = list => {
        $('#out').innerHTML = `<h3>Neue Zugangscodes</h3><p class="note">Ausschneiden und verteilen. Groß-/Kleinschreibung ist egal.</p>
          <div class="codes">${list.map(([n, c]) => `<div class="codecard">Zinsdorf · Nickname<br><b style="font-size:18px;letter-spacing:0">${esc(n)}</b><br>Code: <b>${c}</b></div>`).join('')}</div>
          <div class="row noprint" style="margin-top:12px"><button class="gold" onclick="window.print()">Codes drucken</button></div>`;
      };
      $('#mk').onclick = async () => {
        const names = [...new Set($('#nl').value.split('\n').map(s => s.trim()).filter(Boolean))];
        if (!names.length) { $('#mm').textContent = 'Bitte mindestens einen Nickname eintragen.'; return }
        const bad = names.filter(n => n.length > 30 || known.has(n.toLowerCase()));
        if (bad.length) { $('#mm').textContent = 'Schon vorhanden oder zu lang: ' + bad.join(', '); return }
        $('#mk').disabled = true; const made = [];
        try { for (const n of names) { const c = newCode(); await T.createStudent(n, c); made.push([n, c]); $('#mm').textContent = `${made.length} von ${names.length} angelegt …` } }
        catch (e) { $('#mm').textContent = 'Fehler: ' + e.message }
        $('#mk').disabled = false; await vStudents(); show(made); $('#out').scrollIntoView();
      };
      app.querySelectorAll('[data-new]').forEach(b => b.onclick = async () => {
        if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Sicher? Alter Code wird ungültig'; return }
        const c = newCode(); await T.createStudent(b.dataset.new, c); show([[b.dataset.new, c]]); $('#out').scrollIntoView();
      });
      app.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
        if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = `Wirklich ${b.dataset.name} mit allen Münzen löschen?`; return }
        await T.deleteStudent(b.dataset.del); vStudents();
      });
    } catch (e) { fail(e) }
  }

  async function vDorf() {
    app.innerHTML = '<h2>Klassendorf</h2><p class="muted">Wird geladen …</p>';
    try {
      const v = await ZD.village(); const pct = Math.min(100, Math.round(100 * v.class_earned / Math.max(1, v.goal)));
      app.innerHTML = `<h2>Klassendorf</h2><p class="muted" style="margin:0 0 8px">Ziel „${esc(v.goal_name)}“: ${v.class_earned} von ${v.goal} Münzen (${pct} %)</p>
        <div class="progress"><span style="width:${pct}%"></span></div><div class="village">${v.plots.map(p => plotHTML(p)).join('')}</div>`;
    } catch (e) { fail(e) }
  }

  async function vSettings() {
    try {
      const s = await T.settings();
      app.innerHTML = `<h2>Einstellungen</h2>
        <form id="sf"><label for="g">Klassenziel (Münzen, die die Klasse zusammen verdienen soll)</label><input type="number" id="g" min="1" value="${esc(s.klassenziel || 3000)}">
        <label for="gn">Name des Ziels</label><input type="text" id="gn" maxlength="40" value="${esc(s.ziel_name || 'Marktplatz')}">
        <div class="row" style="margin-top:14px"><button type="submit">Speichern</button><span id="sm" class="note"></span></div></form>
        <p class="note" style="margin-top:22px">Preise und Artikel änderst du im Supabase-Dashboard in der Tabelle <b>items</b>.</p>
        ${ZD.mode === 'demo' ? '<h3>Demo</h3><button class="ghost" id="rd">Demo-Daten zurücksetzen</button>' : ''}`;
      $('#sf').onsubmit = async e => { e.preventDefault(); const g = parseInt($('#g').value, 10); if (!(g > 0)) { $('#sm').textContent = 'Bitte eine positive Zahl eingeben.'; return } await T.saveSettings({ klassenziel: g, ziel_name: $('#gn').value.trim() || 'Marktplatz' }); $('#sm').textContent = 'Gespeichert.' };
      if ($('#rd')) $('#rd').onclick = async () => { await T.resetDemo(); $('#sm').textContent = ''; $('#rd').textContent = 'Zurückgesetzt' };
    } catch (e) { fail(e) }
  }

  $('#logout').onclick = async e => { e.preventDefault(); await T.signOut(); location.hash = ''; loginView() };
  window.addEventListener('hashchange', () => { if (!$('#nav').hidden) route() });
  (async () => {
    if (ZD.mode === 'demo') $('#demoNote').hidden = false;
    try { items = await ZD.items() } catch (e) { app.innerHTML = `<p class="err">${esc(e.message)}</p>`; return }
    (await T.session()) ? start() : loginView();
  })();
})();
