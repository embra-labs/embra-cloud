// Prices checked 2026-12-22 on each vendor's own page. USD unless noted, tax excluded.
(function (root) {
  const P = {
    hours: 730,
    vercel: { seat: 20, credit: 20, cpuHour: 0.16, memGbHour: 0.0133, memGb: 2, perMillionCalls: 0.6, originGb: 0.27, buildMin: 0.014, cdnTb: 1000, cdnTier: 20 },
    supabase: { plan: 25, credit: 10, diskFree: 8, diskGb: 0.125, compute: [['Micro', 1, 10], ['Small', 2, 15], ['Medium', 4, 60], ['Large', 8, 110], ['XL', 16, 210], ['2XL', 32, 410]] },
    railway: { hobby: 5, pro: 20, ramGb: 10, vcpu: 20, volumeGb: 0.15, egressGb: 0.05, hobbyVolume: 5 },
    // VND
    embra: { account: 49000, dbFirst: 79000, dbNext: 49000, dbFirstCount: 3, ramGib: 260000, diskGb: 8000, egressFree: 1000, egressGb: 200 },
  };

  function vercel(i) {
    // Active CPU can't exceed the hours in which one instance is serving requests.
    const cpuHours = Math.min(i.cpuApp * P.hours, i.busyHours);
    const v = P.vercel, n = i.apps;
    const usage = n * (cpuHours * v.cpuHour + v.memGb * i.busyHours * v.memGbHour + i.calls * v.perMillionCalls + i.transfer * v.originGb + i.build * v.buildMin);
    const seats = v.seat * i.devs, over = Math.max(0, usage - v.credit), cdn = n * i.transfer > v.cdnTb ? v.cdnTier : 0;
    return { usd: seats + over + cdn, lines: [['Vercel Pro, ' + i.devs + ' người', seats], ['Vercel usage vượt 20 USD credit', over + cdn]] };
  }

  function supabase(i) {
    const s = P.supabase, size = s.compute.find(c => c[1] >= i.ramDb);
    if (!size) return null;
    const compute = Math.max(0, size[2] * i.apps - s.credit), disk = i.apps * Math.max(0, i.db - s.diskFree) * s.diskGb;
    return { usd: s.plan + compute + disk, lines: [['Supabase Pro', s.plan], ['Supabase compute ' + size[0] + ', ' + i.apps + ' database', compute], ['Supabase disk trên 8 GB', disk]] };
  }

  function railway(i) {
    const r = P.railway, n = i.apps;
    const pro = i.backup || i.devs > 1 || i.db > r.hobbyVolume, plan = pro ? r.pro : r.hobby;
    const ram = n * (i.ramApp + i.ramDb) * r.ramGb, cpu = n * (i.cpuApp + i.cpuDb) * r.vcpu;
    const disk = n * i.db * r.volumeGb * (i.backup ? 2 : 1), egress = n * i.transfer * r.egressGb;
    const usage = ram + cpu + disk + egress;
    return { usd: Math.max(plan, usage), plan: pro ? 'Pro' : 'Hobby', lines: [['RAM', ram], ['CPU', cpu], [i.backup ? 'Volume và backup' : 'Volume', disk], ['Egress', egress], ['Bù cho đủ phí gói ' + plan + ' USD', Math.max(0, plan - usage)]] };
  }

  function embra(i) {
    const e = P.embra, n = i.apps;
    const db = Math.min(n, e.dbFirstCount) * e.dbFirst + Math.max(0, n - e.dbFirstCount) * e.dbNext;
    const ram = n * (i.ramApp + i.ramDb) * e.ramGib, disk = n * i.db * e.diskGb, egress = Math.max(0, n * i.transfer - e.egressFree) * e.egressGb;
    return { vnd: e.account + db + ram + disk + egress, lines: [['Phí tài khoản', e.account], [n + ' database', db], ['RAM', ram], ['Database disk', disk], ['Egress trên 1 TB', egress]] };
  }

  const api = { P, vercel, supabase, railway, embra };
  if (typeof module !== 'undefined') module.exports = api; else root.PhiCalc = api;
})(this);
