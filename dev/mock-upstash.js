// Faux Upstash (API REST Redis) pour tester api/_store.js en mode Redis sans compte.
// Lancer : node dev/mock-upstash.js  (port 8799, jeton « test »)
const http = require('http');
const db = new Map(); // clé → { v, exp }
const alive = (k) => { const e = db.get(k); if (e && e.exp && e.exp < Date.now()) { db.delete(k); return null; } return e || null; };

http.createServer((req, res) => {
  let raw = '';
  req.on('data', (c) => (raw += c));
  req.on('end', () => {
    const send = (code, o) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
    if (req.headers.authorization !== 'Bearer test') return send(401, { error: 'Unauthorized' });
    let cmd; try { cmd = JSON.parse(raw); } catch (e) { return send(400, { error: 'bad json' }); }
    const [op, k, v, ...rest] = cmd.map(String);
    const e = alive(k);
    switch (op.toUpperCase()) {
      case 'GET': return send(200, { result: e ? e.v : null });
      case 'DEL': return send(200, { result: db.delete(k) ? 1 : 0 });
      case 'INCR': { const n = (e ? +e.v : 0) + 1; db.set(k, { v: String(n), exp: e && e.exp }); return send(200, { result: n }); }
      case 'EXPIRE': if (e) e.exp = Date.now() + +v * 1000; return send(200, { result: e ? 1 : 0 });
      case 'SET': {
        const opts = rest.map((x) => x.toUpperCase());
        if (opts.includes('NX') && e) return send(200, { result: null });
        const px = opts.indexOf('PX');
        db.set(k, { v, exp: px >= 0 ? Date.now() + +rest[px + 1] : 0 });
        return send(200, { result: 'OK' });
      }
      default: return send(400, { error: 'ERR unknown command ' + op });
    }
  });
}).listen(8799, () => console.log('faux Upstash sur http://localhost:8799'));
