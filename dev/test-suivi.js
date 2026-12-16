// Test de l'API du suivi contre un serveur lancé (par défaut http://localhost:8766).
// Usage : BASE=http://localhost:8766 ADMIN=clé node dev/test-suivi.js
const BASE = process.env.BASE || 'http://localhost:8766';
const ADMIN = process.env.ADMIN || '';
let fails = 0;
const ok = (cond, label) => { console.log((cond ? '  ok   ' : '  ÉCHEC ') + label); if (!cond) fails++; };
async function call(a, q, body, code) {
  const r = await fetch(BASE + '/api/suivi?a=' + a + '&' + new URLSearchParams(q), {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', ...(code ? { 'X-Suivi-Code': code } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { s: r.status, j: await r.json() };
}
(async () => {
  if (ADMIN) ok((await call('create', {}, { prenom: 'Test', admin: 'mauvaise' })).s === 403, 'création refusée sans la bonne clé');
  const c = (await call('create', {}, { prenom: 'Test', admin: ADMIN })).j;
  ok(c.id && c.codes, 'création d’un espace');
  const { id, codes } = c;
  ok((await call('login', { id }, {}, 'XXXXXX')).s === 401, 'mauvais code refusé');
  ok((await call('login', { id, code: codes.ref })).s === 401, 'code dans l’adresse ignoré');
  for (const r of ['ref', 'ens', 'fam']) ok((await call('login', { id }, {}, codes[r].toLowerCase())).j.role === r, 'connexion ' + r);
  const f = (await call('new', { id }, { fiche: { rows: [{ nm: 'A', m: {} }, { nm: 'B', m: {} }, { nm: 'C', m: {} }], num: '1', d1: '2027-01-04', d2: '2027-01-22' } }, codes.ens)).j.fiche;
  ok(f && f.id, 'fiche créée par un enseignant');
  // 30 enregistrements simultanés sur des champs différents : aucun ne doit se perdre
  await Promise.all(Array.from({ length: 30 }, (_, i) => call('patch', { id }, { fid: f.id, ops: [{ p: 'rows.' + (i % 3) + '.m.k' + i, v: true }] }, i % 2 ? codes.ref : codes.ens)));
  const g = (await call('get', { id, fid: f.id }, null, codes.fam)).j.fiche;
  const n = g.rows.reduce((s, r) => s + Object.keys(r.m).length, 0);
  ok(n === 30, '30 modifications simultanées conservées (' + n + '/30)');
  ok((await call('patch', { id }, { fid: f.id, ops: [{ p: 'rows.0.goal', v: 'x' }] }, codes.fam)).s === 403, 'famille : objectif refusé');
  ok((await call('patch', { id }, { fid: f.id, ops: [{ p: 'pt', v: 'ok' }] }, codes.fam)).s === 200, 'famille : point de la semaine accepté');
  ok((await call('patch', { id }, { fid: f.id, ops: [{ p: '__proto__.x', v: 1 }] }, codes.ref)).s === 400, 'chemin dangereux refusé');
  const nx = (await call('new', { id }, { mode: 'next', from: f.id }, codes.ref)).j.fiche;
  ok(nx && nx.num === '2', 'nouveau cycle');
  ok((await call('del', { id }, { fid: nx.id }, codes.ens)).s === 403, 'enseignant : suppression refusée');
  ok((await call('del', { id }, { fid: nx.id }, codes.ref)).s === 200, 'référent : suppression');
  ok((await call('list', { id }, null, codes.fam)).j.fiches.length === 1, 'liste à jour');
  let last;
  for (let i = 0; i < 21; i++) last = (await call('login', { id }, {}, 'BAD' + i)).s;
  ok(last === 429, 'blocage après 20 codes faux');
  ok((await call('login', { id }, {}, codes.ref)).s === 429, 'même le bon code attend la fin du blocage');
  console.log(fails ? fails + ' échec(s)' : 'Tout est bon.');
  process.exit(fails ? 1 : 0);
})();
