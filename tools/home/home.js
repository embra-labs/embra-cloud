// Carries utm_source over to sign-up.
;(function(){var s=new URLSearchParams(location.search).get('utm_source')||'',ok=/^[a-z0-9-]{1,32}$/;
try{if(ok.test(s))sessionStorage.setItem('src',s);else s=sessionStorage.getItem('src')||''}catch(e){}
if(ok.test(s))document.querySelectorAll('a[href="https://console.embra.cloud/"]').forEach(function(a){a.href+='?utm_source='+s})})();
(() => {
  document.body.classList.remove('no-js');
  const $ = id => document.getElementById(id);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => s.replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));

  const menu = document.querySelector('.menu'), drop = $('drop');
  menu.addEventListener('click', () => menu.setAttribute('aria-expanded', String(drop.classList.toggle('open'))));
  const mc = $('mcpcopy'), mst = $('mcpstat');
  mc.addEventListener('click', async () => {
    let t = 'Đã chép';
    try { await navigator.clipboard.writeText($('mcpcmd').textContent); } catch { t = 'Lỗi'; }
    mc.textContent = t; mst.textContent = t;
    setTimeout(() => { mc.textContent = 'Chép'; mst.textContent = ''; }, 1600);
  });

  /* ---------------- the file ---------------- */
  // Each sample carries the classifier's own answer, baked at build time. Edited SQL is sent to the classifier;
  // nothing in this page decides a class.
  const SAMPLES = /*SAMPLES*/[];
  // The local preview server (embra cmd/landing-demo) answers /classify; everywhere else it is embrad's public endpoint (T298).
  const API = /^(127\.0\.0\.1|localhost)$/.test(location.hostname) ? '/classify' : 'https://console.embra.cloud/v1/migrations/classify', LH = 26;
  const NAME = {A: 'Rủi ro thấp', C: 'Lock bảng lâu', D: 'Ngoài transaction', B: 'Đổi hoặc xoá data', P: 'Code của bạn', E: 'Embra không hiểu', F: 'Bị cấm'};
  const file = {i: 4, name: '', result: null, modified: false};
  const listeners = [];
  const stmts = () => file.result.statements || [];
  const empty = () => !file.result.parse_error && !stmts().length;
  const halted = () => !!file.result.parse_error || file.result.class === 'E' || file.result.class === 'F';

  const ta = $('sql'), hl = $('hl'), ln = $('ln'), gt = $('gt'), pos = $('pos'), note = $('g-n'), files = $('files'), code = $('code');
  const TOK = /(--[^\n]*)|('(?:[^']|'')*')|(\$\$[\s\S]*?\$\$)|\b(alter|table|add|column|drop|set|not|null|create|index|concurrently|unique|on|update|delete|from|where|insert|into|values|truncate|select|default|constraint|references|primary|key|foreign|if|exists|cascade|type|using|rename|to|begin|commit|trigger|function|returns|language|stable|as|view|schema|extension|system|database|grant|revoke|reindex|vacuum|full|before|after|for|each|row|execute)\b/gi;
  const paint = () => {
    let out = '', at = 0, m; TOK.lastIndex = 0;
    const v = ta.value;
    while ((m = TOK.exec(v))) {
      out += esc(v.slice(at, m.index)) + `<span class="${m[1] ? 'c' : m[2] || m[3] ? 's' : 'k'}">${esc(m[0])}</span>`;
      at = m.index + m[0].length;
    }
    hl.innerHTML = out + esc(v.slice(at)) + '<span class="caret"></span>\n';
    ln.textContent = v.split('\n').map((_, i) => i + 1).join('\n');
    scroll();
  };
  const scroll = () => { hl.scrollTop = ta.scrollTop; hl.scrollLeft = ta.scrollLeft; ln.style.marginTop = gt.style.marginTop = -ta.scrollTop + 'px'; };
  const caretLine = () => ta.value.slice(0, ta.selectionStart).split('\n').length;
  const where = () => {
    const b = ta.value.slice(0, ta.selectionStart).split('\n');
    pos.textContent = `line ${b.length}, column ${b[b.length - 1].length + 1}`;
    why();
  };
  // The status bar explains one statement: the one under the caret, or the heaviest when the editor is idle.
  const why = () => {
    const st = stmts(), r = file.result, el = $('why');
    if (r.parse_error || !st.length) { el.innerHTML = ''; return; }
    let s = st.find(x => x.class === r.class);
    if (document.activeElement === ta) {
      const l = caretLine(), at = ([...st].reverse().find(x => x.line <= l) || st[0]).line, R = 'ACDBPEF';
      s = st.filter(x => x.line === at).reduce((a, b) => R.indexOf(b.class) > R.indexOf(a.class) ? b : a);
    }
    el.title = s.reason;
    el.innerHTML = `<span class="gr ${s.class}">${s.class}</span><span>${esc(s.reason)}</span>`;
  };

  let lastC = null;
  const render = () => {
    const r = file.result, st = stmts(), c = empty() || r.parse_error ? '' : r.class;
    files.innerHTML = SAMPLES.map((s, i) => {
      const k = i === file.i ? c : s.result.class;
      return `<li><button type="button" data-i="${i}" aria-current="${i === file.i}"><span>${s.name}</span>${k ? `<span class="gr ${k}" aria-label="loại ${k}">${k}</span>` : ''}</button></li>`;
    }).join('');
    $('t-name').textContent = file.name; $('t-mod').hidden = !file.modified;
    const RANK = 'ACDBPEF', byLine = {};
    st.forEach(s => { if (!byLine[s.line] || RANK.indexOf(s.class) > RANK.indexOf(byLine[s.line])) byLine[s.line] = s.class; });
    gt.innerHTML = Object.entries(byLine).map(([l, k]) => `<span class="gr ${k}" style="top:${(l - 1) * LH + 14}px">${k}</span>`).join('');
    const vd = $('vd'), L = $('vd-l');
    vd.dataset.c = c;
    $('vd-name').textContent = r.parse_error ? 'Chưa đọc được SQL' : c ? NAME[c] : 'Chưa có câu lệnh';
    $('vd-next').className = r.parse_error ? 'err' : '';
    $('vd-next').textContent = r.parse_error ? r.parse_error : !c ? 'Gõ hoặc dán SQL vào editor.'
      : halted() ? 'Embra không chạy file này.' : c === 'P' ? 'Đọc SQL rồi mới duyệt.' : 'Chờ bạn duyệt trên production.';
    L.textContent = c;
    if (c !== lastC) { L.classList.remove('in'); void L.offsetWidth; L.classList.add('in'); lastC = c; }
    const has = new Set(st.map(s => s.class));
    document.querySelectorAll('#leg li').forEach(li => li.classList.toggle('has', has.has(li.dataset.c)));
    why();
  };
  const publish = () => { render(); listeners.forEach(f => f()); };
  const load = i => {
    const s = SAMPLES[i];
    Object.assign(file, {i, name: s.name, result: s.result, modified: false});
    ta.value = s.sql; ta.scrollTop = 0; note.textContent = '';
    paint(); where(); publish();
    const cur = files.querySelector('[aria-current="true"]'), nav = files.parentElement;
    if (nav.scrollWidth > nav.clientWidth) nav.scrollLeft = cur.offsetLeft - (nav.clientWidth - cur.offsetWidth) / 2;
  };
  let timer = 0, seq = 0, gen = 0;
  const ask = () => {
    const n = ++seq, g = gen, run = $('run');
    run.classList.add('busy');
    fetch(API, {method: 'POST', body: ta.value}).then(r => r.ok ? r.json() : Promise.reject(r.status)).then(r => {
      if (n !== seq || g !== gen) return;
      const apply = () => { if (g === gen) { note.textContent = ''; stale(false); file.result = r; publish(); } };
      if (r.parse_error && document.activeElement === ta) { note.textContent = 'đang gõ…'; setTimeout(apply, 1500); } else apply();
    }).catch(() => { if (n === seq && g === gen) { note.textContent = 'Chưa nối được máy phân loại'; stale(true); } })
      .finally(() => { if (n === seq) run.classList.remove('busy'); });
  };
  const stale = on => { $('vd').classList.toggle('stale', on); gt.classList.toggle('stale', on); };
  ta.addEventListener('input', () => {
    gen++;
    file.modified = ta.value !== SAMPLES[file.i].sql; $('t-mod').hidden = !file.modified;
    paint(); where(); clearTimeout(timer); timer = setTimeout(ask, 260);
  });
  ta.addEventListener('scroll', scroll);
  ['keyup', 'click'].forEach(e => ta.addEventListener(e, where));
  ta.addEventListener('focus', () => { code.classList.add('live'); where(); });
  ta.addEventListener('blur', () => { code.classList.remove('live'); why(); });
  ta.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); clearTimeout(timer); ask(); } });
  $('run').addEventListener('click', () => { clearTimeout(timer); ask(); ta.focus(); });
  code.addEventListener('click', e => { if (e.target !== ta) ta.focus(); });
  files.addEventListener('click', e => { const b = e.target.closest('button'); if (b) load(+b.dataset.i); });

  /* ---------------- the pipeline ---------------- */
  // It runs by itself up to the approval, then waits for the visitor, as the product does.
  const pipe = $('pipe'), stg = [...pipe.querySelectorAll('.stg')];
  const P = {cur: 0, plan: false, reh: false, approved: false, cancelled: false, deployed: false, seen: false, dep: ''};
  let runId = 0;
  const wait = (ms, f) => { const id = runId; setTimeout(() => { if (id === runId) f(); }, reduce ? 0 : ms); };
  const cells = (el, i, last) => [...el.children].forEach((c, j) => c.className = j < i ? 'on' : j === i ? (last ? 'on' : 'run') : '');
  const badge = (id, cls, text) => { $(id).className = 'badge ' + cls; $(id).textContent = text; };
  const sync = () => {
    const h = halted();
    const done = [P.plan, P.reh, P.approved, P.deployed, false];
    const small = [h ? 'từ chối' : P.plan ? 'planned' : '', P.reh ? 'đạt' : P.plan && !h ? 'rehearsing' : '',
      P.approved ? 'ready' : P.cancelled ? 'cancelled' : P.reh ? 'awaiting_approval' : '', P.dep, ''];
    stg.forEach((s, i) => {
      s.className = 'stg' + (i === P.cur ? ' on' : '') + (h ? (i ? ' off' : ' halt') : done[i] ? ' done' : '') + (i === 2 && P.reh && !P.approved && !P.cancelled && !h ? ' ask' : '');
      const b = s.querySelector('.stg-h');
      b.setAttribute('aria-expanded', i === P.cur); b.disabled = h && i > 0;
      b.querySelector('small').textContent = small[i];
    });
  };
  const open = i => { P.cur = i; sync(); };

  const plan = $('sess-plan').querySelector('small');
  const finishReh = () => { P.reh = true; cells($('reh'), 5); badge('reh-badge', 'ok', 'đạt'); };
  const start = () => {
    runId++;
    Object.assign(P, {cur: 0, plan: false, reh: false, approved: false, cancelled: false, deployed: false, dep: ''});
    const r = file.result, h = halted();
    $('sess-api').hidden = h || empty();
    plan.className = h ? 'no' : empty() ? '' : 'wait';
    plan.textContent = h ? '422 MIGRATION_UNSUPPORTED · ' + (r.parse_error ? 'không đọc được SQL' : stmts().find(s => s.class === 'E' || s.class === 'F').reason) : empty() ? 'chưa có migration' : 'awaiting_approval';
    $('reh-cls').className = 'gr ' + r.class; $('reh-cls').textContent = r.class; $('reh-cls').hidden = empty() || !!r.parse_error; $('reh-name').textContent = file.name;
    cells($('reh'), -1); badge('reh-badge', h || empty() ? '' : 'warn', h ? 'không chạy' : empty() ? 'chưa có gì' : 'rehearsing');
    decReset(); depReset(); rsStep = 0; restore();
    const stacked = matchMedia('(max-width:1100px)').matches, show = i => stacked ? sync() : open(i);
    if (stacked && !h && !empty()) P.cur = 2;
    sync();
    if (h || empty() || !P.seen) return;
    // Stacked layout: stations do not open by themselves (that would push the page around); the approval is open from the start.
    P.plan = true; sync();
    wait(2600, () => {
      show(1);
      [0, 1, 2, 3, 4].forEach(i => wait(560 * i, () => cells($('reh'), i)));
      wait(560 * 5, () => { finishReh(); sync(); wait(900, () => show(2)); });
    });
  };
  stg.forEach((s, i) => s.querySelector('.stg-h').addEventListener('click', () => {
    if (halted() || i === P.cur) return;
    runId++;
    if (!empty()) { P.plan = true; if (i >= 1 && !P.reh) finishReh(); }
    if (P.approved && !P.deployed) { deployDone(); }
    open(i);
  }));

  // 3: the decision. Same rule as the console: type the environment name; a plan that may lose data adds a checkbox.
  const din = $('dec-in'), dok = $('dec-ok'), dno = $('dec-no'), dm = $('dec-m'), chk = $('dec-chk'), risk = $('dec-risk');
  const canApprove = () => !empty() && P.reh && din.value.trim().toLowerCase() === 'production' && (risk.hidden || chk.checked);
  const decSync = () => {
    const v = din.value.trim().toLowerCase();
    din.classList.toggle('good', v === 'production');
    dok.disabled = !canApprove() || P.approved || P.cancelled;
    if (P.approved || P.cancelled) return;
    dm.className = 'dec-m';
    dm.textContent = v && !'production'.startsWith(v) ? 'Chưa khớp. Gõ đúng production; không phân biệt chữ hoa, chữ thường.'
      : v === 'production' && !risk.hidden && !chk.checked ? 'Tick ô chấp nhận ở trên để duyệt.' : '';
  };
  const decReset = () => {
    P.approved = P.cancelled = false;
    din.value = ''; din.disabled = chk.disabled = dno.disabled = false; chk.checked = false; dno.textContent = 'Từ chối';
    risk.hidden = file.result.class !== 'B';
    badge('dec-badge', 'warn', 'Chờ duyệt'); decSync();
  };
  din.addEventListener('input', decSync); chk.addEventListener('change', decSync);
  $('dec').addEventListener('submit', e => {
    e.preventDefault(); if (!canApprove() || P.approved) return;
    runId++; P.approved = true; din.disabled = chk.disabled = dok.disabled = dno.disabled = true;
    badge('dec-badge', 'ok', 'Đã duyệt'); dm.className = 'dec-m ok'; dm.textContent = 'Đã duyệt, deploy đang xếp hàng chạy.';
    sync(); stg[3].querySelector('.stg-h').focus({preventScroll: true}); wait(700, () => { open(3); deploy(); });
  });
  dno.addEventListener('click', () => {
    if (P.cancelled) { decReset(); depReset(); sync(); din.focus(); return; }
    runId++; P.cancelled = true; din.disabled = chk.disabled = dok.disabled = true; dno.textContent = 'Làm lại';
    badge('dec-badge', '', 'Đã huỷ'); dm.className = 'dec-m'; dm.textContent = 'Đã huỷ. Không có gì chạy trên production.';
    depReset(); sync();
  });

  // 4: the release, in the product's own state names.
  const DEP = ['migrating', 'starting', 'switching', 'observing', 'healthy'];
  const LABEL = ['Đang chạy migration', 'Đang khởi động', 'Đang chuyển traffic', 'Đã nhận traffic, đang theo dõi', 'Deploy thành công'];
  const depReset = () => {
    P.deployed = false; P.dep = '';
    cells($('dep'), -1); badge('dep-badge', '', P.cancelled ? 'Đã huỷ' : 'Chờ duyệt');
    $('dep-m').textContent = P.cancelled ? 'Production vẫn chạy bản cũ.' : 'Chờ bạn duyệt ở bước 3.';
  };
  const deployDone = () => {
    P.deployed = true; P.dep = 'healthy'; cells($('dep'), 4, true); badge('dep-badge', 'ok', LABEL[4]); dm.textContent = 'Đã duyệt.';
    $('dep-m').innerHTML = 'Bản mới đã nhận traffic và qua health check. <button type="button" class="again" id="again">Chạy lại</button>';
    $('again').addEventListener('click', () => { start(); });
    sync();
  };
  const deploy = () => {
    $('dep-m').textContent = 'Fail ở bước nào thì revert về bản cũ.';
    [0, 900, 1800, 2700].forEach((t, i) => wait(t, () => { P.dep = DEP[i]; cells($('dep'), i); badge('dep-badge', 'info', LABEL[i]); sync(); }));
    wait(4400, deployDone);
  };

  // 5: restore. The window shown is the 7-day commitment, ending now.
  const rr = $('rs-r'), DAY = 864e5, t1 = Date.now(), t0 = t1 - 7 * DAY;
  const fmt = t => new Date(t).toLocaleString('vi-VN', {timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'});
  let rsStep = 0;
  const restore = () => {
    const t = t0 + (t1 - t0) * rr.value / 1000, b = $('rs-go'), m = $('rs-m');
    rr.style.setProperty('--p', rr.value / 10 + '%');
    $('rs-at').textContent = fmt(t); $('rs-a').textContent = '7 ngày trước';
    m.className = 'dec-m';
    if (rsStep === 0) { b.textContent = 'Tạo bản restore'; badge('rs-badge', 'warn', 'Bước 1/2'); m.textContent = 'Database đang chạy không bị đụng tới.'; }
    if (rsStep === 1) { b.textContent = 'Chuyển sang bản này'; badge('rs-badge', 'warn', 'Bước 2/2'); m.textContent = `Dữ liệu sau ${fmt(t)} sẽ không có trong bản chính.`; }
    if (rsStep === 2) { b.textContent = 'Làm lại'; badge('rs-badge', 'ok', 'Đã chuyển'); m.className = 'dec-m ok'; m.textContent = 'App chạy trên bản restore. Database cũ giữ 72 giờ.'; }
  };
  rr.addEventListener('input', () => { rsStep = 0; restore(); });
  $('rs-go').addEventListener('click', () => { rsStep = (rsStep + 1) % 3; restore(); });

  const size = () => {
    const shut = parseFloat(getComputedStyle(pipe).getPropertyValue('--shut'));
    pipe.style.setProperty('--open', Math.max(320, pipe.clientWidth - 4 * shut - (parseFloat(getComputedStyle(pipe).getPropertyValue('--first')) || 30)) + 'px');
  };
  addEventListener('resize', size); size();
  new IntersectionObserver(es => pipe.classList.toggle('inview', es[0].isIntersecting)).observe(pipe);
  // Start once the top of the pipeline has reached the upper half of the window, so the first station is seen.
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); P.seen = true; start(); } }, {rootMargin: '0px 0px -55% 0px'}).observe(pipe);
  let sig = '';
  listeners.push(() => { const s = file.name + '|' + file.result.class + '|' + stmts().length + '|' + !!file.result.parse_error; if (s !== sig) { sig = s; start(); } });

  /* ---------------- the project ---------------- */
  // The diagram is drawn from this table. A new service is one more entry in SV, its links in LINKS and a place
  // in STEPS; positions, wires and traffic follow. `tier` is the column (0 = the outside world), `row` the lane.
  const ICON = /*ICONS*/{};
  const SV = {
    net: {name: 'Internet', tier: 0, row: 1, plain: true},
    edge: {kind: 'Edge', name: 'edge', tier: 1, row: 1, pill: true, glyph: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>', desc: 'HTTPS tự động và domain riêng cho mọi app.'},
    web: {kind: 'Frontend', name: 'web', icon: 'n-web', meta: 'shop-vn.onembra.com', tier: 2, row: 1, many: true, desc: 'Deploy từ GitHub, Embra tự build từ source.'},
    report: {kind: 'Cron', name: 'report', icon: 'n-cr', meta: '0 3 * * * · UTC', tier: 2, row: 2, desc: 'Cron theo giờ UTC.', toml: '[cron.report]\nschedule = "0 3 * * *"\ncommand = ["node", "dist/report.js"]'},
    recommend: {kind: 'Backend', name: 'recommend', icon: 'n-ai', meta: 'private · Python 3.13', tier: 5, row: 0, desc: 'Python chạy cạnh Node. Giữ nguyên stack của bạn.'},
    api: {kind: 'Backend', name: 'api', icon: 'n-api', meta: 'private · :3000', tier: 3, row: 1, many: true, desc: 'Chung mạng private với database.', toml: '[deploy]\nport = 3000\nhealth_path = "/healthz"\nmigrations = "migrations"\ndatabase = true'},
    worker: {kind: 'Worker', name: 'worker', icon: 'n-wk', meta: 'processes.worker', tier: 3, row: 2, desc: 'Background job.', toml: '[processes.worker]\ncommand = ["node", "dist/worker.js"]'},
    pooler: {kind: 'Connection pooler', name: 'pooler', tier: 4, row: 1, pill: true, soon: true, glyph: '<svg viewBox="0 0 24 24"><path d="M4 6h4l8 12h4M4 18h4l8-12h4M4 12h16"/></svg>', desc: 'Gom connection trước PostgreSQL khi app chạy nhiều bản.'},
    uploads: {kind: 'Bucket', name: 'uploads', icon: 'n-bk', meta: 'S3 · private', tier: 3, row: 0, desc: 'Tương thích S3.'},
    postgres: {kind: 'Database', name: 'postgres', icon: 'n-pg', meta: 'PostgreSQL 18 · private', tier: 5, row: 1, desc: 'PostgreSQL 18 riêng cho từng app, không mở ra internet.'},
    valkey: {kind: 'Cache, queue', name: 'valkey', glyph: '<svg viewBox="0 0 24 24"><path d="m12 3 9 4.5-9 4.5-9-4.5z"/><path d="m3 12 9 4.5 9-4.5M3 16.5 12 21l9-4.5"/></svg>', meta: 'tương thích Redis', tier: 5, row: 2, soon: true, desc: 'Cache và queue tương thích Redis, chung mạng private với app.'},
    backup: {kind: 'Backup', name: 'backup', glyph: '<svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/><path d="M12 7v5l3 2"/></svg>', meta: 'offsite · Hà Nội', tier: 6, row: 0, desc: 'Backup liên tục, có bản offsite tại Hà Nội. Restore theo thời điểm, và Embra tự restore thử.'},
    replica: {kind: 'Database', name: 'replica', icon: 'n-pg', meta: 'standby', tier: 6, row: 1, soon: true, desc: 'Bản standby của PostgreSQL để database không dừng khi một máy hỏng.'}
  };
  // [from, to, what travels, only while this service is absent]
  const LINKS = [['net', 'edge', 'req'], ['edge', 'web', 'req'], ['web', 'api', 'req'], ['web', 'postgres', 'sql', 'api'],
    ['api', 'postgres', 'sql', 'pooler'], ['recommend', 'postgres', 'sql'], ['worker', 'postgres', 'sql', 'pooler'],
    ['api', 'pooler', 'sql'], ['worker', 'pooler', 'sql'], ['pooler', 'postgres', 'sql'],
    ['api', 'uploads', 'req'], ['report', 'worker', 'req'], ['api', 'valkey', 'req'], ['worker', 'valkey', 'req'],
    ['postgres', 'backup', 'sql'], ['postgres', 'replica', 'sql']];
  const STEPS = [['Một app', ['net', 'edge', 'web', 'postgres', 'backup']], ['Tách API', ['api']], ['Việc nền', ['worker', 'report']], ['Đủ bộ', ['uploads', 'recommend']], ['Sắp có', ['pooler', 'valkey', 'replica']]];
  const REAL = 3; // the last step that only shows what runs today; the page stops there by itself
  const IN = ['net', 'edge', 'web'];
  const ROUTES = [[...IN, 'api', 'postgres'], [...IN, 'api', 'postgres'], [...IN, 'postgres'], [...IN, 'api', 'pooler', 'postgres'], [...IN, 'api', 'pooler', 'postgres'],
    [...IN, 'api', 'uploads'], ['report', 'worker', 'postgres'], ['report', 'worker', 'pooler', 'postgres'], ['recommend', 'postgres'],
    [...IN, 'api', 'valkey'], ['report', 'worker', 'valkey'], ['postgres', 'replica'], ['postgres', 'backup']];

  const pj = $('pj'), stage = $('pj-st'), wires = $('pj-e'), NS = 'http://www.w3.org/2000/svg';
  const G = {step: -1, on: new Set(), sel: 'postgres', tall: false, seen: false, auto: true, box: {}};
  const el = {}, wire = {}, ghost = {};
  Object.entries(SV).forEach(([id, s]) => {
    const n = document.createElement(s.plain ? 'div' : 'button');
    n.className = 'nd' + (s.plain ? ' plain' : '') + (s.pill ? ' pill' : '') + (s.soon ? ' soon' : ''); n.id = 'nd-' + id;
    if (s.plain) n.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>${s.name}`;
    else if (s.pill) { n.type = 'button'; n.setAttribute('aria-pressed', 'false'); n.innerHTML = s.glyph + s.name; n.addEventListener('click', () => pick(id)); }
    else {
      n.type = 'button'; n.setAttribute('aria-pressed', 'false');
      n.innerHTML = `<span class="nd-h"><span class="nd-i">${s.glyph || ICON[s.icon]}</span><span><b>${s.name}</b><small>${s.kind}</small></span></span><span class="nd-s"><i></i><em>${s.soon ? 'Sắp có' : 'Online'}</em></span><span class="nd-m">${s.meta}</span>` + (s.many ? '<span class="nd-x">×2</span>' : '');
      n.addEventListener('click', () => pick(id));
    }
    // The second copy of a service that will run as two (HA, not shipped): a real card behind, so it reads as a stack.
    if (s.many) { const g = document.createElement('div'); g.className = 'nd-g'; g.setAttribute('aria-hidden', 'true'); stage.append(g); ghost[id] = g; }
    stage.append(n); el[id] = n;
  });
  LINKS.forEach(([a, b, kind]) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('class', 'w ' + kind + (SV[a].soon || SV[b].soon ? ' soon' : '')); wires.append(p); wire[a + '>' + b] = p; });
  const tag = document.createElement('div'); tag.className = 'pj-file'; stage.append(tag);
  listeners.push(() => { tag.innerHTML = empty() ? '' : `<span class="gr ${file.result.class}">${file.result.class}</span>${esc(file.name)}`; });

  // Columns on wide screens, lanes stacked top to bottom on narrow ones; the same table drives both.
  const layout = () => {
    const tall = G.tall = pj.clientWidth < 1126, B = G.box = {};
    const tiers = [...new Set(Object.values(SV).map(s => s.tier))].sort();
    let W = 0, H = 0;
    const small = s => s.plain || s.pill;
    if (!tall) {
      // Only the columns and rows in use take room, so a small project is drawn close up and the view pulls back as
      // it grows. Hidden cards wait where the cursor is; they get their place in the step that shows them.
      const PW = {net: 110, edge: 104, pooler: 84}, on = id => !G.on.size || G.on.has(id), ids = Object.keys(SV);
      const gap = (a, b) => a === 0 ? 22 : a === 1 ? 34 : b === 4 ? 14 : a === 4 ? 12 : a === 3 && b === 5 ? (on('worker') ? 110 : 72) : a === 2 && b === 5 ? 72 : 38;
      const top = Math.min(...ids.filter(on).map(id => SV[id].row));
      let x = 0, last = -1;
      tiers.forEach(t => {
        const mine = ids.filter(id => SV[id].tier === t), used = mine.some(on);
        if (used && last >= 0) x += gap(last, t);
        mine.forEach(id => { const s = SV[id], w = small(s) ? PW[id] : 200, h = small(s) ? 40 : 110; B[id] = {x, y: (s.row - top) * 150 + (110 - h) / 2, w, h}; });
        if (used) { x += Math.max(...mine.map(id => B[id].w)); last = t; }
      });
    } else {
      const wide = pj.clientWidth > 640, gap = wide ? 28 : 8, full = pj.clientWidth - 24, w = wide ? 200 : Math.min(120, (full - 2 * gap) / 3);
      // Three lanes; row 1 (the path a request takes) is the middle one, so it runs straight down.
      let y = 0;
      const x0 = (full - (3 * w + 2 * gap)) / 2;
      tiers.forEach(t => {
        const ids = Object.keys(SV).filter(id => SV[id].tier === t);
        const hh = small(SV[ids[0]]) ? 36 : wide ? 110 : 56;
        ids.forEach(id => { B[id] = {x: x0 + SV[id].row * (w + gap), y, w, h: hh}; });
        y += hh + (wide ? 34 : 26);
      });
    }
    Object.entries(B).forEach(([id, b]) => { if (tall || !G.on.size || G.on.has(id)) { W = Math.max(W, b.x + b.w); H = Math.max(H, b.y + b.h); } Object.assign(el[id].style, {left: b.x + 'px', top: b.y + 'px', width: b.w + 'px', height: b.h + 'px'}); });
    stage.classList.toggle('tall', tall); stage.classList.toggle('roomy', tall && pj.clientWidth > 640);
    pj.style.height = tall ? H + 150 + 'px' : '';
    const k = Math.min(1.15, (pj.clientWidth - 64) / W, (pj.clientHeight - 104) / H);
    Object.assign(stage.style, {width: W + 'px', height: H + 'px', transform: `translate(-50%, -50%) scale(${tall ? 1 : k})`});
    wires.setAttribute('viewBox', `0 0 ${W} ${H}`); wires.setAttribute('width', W); wires.setAttribute('height', H);
    // Wires are drawn along the flow (u: left to right when wide, top to bottom when stacked) and across it (v).
    // A wire that changes lane does it on a rail between two columns, with rounded corners.
    const at = b => tall ? {u: b.y, len: b.h, v: b.x + b.w / 2} : {u: b.x, len: b.w, v: b.y + b.h / 2};
    const xy = ([u, v]) => tall ? `${v} ${u}` : `${u} ${v}`;
    const round = (pts, r) => {
      const far = (m, n) => Math.abs(m[0] - n[0]) + Math.abs(m[1] - n[1]);
      const step = (m, n, k) => { const f = far(m, n) || 1; return [m[0] + (n[0] - m[0]) * k / f, m[1] + (n[1] - m[1]) * k / f]; };
      let d = 'M' + xy(pts[0]);
      for (let i = 1; i < pts.length - 1; i++) {
        const k = Math.min(r, far(pts[i - 1], pts[i]) / 2, far(pts[i], pts[i + 1]) / 2);
        d += 'L' + xy(step(pts[i], pts[i - 1], k)) + 'Q' + xy(pts[i]) + ' ' + xy(step(pts[i], pts[i + 1], k));
      }
      return d + 'L' + xy(pts[pts.length - 1]);
    };
    const pgAt = at(B.postgres), off = tall ? 17 : 30;
    LINKS.forEach(([a, b]) => {
      const p = B[a], q = B[b];
      let d;
      if (SV[a].tier === SV[b].tier) {
        // Same column: the two cards are neighbours, so the wire is the short straight gap between them.
        if (tall) { const y = p.y + p.h / 2, l = p.x < q.x; d = `M${l ? p.x + p.w : p.x} ${y}H${l ? q.x : q.x + q.w}`; }
        else { const x = p.x + p.w - 28, up = q.y < p.y; d = `M${x} ${up ? p.y : p.y + p.h}V${up ? q.y + q.h : q.y}`; }
      } else {
        const s = at(p), e = at(q), from = [s.u + s.len, s.v], to = [e.u, e.v], pts = [from];
        if (SV[a].tier === 3 && (SV[b].tier === 5 || b === 'pooler')) {
          // Backends and data stores are meshed. A backend joins the trunk (the database's lane) on the first rail and
          // a store off the trunk is reached on the second one, further along, so the two never cross.
          const railA = from[0] + off, railB = pgAt.u - off;
          if (s.v !== pgAt.v) pts.push([railA, s.v], [railA, pgAt.v]);
          if (e.v !== pgAt.v && s.v !== e.v) pts.push([railB, pgAt.v], [railB, e.v]);
          if (s.v === e.v && s.v !== pgAt.v) pts.length = 1;
        } else if (s.v !== e.v) { const mid = (from[0] + to[0]) / 2; pts.push([mid, s.v], [mid, e.v]); }
        pts.push(to);
        d = round(pts, tall ? 12 : 16);
      }
      wire[a + '>' + b].setAttribute('d', d);
    });
    Object.entries(ghost).forEach(([id, g]) => { const b = B[id]; Object.assign(g.style, {left: b.x + 12 + 'px', top: b.y + 12 + 'px', width: b.w + 'px', height: b.h + 'px'}); });
    const pg = B.postgres; Object.assign(tag.style, {left: pg.x + 12 + 'px', top: pg.y - 19 + 'px'});
  };
  const live = (a, b) => { const l = LINKS.find(x => x[0] === a && x[1] === b); return l && G.on.has(a) && G.on.has(b) && !(l[3] && G.on.has(l[3])); };
  const shipped = r => r.every(id => !SV[id].soon);
  const pick = id => {
    const s = SV[id]; G.sel = id;
    Object.entries(el).forEach(([k, n]) => n.setAttribute && !SV[k].plain && n.setAttribute('aria-pressed', k === id));
    $('pj-kind').textContent = s.kind + (s.soon ? ' · sắp có' : ''); $('pj-title').textContent = s.name; $('pj-desc').textContent = s.desc + (s.many && G.step > REAL ? ' Chạy 2 bản để một bản chết app vẫn sống. Sắp có.' : ''); $('pj-code').textContent = s.toml || '';
    const b = $('pj-body'); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
  };
  const grow = (k, quiet) => {
    const before = new Set(G.on);
    G.step = k; G.on = new Set(STEPS.slice(0, k + 1).flatMap(s => s[1]));
    if (!G.tall && before.size && !quiet && !reduce) {
      // Cards slide to their new places; the wires are redrawn at once, so they stay hidden until the cards arrive.
      G.gen = (G.gen || 0) + 1; wires.classList.add('moving'); clearTimeout(G.settle); G.settle = setTimeout(() => wires.classList.remove('moving'), 520);
    }
    layout();
    Object.entries(el).forEach(([id, n]) => {
      const on = G.on.has(id); n.classList.toggle('on', on); if (!SV[id].plain) n.tabIndex = on ? 0 : -1;
      if (on && !before.has(id) && !SV[id].plain && !SV[id].soon && !quiet && !reduce) {
        n.classList.add('dep'); const em = n.querySelector('em'); if (em) em.textContent = 'Deploying';
        setTimeout(() => { n.classList.remove('dep'); if (em) em.textContent = 'Online'; }, 1300);
      }
    });
    LINKS.forEach(([a, b]) => wire[a + '>' + b].classList.toggle('on', live(a, b)));
    stage.classList.toggle('future', k > REAL);
    if (SV[G.sel].many) pick(G.sel);
    [...$('pj-steps').children].forEach((b, i) => b.setAttribute('aria-pressed', i === k));
    tag.style.display = G.on.has('postgres') && !G.tall ? '' : 'none';
    const real = [...G.on].filter(id => !SV[id].plain && !SV[id].soon).length, soon = [...G.on].filter(id => SV[id].soon).length + (k > REAL ? 1 : 0);
    $('pj-n').textContent = `${real} đang chạy` + (soon ? ` · ${soon} sắp có` : '');
    if (!G.on.has(G.sel)) pick('postgres');
  };
  $('pj-steps').innerHTML = STEPS.map((s, i) => `<button type="button" aria-pressed="false" data-k="${i}">${s[0]}</button>`).join('');
  $('pj-steps').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { G.auto = false; G.manual = true; grow(+b.dataset.k); } });

  const logEl = $('pj-log');
  const logLine = (a, b, sql) => {
    const t = new Date().toLocaleTimeString('vi-VN', {hour12: false}), s = document.createElement('span');
    s.textContent = `${t}  ${a} → ${b}` + (sql ? '  sql' : '');
    logEl.prepend(s); while (logEl.children.length > 4) logEl.lastChild.remove();
  };
  $('pj-obs').addEventListener('click', () => {
    Object.entries(el).forEach(([k, n]) => !SV[k].plain && n.setAttribute('aria-pressed', 'false'));
    $('pj-kind').textContent = 'Logs, metrics'; $('pj-title').textContent = 'logs'; $('pj-code').textContent = '';
    $('pj-desc').textContent = 'Log và metrics của mọi service. Agent đọc được qua MCP.';
  });
  // Traffic: a dot rides each wire of a route in turn; the service it reaches blinks once.
  const hop = (route, i) => {
    const a = route[i], b = route[i + 1], p = wire[a + '>' + b];
    if (!p || !live(a, b)) return;
    const dot = document.createElementNS(NS, 'circle'), len = p.getTotalLength(), t0 = performance.now(), ms = 420 + len * 1.4, gen = G.gen;
    const p0 = p.getPointAtLength(0);
    dot.setAttribute('r', 3.5); dot.setAttribute('cx', p0.x); dot.setAttribute('cy', p0.y); dot.setAttribute('class', 'pk ' + (p.classList.contains('sql') ? 'sql' : 'req')); wires.append(dot);
    const tick = t => {
      if (gen !== G.gen) return dot.remove(); // the cards moved under it
      const u = Math.min(1, (t - t0) / ms), pt = p.getPointAtLength(len * (u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u)));
      dot.setAttribute('cx', pt.x); dot.setAttribute('cy', pt.y);
      if (u < 1) return requestAnimationFrame(tick);
      dot.remove(); const n = el[b]; n.classList.remove('hit'); void n.offsetWidth; n.classList.add('hit');
      logLine(a, b, p.classList.contains('sql'));
      if (i + 2 < route.length) hop(route, i + 1);
    };
    requestAnimationFrame(tick);
  };
  setInterval(() => {
    if (!G.seen || reduce || document.hidden) return;
    const ok = ROUTES.filter(r => shipped(r) && r.every((id, i) => i === 0 || live(r[i - 1], id)));
    if (ok.length) hop(ok[Math.floor(Math.random() * ok.length)], 0);
  }, 620);
  new IntersectionObserver(es => {
    G.seen = es[0].isIntersecting;
    if (G.seen && G.auto && G.step < REAL) {
      G.auto = false; let k = G.step;
      const next = () => { if (k < REAL && G.step === k && !G.manual) { grow(++k); setTimeout(next, 1500); } };
      setTimeout(next, 500);
    }
  }, {rootMargin: '0px 0px -40% 0px'}).observe(stage);
  addEventListener('resize', () => grow(G.step, true));
  layout(); grow(reduce ? REAL : 0, true); pick('postgres');
  if (reduce) logEl.innerHTML = '<span>web → api</span><span>api → postgres  sql</span>';

  /* ---------------- the price ---------------- */
  // The two published examples from /bang-gia/, line by line.
  const vnd = n => n.toLocaleString('vi-VN') + 'đ';
  const PRICE = [
    [['Tài khoản', 'mỗi tháng', 49000], ['Database production', '1 × 79.000đ', 79000], ['RAM dùng thật', '0,15 GiB × 260.000đ', 39000], ['Database disk', '0,5 GB × 8.000đ', 4000]],
    [['Tài khoản', 'mỗi tháng', 49000], ['Database production', '3 × 79.000đ + 7 × 49.000đ', 580000], ['RAM dùng thật', '1,5 GiB × 260.000đ', 390000], ['Database disk', '10 GB × 8.000đ', 80000]]
  ];
  let shown = 0;
  const price = i => {
    const rows = PRICE[i], sum = rows.reduce((a, r) => a + r[2], 0);
    document.querySelectorAll('#gia .seg button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.p === i));
    const top = Math.max(...PRICE.map(p => p.reduce((a, r) => a + r[2], 0)));
    [...$('pr-bar').children].forEach((s, k) => s.style.flexGrow = rows[k][2]);
    $('pr-bar').style.setProperty('--w', (sum / top * 100).toFixed(2) + '%');
    $('pr-rows').innerHTML = rows.map((r, k) => `<div><dt><i class="sw${k}"></i>${r[0]}</dt><dd><b>${vnd(r[2])}</b><small>${r[1]}</small></dd></div>`).join('');
    // The total counts to its new value; with reduced motion it is set at once.
    const from = shown, t0 = performance.now(), el = $('pr-total');
    const tick = t => { const u = reduce ? 1 : Math.min(1, (t - t0) / 500), e = 1 - Math.pow(1 - u, 3); el.textContent = vnd(Math.round((from + (sum - from) * e) / 1000) * 1000); if (u < 1) requestAnimationFrame(tick); else shown = sum; };
    requestAnimationFrame(tick);
  };
  document.querySelector('#gia .seg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) price(+b.dataset.p); });
  price(0);

/*METRICS*/

  restore(); load(4);
})();
