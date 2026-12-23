// Espace de suivi : fiches de cycle partagées entre l'équipe et la famille.
// Une seule fonction, l'action est donnée par ?a=…  Accès : identifiant d'espace (lien secret) + code de rôle.
// Rôles : ref (référent : tout), ens (enseignant : remplit et crée des fiches), fam (famille : point de la semaine).
const crypto = require('crypto');
const store = require('./_store');

const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // sans 0/O, 1/I/L
function rnd(n, alpha) { const b = crypto.randomBytes(n); let s = ''; for (let i = 0; i < n; i++) s += alpha[b[i] % alpha.length]; return s; }
const newId = () => rnd(16, 'abcdefghijkmnpqrstuvwxyz23456789');
const newCode = () => rnd(6, ALPHA);
const hash = (s) => crypto.createHash('sha256').update(String(s || '').trim().toUpperCase()).digest('hex');
// Un seul code partagé (famille et enseignants) = rôle ref. Les rôles ens/fam restent lus pour les espaces déjà créés.
const ROLES = { ref: 'équipe', ens: 'enseignant', fam: 'famille' };
const FAM_PATHS = /^(pt|m\.f[123])$/;      // ce que la famille peut modifier
const SAFE_SEG = /^[A-Za-z0-9]{1,20}$/;
const BAD_SEG = new Set(['__proto__', 'constructor', 'prototype']);

class Err extends Error { constructor(code, msg) { super(msg); this.code = code; } }

function summary(f) { return { id: f.id, eleve: f.eleve, num: f.num, d1: f.d1, d2: f.d2, ref: f.ref, upd: f.upd, ex: !!f.ex }; }
function validFiche(f) { return f && typeof f === 'object' && Array.isArray(f.rows) && JSON.stringify(f).length < 200000; }

const MAX_FAILS = 20, FAIL_WINDOW = 15 * 60; // 20 codes faux par espace en 15 min, puis blocage
function sameSecret(a, b) {
  const x = Buffer.from(String(a || '')), y = Buffer.from(String(b || ''));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}
async function auth(id, code) {
  if (!id || !/^[a-z0-9]{16}$/.test(id)) throw new Err(404, 'Espace introuvable.');
  if ((await store.peek('fail:' + id)) >= MAX_FAILS) throw new Err(429, 'Trop d’essais. Réessayez dans un quart d’heure.');
  const esp = await store.get('esp:' + id);
  if (!esp) throw new Err(404, 'Espace introuvable.');
  const h = hash(code);
  const role = Object.keys(esp.codes).find((r) => sameSecret(esp.codes[r], h));
  if (!role) { await store.count('fail:' + id, FAIL_WINDOW); throw new Err(401, 'Code incorrect.'); }
  return { esp, role };
}

function applyOp(obj, p, v) {
  const segs = String(p).split('.');
  if (!segs.length || segs.some((s) => !SAFE_SEG.test(s) || BAD_SEG.has(s))) throw new Err(400, 'Chemin invalide : ' + p);
  let o = obj;
  for (let i = 0; i < segs.length - 1; i++) {
    const k = segs[i];
    if (o[k] === undefined || o[k] === null || typeof o[k] !== 'object') o[k] = {};
    o = o[k];
  }
  const last = segs[segs.length - 1];
  if (v === null) delete o[last]; else o[last] = v;
}

function nextCycle(f) {
  const n = JSON.parse(JSON.stringify(f));
  n.num = String((parseInt(f.num, 10) || 0) + 1);
  const p = String(f.d2 || '').split('-');
  const end = p.length === 3 ? new Date(Date.UTC(+p[0], p[1] - 1, +p[2])) : new Date();
  const add = (8 - end.getUTCDay()) % 7 || 7;
  const d1 = new Date(end); d1.setUTCDate(d1.getUTCDate() + add);
  const d2 = new Date(d1); d2.setUTCDate(d2.getUTCDate() + 18);
  n.d1 = d1.toISOString().slice(0, 10); n.d2 = d2.toISOString().slice(0, 10);
  n.mbd = ''; n.mb1 = ''; n.mb2 = ''; n.pt = ''; n.m = {};
  n.rows.forEach((r) => { if (r.m && r.m.ja && r.t !== 'trans') { r.goal = ''; r.crit = ''; } r.m = {}; });
  return n;
}

// Agenda (évaluations et devoirs) : fusion champ par champ, le plus récent gagne. Seuls les champs connus sont gardés.
const AG = { e: ['t', 'subj', 'type', 'date', 'seqs', 'cards', 'cb', 'done', 'conf', 'res', 'made', 'del'], t: ['t', 'subj', 'date', 'steps', 'when', 'fin', 'made', 'del'] };
function mergeAgenda(base, inc) {
  const max = Date.now() + 5 * 60000; // une horloge en avance ne doit pas bloquer les autres appareils
  for (const k of ['e', 't']) {
    base[k] = base[k] || {};
    for (const x of Object.values((inc && inc[k]) || {}).slice(0, 500)) {
      if (!x || typeof x !== 'object' || !/^[a-z0-9]{10}$/.test(x.id) || !x.f || typeof x.f !== 'object') continue;
      const it = base[k][x.id] || (base[k][x.id] = { id: x.id, f: {} });
      for (const f of AG[k]) {
        const at = Math.min(+x.f[f] || 0, max);
        if (at > (it.f[f] || 0) && JSON.stringify(x[f] === undefined ? null : x[f]).length < 30000) { it[f] = x[f]; it.f[f] = at; }
      }
    }
  }
  if (JSON.stringify(base).length > 900000) throw new Err(413, 'Agenda trop volumineux.');
  return base;
}

