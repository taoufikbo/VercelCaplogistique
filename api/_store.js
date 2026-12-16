// Stockage clé → valeur JSON.
// En ligne (Vercel), au choix selon les variables posées par l'intégration :
//  - REDIS_URL : Redis (Redis Cloud, connexion classique) ;
//  - KV_REST_API_URL / KV_REST_API_TOKEN ou UPSTASH_REDIS_REST_* : Upstash (API REST).
// En local, sans ces variables : un fichier .data/suivi.json, exclu de git et du déploiement.
const fs = require('fs');
const path = require('path');

const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const TCP_URL = process.env.REDIS_URL || process.env.KV_URL;
const REST = !!(URL_ && TOKEN);
const REDIS = REST || !!TCP_URL;
const PREFIX = 'suivi:';

// Connexion classique : un seul client, réutilisé tant que la fonction reste chaude.
let tcp = null;
async function tcpClient() {
  if (tcp && tcp.isReady) return tcp;
  if (!tcp) {
    const { createClient } = require('redis');
    tcp = createClient({ url: TCP_URL, socket: { connectTimeout: 5000, reconnectStrategy: (n) => (n > 3 ? new Error('stockage indisponible') : 200) } });
    tcp.on('error', () => {}); // les erreurs remontent par les commandes
  }
  if (!tcp.isOpen) await tcp.connect();
  return tcp;
}
async function redis(cmd) {
  if (!REST) {
    try { return await (await tcpClient()).sendCommand(cmd.map(String)); }
    catch (e) { try { tcp && tcp.disconnect(); } catch (_) {} tcp = null; throw new Error('stockage indisponible'); }
  }
  const r = await fetch(URL_, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error('stockage indisponible');
  return j.result;
}

const FILE = path.join(__dirname, '..', '.data', 'suivi.json');
function readFile() { try { return JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch (e) { return {}; } }
function writeFile(db) { fs.mkdirSync(path.dirname(FILE), { recursive: true }); fs.writeFileSync(FILE, JSON.stringify(db, null, 1)); }
const mem = {}; // compteurs et verrous en local
function ready() { if (!REDIS && process.env.VERCEL) throw Object.assign(new Error('Stockage non configuré.'), { code: 503 }); }

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

module.exports = {
  mode: REST ? 'redis (REST)' : TCP_URL ? 'redis (REDIS_URL)' : 'fichier',
  async get(key) {
    ready();
    if (REDIS) { const v = await redis(['GET', PREFIX + key]); return v ? JSON.parse(v) : null; }
    const db = readFile(); return db[key] === undefined ? null : db[key];
  },
  async set(key, val) {
    ready();
    if (REDIS) { await redis(['SET', PREFIX + key, JSON.stringify(val)]); return; }
    const db = readFile(); db[key] = val; writeFile(db);
  },
  async del(key) {
    ready();
    if (REDIS) { await redis(['DEL', PREFIX + key]); return; }
    const db = readFile(); delete db[key]; writeFile(db);
  },
  // Compteur qui expire (essais de code ratés).
  async count(key, ttlSec) {
    ready();
    if (REDIS) { const n = await redis(['INCR', PREFIX + key]); if (n === 1) await redis(['EXPIRE', PREFIX + key, ttlSec]); return n; }
    const now = Date.now(), c = mem[key];
    if (!c || c.until < now) mem[key] = { n: 0, until: now + ttlSec * 1000 };
    return ++mem[key].n;
  },
  async peek(key) {
    ready();
    if (REDIS) return +(await redis(['GET', PREFIX + key])) || 0;
    const c = mem[key]; return c && c.until > Date.now() ? c.n : 0;
  },
  // Verrou court : deux personnes qui enregistrent en même temps ne s'écrasent pas.
  async withLock(key, fn) {
    ready();
    const k = 'lock:' + key, me = Math.random().toString(36).slice(2);
    for (let i = 0; i < 40; i++) {
      let ok;
      if (REDIS) ok = (await redis(['SET', PREFIX + k, me, 'NX', 'PX', 5000])) === 'OK';
      else { ok = !mem[k] || mem[k] < Date.now(); if (ok) mem[k] = Date.now() + 5000; }
      if (ok) {
        try { return await fn(); }
        finally { if (REDIS) { if ((await redis(['GET', PREFIX + k])) === me) await redis(['DEL', PREFIX + k]); } else delete mem[k]; }
      }
      await sleep(75);
    }
    throw Object.assign(new Error('Enregistrement occupé, réessayez.'), { code: 409 });
  },
};
