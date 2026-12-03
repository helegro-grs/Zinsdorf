// Zinsdorf – Datenzugriff. Zwei Varianten mit derselben Schnittstelle:
//   Supabase (echte Datenbank) oder Demo (nur im eigenen Browser).
(function () {
  const CFG = window.ZINSDORF_CONFIG || {};
  const LIVE = !!(CFG.supabaseUrl && CFG.supabaseKey && window.supabase);

  const DEFAULT_ITEMS = [
    { id: 'zelt', name: 'Zelt', price: 30, kind: 'gebaeude', requires: null, sort: 1, hint: 'Dein erstes Zuhause' },
    { id: 'holzhuette', name: 'Holzhütte', price: 80, kind: 'gebaeude', requires: 'zelt', sort: 2, hint: 'Erst wenn du ein Zelt hast' },
    { id: 'steinhaus', name: 'Steinhaus', price: 150, kind: 'gebaeude', requires: 'holzhuette', sort: 3, hint: 'Erst wenn du eine Holzhütte hast' },
    { id: 'villa', name: 'Villa', price: 160, kind: 'gebaeude', requires: 'steinhaus', sort: 4, hint: 'Erst wenn du ein Steinhaus hast' },
    { id: 'bank', name: 'Bank', price: 200, kind: 'gebaeude', requires: 'steinhaus', sort: 5, hint: 'Deine eigene Zinsbank – erst mit Steinhaus' },
    { id: 'schloss', name: 'Märchenschloss', price: 250, kind: 'gebaeude', requires: 'steinhaus', sort: 6, hint: 'Der Traum jedes Sparfuchses – erst mit Steinhaus' },
    { id: 'garten', name: 'Garten', price: 40, kind: 'deko', requires: null, sort: 7, hint: null },
    { id: 'brunnen', name: 'Brunnen', price: 40, kind: 'deko', requires: null, sort: 8, hint: null },
    { id: 'tierstall', name: 'Tierstall', price: 60, kind: 'deko', requires: null, sort: 9, hint: null },
    { id: 'zaun', name: 'Zaun', price: 25, kind: 'deko', requires: null, sort: 10, hint: null },
    { id: 'laterne', name: 'Laterne', price: 20, kind: 'deko', requires: null, sort: 11, hint: null },
    { id: 'goldschild', name: 'Goldenes Namensschild', price: 60, kind: 'ausruestung', requires: null, sort: 20, hint: 'Dein Schild glänzt in Gold' },
    { id: 'rucksack', name: 'Rucksack', price: 25, kind: 'ausruestung', requires: null, sort: 21, hint: 'Für unterwegs' },
    { id: 'rechner', name: 'Taschenrechner', price: 30, kind: 'ausruestung', requires: null, sort: 22, hint: 'Das Werkzeug jedes Zinsprofis' },
    { id: 'geldsack', name: 'Geldsack', price: 40, kind: 'ausruestung', requires: null, sort: 23, hint: null },
    { id: 'pokal', name: 'Pokal', price: 90, kind: 'ausruestung', requires: null, sort: 24, hint: null },
    { id: 'truhe', name: 'Schatztruhe', price: 120, kind: 'ausruestung', requires: null, sort: 25, hint: null },
    { id: 'joker', name: 'Hausaufgaben-Joker', price: 60, kind: 'belohnung', requires: null, sort: 30, hint: 'Eine Hausaufgabe auslassen' },
    { id: 'platzwahl', name: 'Freie Platzwahl (1 Woche)', price: 40, kind: 'belohnung', requires: null, sort: 31, hint: null },
    { id: 'musik', name: 'Musik in der Arbeitsphase', price: 30, kind: 'belohnung', requires: null, sort: 32, hint: 'Mit Kopfhörern, eine Stunde lang' },
    { id: 'tauschen', name: 'Aufgabe tauschen', price: 50, kind: 'belohnung', requires: null, sort: 33, hint: 'Eine Buchaufgabe gegen eine andere tauschen' },
    { id: 'tipp', name: 'Tipp in der Klassenarbeit', price: 100, kind: 'belohnung', requires: null, sort: 34, hint: 'Ein Hinweis zu einer Aufgabe' }
  ];
  const NICKS = ['ZinsKoenig', 'SparFuchs', 'MuenzMaus', 'ProzentPirat', 'KapitalKaktus', 'ZinsesZebra', 'GoldHamster', 'TaschenGeldTiger', 'SparSchwein007', 'DispoDino', 'BankBiber', 'ZinsZauberer', 'CentCaptain', 'EuroEule', 'FaktorFalke', 'KreditKrokodil', 'RabattRakete', 'GuthabenGorilla', 'TresorTaube', 'ZinssatzZitrone', 'MillionenMoewe'];

  // ---------------- Demo ----------------
  const KEY = 'zinsdorf_demo_v2';
  function demoSeed() {
    const s = { students: {}, settings: { klassenziel: '3000', ziel_name: 'Marktplatz' }, seq: 1 };
    const sample = { SparFuchs: [['zelt'], [[1, 6, 80], [2, 5, 45]]], GoldHamster: [['zelt', 'holzhuette', 'garten', 'rucksack'], [[1, 6, 80], [2, 6, 80], [3, 5, 50]]], EuroEule: [['zelt', 'laterne'], [[1, 5, 50], [2, 4, 30]]], DispoDino: [['zelt', 'holzhuette', 'steinhaus', 'bank', 'goldschild', 'rechner', 'pokal'], [[1, 6, 80], [2, 6, 80], [3, 6, 80], [4, 6, 80], [5, 5, 45], [6, 6, 80], [7, 5, 50], [8, 6, 80], [9, 6, 80]]], BankBiber: [['zelt', 'zaun'], [[1, 6, 70]]] };
    for (const n of NICKS) {
      const st = { nickname: n, code: 'DEMO', results: [], purchases: [] };
      const smp = sample[n];
      if (smp) {
        smp[1].forEach(([ch, r, c]) => st.results.push({ chapter: ch, right: r, coins: c }));
        smp[0].forEach(id => st.purchases.push({ id: s.seq++, item: id, price: DEFAULT_ITEMS.find(i => i.id === id).price, redeemed: false, at: Date.now() }));
      }
      s.students[n.toLowerCase()] = st;
    }
    return s;
  }
  function dLoad() { try { const v = JSON.parse(localStorage.getItem(KEY)); if (v) return v } catch (e) {} const s = demoSeed(); dSave(s); return s }
  function dSave(s) { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch (e) {} }
  let mem = null;
  const S = () => mem || (mem = dLoad());
  const commit = () => dSave(mem);
  const err = m => { const e = new Error(m); throw e };
  function dStudent(nick, code) {
    const st = S().students[String(nick).trim().toLowerCase()];
    if (!st || st.code !== String(code).trim().toUpperCase()) err('Nickname oder Zugangscode ist falsch.');
    return st;
  }
  function dStatus(st) {
    const best = {};
    for (const r of st.results) { const b = best[r.chapter] || { coins: 0, right: 0 }; best[r.chapter] = { coins: Math.max(b.coins, r.coins), right: Math.max(b.right, r.right) } }
    const earned = Object.values(best).reduce((a, b) => a + b.coins, 0), spent = st.purchases.reduce((a, p) => a + p.price, 0);
    return { nickname: st.nickname, earned, spent, balance: earned - spent, best, owned: st.purchases.map(p => p.item) };
  }
  const Demo = {
    mode: 'demo',
    async items() { return DEFAULT_ITEMS },
    async login(n, c) { return dStatus(dStudent(n, c)) },
    async submitResult(n, c, ch, r, coins) {
      const st = dStudent(n, c);
      if (ch < 1 || ch > 9 || r < 0 || r > 6 || coins < 0 || coins > r * 10 + (r === 6 ? 20 : 0)) err('Ungültiges Ergebnis.');
      st.results.push({ chapter: ch, right: r, coins }); commit(); return dStatus(st);
    },
    async buy(n, c, id) {
      const st = dStudent(n, c), it = DEFAULT_ITEMS.find(i => i.id === id); if (!it) err('Diesen Artikel gibt es nicht.');
      const own = st.purchases.map(p => p.item);
      if (it.kind !== 'belohnung' && own.includes(id)) err('Das hast du schon.');
      if (it.requires && !own.includes(it.requires)) err('Dafür brauchst du zuerst: ' + DEFAULT_ITEMS.find(i => i.id === it.requires).name);
      if (dStatus(st).balance < it.price) err('Dafür reichen deine Münzen noch nicht.');
      st.purchases.push({ id: S().seq++, item: id, price: it.price, redeemed: false, at: Date.now() }); commit(); return dStatus(st);
    },
    async village() {
      const s = S(), plots = Object.values(s.students).sort((a, b) => a.nickname.localeCompare(b.nickname)).map(st => ({ nickname: st.nickname, items: [...new Set(st.purchases.map(p => p.item).filter(id => DEFAULT_ITEMS.find(i => i.id === id).kind !== 'belohnung'))] }));
      const class_earned = Object.values(s.students).reduce((a, st) => a + dStatus(st).earned, 0);
      return { plots, class_earned, goal: +s.settings.klassenziel, goal_name: s.settings.ziel_name };
    },
    teacher: {
      async session() { return sessionStorage.getItem('zd_demo_teacher') ? { email: 'demo@zinsdorf' } : null },
      async signIn() { sessionStorage.setItem('zd_demo_teacher', '1'); return { email: 'demo@zinsdorf' } },
      async signOut() { sessionStorage.removeItem('zd_demo_teacher') },
      async overview() { return Object.values(S().students).map(st => ({ ...dStatus(st), id: st.nickname.toLowerCase() })).sort((a, b) => a.nickname.localeCompare(b.nickname)) },
      async createStudent(n, c) { const k = n.trim().toLowerCase(), ex = S().students[k]; S().students[k] = ex ? { ...ex, code: c.trim().toUpperCase() } : { nickname: n.trim(), code: c.trim().toUpperCase(), results: [], purchases: [] }; commit() },
      async deleteStudent(id) { delete S().students[id]; commit() },
      async purchases() { const out = []; for (const st of Object.values(S().students)) for (const p of st.purchases) out.push({ id: p.id, nickname: st.nickname, item_id: p.item, price: p.price, redeemed: p.redeemed, created_at: new Date(p.at).toISOString() }); return out.sort((a, b) => b.id - a.id) },
      async redeem(id, val) { for (const st of Object.values(S().students)) for (const p of st.purchases) if (p.id === id) p.redeemed = val; commit() },
      async settings() { return { ...S().settings } },
      async saveSettings(o) { Object.assign(S().settings, o); commit() },
      async resetDemo() { mem = demoSeed(); commit() }
    }
  };

  // ---------------- Supabase ----------------
  let Live = null;
  if (LIVE) {
    const sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey);
    const rpc = async (fn, args) => { const { data, error } = await sb.rpc(fn, args); if (error) err(error.message); return data };
    const q = async p => { const { data, error } = await p; if (error) err(error.message); return data };
    Live = {
      mode: 'live',
      async items() { return q(sb.from('items').select('*').order('sort')) },
      login: (n, c) => rpc('login', { nick: n, code: c }),
      submitResult: (n, c, ch, r, coins) => rpc('submit_result', { nick: n, code: c, chapter: ch, right_count: r, coins }),
      buy: (n, c, id) => rpc('buy', { nick: n, code: c, item: id }),
      village: () => rpc('village', {}),
      teacher: {
        async session() { const { data } = await sb.auth.getSession(); return data.session ? data.session.user : null },
        async signIn(email, pw) { const { data, error } = await sb.auth.signInWithPassword({ email, password: pw }); if (error) err('Anmeldung fehlgeschlagen: ' + error.message); return data.user },
        async signOut() { await sb.auth.signOut() },
        overview: () => rpc('admin_overview', {}),
        createStudent: (n, c) => rpc('admin_create_student', { nick: n, code: c }),
        async deleteStudent(id) { await q(sb.from('students').delete().eq('id', id)) },
        async purchases() { const d = await q(sb.from('purchases').select('id,item_id,price,redeemed,created_at,students(nickname)').order('id', { ascending: false })); return d.map(p => ({ ...p, nickname: p.students ? p.students.nickname : '?' })) },
        async redeem(id, val) { await q(sb.from('purchases').update({ redeemed: val }).eq('id', id)) },
        async settings() { const d = await q(sb.from('settings').select('*')); return Object.fromEntries(d.map(r => [r.key, r.value])) },
        async saveSettings(o) { await q(sb.from('settings').upsert(Object.entries(o).map(([key, value]) => ({ key, value: String(value) })))) }
      }
    };
  }
  window.ZD = LIVE ? Live : Demo;
  window.ZD_NICKS = NICKS;
})();
