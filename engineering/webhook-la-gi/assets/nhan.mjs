// Chỗ nhận webhook SePay của một tiệm bánh. Chạy: node nhan.mjs (cần Node 24, gói pg và một PostgreSQL)
import http from 'node:http';
import { createHmac, timingSafeEqual } from 'node:crypto';
import pg from 'pg';

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const KHOA = process.env.SEPAY_WEBHOOK_SECRET;
if (!KHOA) throw new Error('thiếu SEPAY_WEBHOOK_SECRET');

await db.query(`
  create table if not exists khach (ma text primary key, so_du bigint not null default 0);
  create table if not exists giao_dich (id bigint primary key, ma_khach text, so_tien bigint not null, luc timestamptz not null default now());
  create table if not exists viec (id bigint generated always as identity primary key, loai text not null, giao_dich_id bigint not null, xong timestamptz);
  insert into khach (ma) values ('KH1') on conflict do nothing;`);

function dungChuKy(req, body) {
  const luc = req.headers['x-sepay-timestamp'] ?? '';
  const can = Buffer.from('sha256=' + createHmac('sha256', KHOA).update(luc + '.').update(body).digest('hex'));
  const nhan = Buffer.from(req.headers['x-sepay-signature'] ?? '');
  const conMoi = Math.abs(Date.now() / 1000 - Number(luc)) <= 300;
  return conMoi && nhan.length === can.length && timingSafeEqual(nhan, can);
}

async function ghiNhan(gd) {
  const c = await db.connect();
  try {
    await c.query('begin');
    const r = await c.query(
      'insert into giao_dich (id, ma_khach, so_tien) values ($1, $2, $3) on conflict (id) do nothing',
      [gd.id, gd.code, gd.transferAmount]);
    let kq = 'trùng, bỏ qua';
    if (r.rowCount === 1) {
      const k = await c.query('update khach set so_du = so_du + $1 where ma = $2', [gd.transferAmount, gd.code]);
      kq = k.rowCount === 1 ? 'đã cộng tiền' : 'có tiền vào nhưng không rõ của khách nào';
      if (k.rowCount === 1) await c.query("insert into viec (loai, giao_dich_id) values ('gui_mail', $1)", [gd.id]);
    }
    await c.query('commit');
    console.log(gd.id, kq);
  } catch (e) {
    await c.query('rollback');
    throw e;
  } finally {
    c.release();
  }
}

http.createServer(async (req, res) => {
  const manh = [];
  for await (const m of req) manh.push(m);
  const body = Buffer.concat(manh);
  if (!dungChuKy(req, body)) return res.writeHead(401).end();
  try {
    const gd = JSON.parse(body);
    if (gd.transferType === 'in') await ghiNhan(gd); // tiền ra thì không cộng cho ai
    res.writeHead(200, { 'content-type': 'application/json' }).end('{"success":true}');
  } catch (e) {
    console.error(e.message);
    res.writeHead(500).end();
  }
}).listen(process.env.PORT ?? 3000);
