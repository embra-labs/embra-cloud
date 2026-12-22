(() => {
  const base = { fx: 26270, card: 2.95 };
  const presets = {
    a: { devs: 1, apps: 1, ramApp: .15, ramDb: .1, cpuApp: .003, cpuDb: .01, db: .5, transfer: 5, busyHours: 5, calls: .1, build: 60, backup: true },
    b: { devs: 1, apps: 1, ramApp: 1, ramDb: 1, cpuApp: .25, cpuDb: .1, db: 2, transfer: 50, busyHours: 300, calls: 1, build: 90, backup: true },
    c: { devs: 3, apps: 5, ramApp: .5, ramDb: .5, cpuApp: .05, cpuDb: .02, db: 2, transfer: 10, busyHours: 146, calls: .2, build: 60, backup: true },
  };
  const form = document.getElementById('f'), out = document.getElementById('out'), buttons = [...form.querySelectorAll('[data-p]')];
  const vnd = n => (Math.round(n / 1000) * 1000).toLocaleString('vi-VN') + 'đ';
  const usd = n => n.toLocaleString('vi-VN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' USD';
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };

  function card(r) {
    const box = el('div', '', 'r'), head = el('div', '', 'h');
    head.append(el('h2', r.name), el('span', r.vnd === null ? 'Chưa tính được' : vnd(r.vnd), 'v'));
    box.append(head, el('p', r.note));
    if (r.vnd !== null) {
      const d = el('details'), dl = el('dl');
      d.open = open.has(r.name);
      d.addEventListener('toggle', () => d.open ? open.add(r.name) : open.delete(r.name));
      r.lines.filter(l => l[1] > 0).forEach(l => dl.append(el('dt', l[0]), el('dd', r.fmt(l[1]))));
      d.append(el('summary', 'Chi tiết'), dl); box.append(d);
    }
    return box;
  }
  const open = new Set();

  function draw() {
    if (!form.checkValidity()) { out.replaceChildren(el('p', 'Có ô đang trống hoặc ngoài khoảng cho phép.', 'small')); return; }
    const i = {};
    form.querySelectorAll('input').forEach(x => { i[x.id] = x.type === 'checkbox' ? x.checked : x.valueAsNumber; });
    const k = i.fx * (1 + i.card / 100), v = PhiCalc.vercel(i), s = PhiCalc.supabase(i), r = PhiCalc.railway(i), e = PhiCalc.embra(i);
    const rows = [
      s ? { name: 'Vercel + Supabase', vnd: (v.usd + s.usd) * k, note: usd(v.usd + s.usd) + ' mỗi tháng, trả bằng thẻ', lines: [...v.lines, ...s.lines], fmt: usd }
        : { name: 'Vercel + Supabase', vnd: null, note: 'Database trên 32 GB RAM, xem bảng giá của Supabase.' },
      { name: 'Railway ' + r.plan, vnd: r.usd * k, note: usd(r.usd) + ' mỗi tháng, trả bằng thẻ' + (i.backup ? '' : ', không có backup ở gói Hobby'), lines: r.lines, fmt: usd },
      { name: 'Embra Cloud', vnd: e.vnd, note: 'Mỗi tháng, chuyển khoản, đã gồm backup', lines: e.lines, fmt: vnd },
    ];
    if (!i.backup && r.plan === 'Pro') rows[1].note = usd(r.usd) + ' mỗi tháng, trả bằng thẻ';
    rows.sort((a, b) => (a.vnd ?? Infinity) - (b.vnd ?? Infinity));
    out.replaceChildren(...rows.map(card));
  }

  function apply(p) {
    Object.entries({ ...base, ...presets[p] }).forEach(([id, x]) => { const n = document.getElementById(id); if (n.type === 'checkbox') n.checked = x; else n.value = x; });
    buttons.forEach(b => b.setAttribute('aria-pressed', b.dataset.p === p));
    draw();
  }
  buttons.forEach(b => b.addEventListener('click', () => apply(b.dataset.p)));
  let sent = false;
  form.addEventListener('input', () => {
    buttons.forEach(b => b.setAttribute('aria-pressed', 'false')); draw();
    if (!sent && window.plausible) { sent = true; plausible('Tinh phi'); }
  });
  form.addEventListener('submit', ev => ev.preventDefault());
  apply('a');
})();
