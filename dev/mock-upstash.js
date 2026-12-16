// Faux Redis pour tester api/_store.js sans compte :
//  - API REST façon Upstash sur le port 8799 (jeton « test ») ;
//  - protocole Redis classique (RESP) sur le port 8798, pour REDIS_URL=redis://localhost:8798
// Lancer : node dev/mock-upstash.js
const http = require('http');
const net = require('net');
const db = new Map(); // clé → { v, exp }
const alive = (k) => { const e = db.get(k); if (e && e.exp && e.exp < Date.now()) { db.delete(k); return null; } return e || null; };

function exec(cmd) {
  const [op, k, v, ...rest] = cmd.map(String);
  const e = alive(k);
  switch (op.toUpperCase()) {
    case 'GET': return e ? e.v : null;
    case 'DEL': return db.delete(k) ? 1 : 0;
    case 'INCR': { const n = (e ? +e.v : 0) + 1; db.set(k, { v: String(n), exp: e && e.exp }); return n; }
    case 'EXPIRE': if (e) e.exp = Date.now() + +v * 1000; return e ? 1 : 0;
    case 'SET': {
      const opts = rest.map((x) => x.toUpperCase());
      if (opts.includes('NX') && e) return null;
      const px = opts.indexOf('PX');
      db.set(k, { v, exp: px >= 0 ? Date.now() + +rest[px + 1] : 0 });
      return 'OK';
    }
    case 'PING': return 'PONG';
    default: throw new Error('ERR unknown command ' + op);
  }
}

http.createServer((req, res) => {
  let raw = '';
  req.on('data', (c) => (raw += c));
  req.on('end', () => {
    const send = (code, o) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
    if (req.headers.authorization !== 'Bearer test') return send(401, { error: 'Unauthorized' });
    try { send(200, { result: exec(JSON.parse(raw)) }); } catch (e) { send(400, { error: e.message }); }
  });
}).listen(8799);

// RESP : tableaux de chaînes en entrée, réponses simples.
function enc(r) {
  if (r === null) return '$-1\r\n';
  if (typeof r === 'number') return ':' + r + '\r\n';
  if (r === 'OK' || r === 'PONG') return '+' + r + '\r\n';
  return '$' + Buffer.byteLength(r) + '\r\n' + r + '\r\n';
}
net.createServer((sock) => {
  let buf = Buffer.alloc(0);
  sock.on('data', (d) => {
    buf = Buffer.concat([buf, d]);
    for (;;) {
      let i = 0;
      const line = () => { const j = buf.indexOf('\r\n', i); if (j < 0) return null; const s = buf.slice(i, j).toString(); i = j + 2; return s; };
      const head = line(); if (head === null || head[0] !== '*') return;
      const n = +head.slice(1), args = [];
      for (let a = 0; a < n; a++) {
        const l = line(); if (l === null) return;
        const len = +l.slice(1); if (buf.length < i + len + 2) return;
        args.push(buf.slice(i, i + len).toString()); i += len + 2;
      }
      buf = buf.slice(i);
      try { sock.write(enc(exec(args))); } catch (e) { sock.write('-' + e.message + '\r\n'); }
    }
  });
  sock.on('error', () => {});
}).listen(8798, () => console.log('faux Redis : REST http://localhost:8799, RESP redis://localhost:8798'));