async function handle(a, q, body, code) {
  if (a === 'create') {
    // En ligne, la création demande la clé d'administration (variable SUIVI_ADMIN_KEY). En local, elle est libre.
    const key = process.env.SUIVI_ADMIN_KEY;
    if (process.env.VERCEL && !key) throw new Err(503, 'Création désactivée : clé d’administration non configurée.');
    if (key) {
      if ((await store.peek('fail:admin')) >= MAX_FAILS) throw new Err(429, 'Trop d’essais. Réessayez dans un quart d’heure.');
      if (!sameSecret(hash(body.admin), hash(key))) { await store.count('fail:admin', FAIL_WINDOW); throw new Err(403, 'Clé d’administration incorrecte.'); }
    }
    const prenom = String(body.prenom || '').trim().slice(0, 40);
    if (!prenom) throw new Err(400, 'Prénom requis.');
    const id = newId();
    const code = newCode();
    await store.set('esp:' + id, { id, prenom, created: Date.now(), codes: { ref: hash(code) }, fiches: [] });
    return { id, prenom, code };
  }

  const id = q.id || body.id;
  const { esp, role } = await auth(id, code);
  const canEdit = role === 'ref' || role === 'ens';

  if (a === 'login') return { role, roleLabel: ROLES[role], prenom: esp.prenom };

  if (a === 'agenda') {
    const key = 'agenda:' + id;
    return store.withLock(key, async () => {
      const old = (await store.get(key)) || {}, was = JSON.stringify(old);
      const m = mergeAgenda(old, body);
      if (JSON.stringify(m) !== was) await store.set(key, m);
      return m;
    });
  }

  if (a === 'list') {
    const out = [];
    for (const fid of esp.fiches) { const f = await store.get('fiche:' + id + ':' + fid); if (f) out.push(summary(f)); }
    out.sort((x, y) => (y.upd || 0) - (x.upd || 0));
    return { prenom: esp.prenom, role, fiches: out };
  }

  if (a === 'get') {
    const f = await store.get('fiche:' + id + ':' + q.fid);
    if (!f) throw new Err(404, 'Fiche introuvable.');
    return { fiche: f };
  }

  if (a === 'new') {
    if (!canEdit) throw new Err(403, 'La famille ne crée pas de fiche.');
    let f;
    if (body.mode === 'next' || body.mode === 'dup') {
      const src = await store.get('fiche:' + id + ':' + body.from);
      if (!src) throw new Err(404, 'Fiche d’origine introuvable.');
      f = body.mode === 'next' ? nextCycle(src) : JSON.parse(JSON.stringify(src));
      if (src.ex) { delete f.ex; f.eleve = esp.prenom; if (body.mode === 'dup') f.num = '1'; } // copier l'exemple donne une vraie fiche
    } else {
      f = body.fiche; // fiche vide préparée par la page, ou fichier importé
      if (!validFiche(f)) throw new Err(400, 'Fiche invalide.');
    }
    f.id = 'f' + rnd(10, 'abcdefghijkmnpqrstuvwxyz23456789');
    if (!f.eleve) f.eleve = esp.prenom;
    f.upd = Date.now(); f.by = ROLES[role];
    await store.set('fiche:' + id + ':' + f.id, f);
    await store.withLock('esp:' + id, async () => {
      const e = await store.get('esp:' + id); e.fiches.push(f.id); await store.set('esp:' + id, e);
    });
    return { fiche: f };
  }

  if (a === 'patch') {
    const key = 'fiche:' + id + ':' + body.fid;
    const ops = Array.isArray(body.ops) ? body.ops.slice(0, 200) : [];
    for (const op of ops) if (!canEdit && !FAM_PATHS.test(op.p)) throw new Err(403, 'La famille ne peut modifier que le point de la semaine.');
    return store.withLock(key, async () => {
      const f = await store.get(key);
      if (!f) throw new Err(404, 'Fiche introuvable.');
      for (const op of ops) { if (op.p === 'id' || op.p === 'upd') continue; applyOp(f, op.p, op.v); }
      if (!validFiche(f)) throw new Err(400, 'Fiche invalide après modification.');
      f.upd = Date.now(); f.by = ROLES[role];
      await store.set(key, f);
      return { upd: f.upd };
    });
  }

  if (a === 'del') {
    if (role !== 'ref') throw new Err(403, 'Suppression réservée au code de l’équipe.');
    await store.withLock('esp:' + id, async () => {
      const e = await store.get('esp:' + id);
      e.fiches = e.fiches.filter((x) => x !== body.fid);
      await store.set('esp:' + id, e);
    });
    await store.del('fiche:' + id + ':' + body.fid);
    return { ok: true };
  }

  throw new Err(400, 'Action inconnue.');
}

module.exports = async function (req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const q = req.query || {};
    let body = req.body || {};
    if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
    // Le code circule dans un en-tête, jamais dans l'adresse (qui finit dans les journaux).
    const code = (req.headers && (req.headers['x-suivi-code'] || req.headers['X-Suivi-Code'])) || body.code;
    const out = await handle(q.a, q, body, code);
    res.status(200).json(out);
  } catch (e) {
    res.status(e.code || 500).json({ error: e.code ? e.message : 'Erreur du serveur.' });
    if (!e.code) console.error(e);
  }
};
