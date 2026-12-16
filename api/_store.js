// Stockage clé → valeur JSON.
// En ligne (Vercel) : Redis Upstash par son API REST, si KV_REST_API_URL / KV_REST_API_TOKEN sont définis.
// En local (prototype) : un fichier .data/suivi.json, exclu de git et du déploiement.
const fs = require('fs');
const path = require('path');

const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const PREFIX = 'suivi:';

async function redis(cmd) {
  const r = await fetch(URL_, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd),
  });
  if (!r.ok) throw new Error('stockage indisponible');
  return (await r.json()).result;
}

const FILE = path.join(__dirname, '..', '.data', 'suivi.json');
function readFile() { try { return JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch (e) { return {}; } }
function writeFile(db) { fs.mkdirSync(path.dirname(FILE), { recursive: true }); fs.writeFileSync(FILE, JSON.stringify(db, null, 1)); }

module.exports = {
  mode: URL_ && TOKEN ? 'redis' : 'fichier',
  async get(key) {
    if (URL_ && TOKEN) { const v = await redis(['GET', PREFIX + key]); return v ? JSON.parse(v) : null; }
    const db = readFile(); return db[key] === undefined ? null : db[key];
  },
  async set(key, val) {
    if (URL_ && TOKEN) { await redis(['SET', PREFIX + key, JSON.stringify(val)]); return; }
    const db = readFile(); db[key] = val; writeFile(db);
  },
  async del(key) {
    if (URL_ && TOKEN) { await redis(['DEL', PREFIX + key]); return; }
    const db = readFile(); delete db[key]; writeFile(db);
  },
};
