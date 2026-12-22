// node tools/test-may-tinh-phi.cjs
const assert = require('node:assert'), c = require('../may-tinh-phi/calc.js');
const near = (a, b, m) => assert(Math.abs(a - b) < 0.01, `${m}: ${a} != ${b}`);
const A = { devs: 1, apps: 1, ramApp: .15, ramDb: .1, cpuApp: 1 / 730, cpuDb: .013 - 1 / 730, db: .5, transfer: 5, busyHours: 5, calls: .1, build: 60, backup: false };
const B = { devs: 1, apps: 1, ramApp: 1, ramDb: 1, cpuApp: .25, cpuDb: .1, db: 2, transfer: 50, busyHours: 730, calls: 1, build: 90, backup: true };
const C = { devs: 3, apps: 5, ramApp: .5, ramDb: .5, cpuApp: .05, cpuDb: .02, db: 2, transfer: 10, busyHours: 146, calls: .2, build: 60, backup: true };
const vs = i => c.vercel(i).usd + c.supabase(i).usd;
near(vs(A), 45, 'A vercel+supabase'); near(c.railway(A).usd, 5, 'A railway'); near(c.railway({ ...A, backup: true }).usd, 20, 'A railway pro');
near(vs(B), 88.98, 'B vercel+supabase'); near(c.railway(B).usd, 30.1, 'B railway');
near(vs(C), 171.92, 'C vercel+supabase'); near(c.railway(C).usd, 62.5, 'C railway');
// Examples printed on /bang-gia/
const e = (apps, ram, db) => c.embra({ apps, ramApp: ram / apps, ramDb: 0, db: db / apps, transfer: 0 }).vnd;
near(e(1, .15, .5), 171000, 'app nhỏ'); near(e(10, 1.5, 10), 1099000, 'agency'); near(e(1, .5, 50), 658000, 'shop');
for (const i of [A, B, C]) for (const f of ['vercel', 'supabase', 'railway']) { const r = c[f](i); near(r.lines.reduce((s, l) => s + l[1], 0), r.usd, f + ' lines'); }
assert.equal(c.supabase({ ...B, ramDb: 64 }), null);
console.log('ok', { A: c.embra(A).vnd, B: c.embra(B).vnd, C: c.embra(C).vnd });
