// ALL data access lives here. MOCK_MODE=true -> mock-data.js, false -> Zoho Creator.
(function () {
  const wait = (v) => new Promise((ok) => setTimeout(() => ok(v), CONFIG.MOCK_DELAY_MS));
  const mock = () => CONFIG.MOCK_MODE;
  const K = () => CONFIG.CREATOR, R = () => K().reports, F = () => K().fields;
  const lakh = (n) => '₹' + (n / 100000).toFixed(1) + ' L';
  const num = (v) => parseFloat(v) || 0;

  async function me() {
    if (me.c) return me.c;
    const p = await CR.init(), email = String(p.loginUser || '').toLowerCase();
    const emp = (await CR.list(R().employee)).find((e) => JSON.stringify(e[F().employee.user] || '').toLowerCase().includes(email));
    if (!emp) throw new Error('No Employee record linked to ' + email);
    return (me.c = emp);
  }
  async function escalationHours() {
    const s = (await CR.list(R().settings))[0];
    return s ? num(s[F().settings.escalation]) : 0;
  }
  function ago(d) {
    const m = Math.round((Date.now() - d) / 60000);
    return m < 60 ? m + ' min' : m < 1440 ? Math.round(m / 60) + ' h' : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  }
  function mapOrder(r, escH) {
    const f = F().order, l = F().line, st = r[f.status], g = K().statusGroups;
    const tab = Object.keys(g).find((k) => g[k].includes(st)) || 'active';
    const lines = r[f.lines] || [], created = CR.parse(r[f.created]) || new Date();
    const hrs = (Date.now() - created) / 3600000, esc = tab === 'accept' && escH && hrs > escH;
    const o = { id: r.ID, status: tab, dealer: CR.disp(r[f.dealer]), when: ago(created),
      product: lines.map((x) => CR.disp(x[l.product])).filter(Boolean).join(' + '),
      bags: lines.reduce((a, x) => a + num(x[l.alt]), 0), mt: lines.reduce((a, x) => a + num(x[l.base]), 0) || num(r[f.totalBase]),
      day: created.toDateString() === new Date().toDateString() ? 'Today' : 'Earlier', source: CR.disp(r[f.source]), ship: CR.disp(r[f.shipTo]),
      dot: esc ? 'red' : st === 'Credit hold' || st === 'On hold' ? 'amber' : 'green',
      label: st === 'Pending acceptance' ? 'To accept' : st === 'Dispatched' ? 'In transit' : st,
      tone: st === 'Pending acceptance' ? 'blue' : st === 'Credit hold' || st === 'On hold' ? 'amber' : 'green' };
    if (st === 'Credit hold') o.flag = { tone: 'amber', text: 'Credit hold', extra: '' };
    if (esc) o.flag = { tone: 'red', text: 'Waiting ' + Math.round(hrs) + ' h', extra: 'Escalated' };
    return o;
  }
  const mine = (e) => `(${F().order.bookedBy} == ${e.ID} || ${F().order.approver} == ${e.ID})`;
  const inList = (arr) => '(' + arr.map((s) => `${F().order.status} == "${s}"`).join(' || ') + ')';

  function bounds(period) {
    const n = new Date(), y = n.getFullYear(), mo = n.getMonth();
    let s, e;
    if (period === 'week') { const d = (n.getDay() + 6) % 7; s = new Date(y, mo, n.getDate() - d); e = new Date(y, mo, n.getDate() - d + 7); }
    else if (period === 'month') { s = new Date(y, mo, 1); e = new Date(y, mo + 1, 1); }
    else if (period === 'quarter') { const q = Math.floor(mo / 3) * 3; s = new Date(y, q, 1); e = new Date(y, q + 3, 1); }
    else if (period === 'half') { const h = mo < 6 ? 0 : 6; s = new Date(y, h, 1); e = new Date(y, h + 6, 1); }
    else { s = new Date(y, 0, 1); e = new Date(y + 1, 0, 1); }
    return { s, e, mult: { week: 1 / 4.33, month: 1, quarter: 3, half: 6, year: 12 }[period] };
  }

  window.API = {
    async getDashboard(period) {
      if (mock()) { const d = MOCK.periods[period]; return wait({ user: MOCK.user, period: d, actions: MOCK.actions, visits: MOCK.todayVisits, orders: MOCK.liveOrders }); }
      const e = await me(), B = bounds(period), o = F().order, today = CR.fmtDate(new Date());
      const [inPeriod, toAccept, dealers, visits, att] = await Promise.all([
        CR.list(R().orders, `${mine(e)} && ${o.created} >= "${CR.fmtDateTime(B.s)}" && ${o.created} < "${CR.fmtDateTime(B.e)}"`),
        CR.list(R().orders, `${o.approver} == ${e.ID} && ${inList(K().statusGroups.accept)}`),
        CR.list(R().dealer, `${F().dealer.assigned} == ${e.ID}`),
        CR.list(R().visits, `${F().visit.salesperson} == ${e.ID} && ${F().visit.date} == "${today}"`),
        CR.list(R().attendance, `${F().attendance.employee} == ${e.ID} && ${F().attendance.date} == "${today}"`)
      ]);
      const sales = inPeriod.filter((r) => r[o.status] !== 'Rejected').reduce((a, r) => a + num(r[o.totalBase]), 0);
      const target = Math.round(num(e[F().employee.target]) * B.mult);
      const daysLeft = Math.max(1, Math.ceil((B.e - Date.now()) / 86400000));
      const cut = Date.now() - K().inactiveDays * 86400000, dl = F().dealer;
      const oldest = toAccept.map((r) => CR.parse(r[o.created])).filter(Boolean).sort((a, b) => a - b)[0];
      const cur = visits.find((v) => v[F().visit.status] === 'In progress');
      const signIn = att[0] && CR.parse(att[0][F().attendance.signIn]);
      return {
        user: { name: CR.disp(e[F().employee.name]) || 'Salesperson', initials: (CR.disp(e[F().employee.name]) || 'S').split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase(),
          territory: CR.disp((e[F().employee.territories] || [])[0]) || '', dealers: dealers.length, onDutySince: signIn ? signIn.toTimeString().slice(0, 5) : null, notifications: 0 },
        period: { sales: Math.round(sales), target, vsLast: null, perDay: Math.max(0, Math.round((target - sales) / daysLeft)), daysLeft,
          orders: inPeriod.length, bags: 0, mt: Math.round(sales),
          outstanding: lakh(dealers.reduce((a, d) => a + num(d[dl.outstanding]), 0)), overdue: lakh(dealers.reduce((a, d) => a + num(d[dl.overdue]), 0)),
          offerDealers: null, inactive: dealers.filter((d) => { const t = CR.parse(d[dl.lastOrder]); return !t || t < cut; }).length },
        actions: { toAccept: toAccept.length, oldestWait: oldest ? ago(oldest) : '-', creditHold: toAccept.filter((r) => r[o.status] === 'Credit hold').length },
        visits: { done: visits.filter((v) => v[F().visit.status] === 'Completed').length, total: visits.length,
          current: cur ? { dealer: CR.disp(cur[F().visit.dealer]), checkIn: (CR.parse(cur[F().visit.checkIn]) || new Date()).toTimeString().slice(0, 5), next: '' } : null },
        orders: inPeriod.map((r) => mapOrder(r)).filter((x) => x.status !== 'done' && x.status !== 'rejected').slice(0, 3)
      };
    },
    async getOrders(tab) {
      if (mock()) return wait({ counts: MOCK.orderCounts, orders: MOCK.orders.filter((x) => x.status === tab) });
      const e = await me(), g = K().statusGroups, escH = await escalationHours();
      const rows = await CR.list(R().orders, `${mine(e)} && ${inList(g[tab])}`);
      const acc = tab === 'accept' ? rows : await CR.list(R().orders, `${mine(e)} && ${inList(g.accept)}`);
      const act = tab === 'active' ? rows : await CR.list(R().orders, `${mine(e)} && ${inList(g.active)}`);
      return { counts: { accept: acc.length, active: act.length }, orders: rows.map((r) => mapOrder(r, escH)) };
    },
    async setOrderStatus(id, status) {   // status = 'active' (accept) or 'rejected'
      if (mock()) { const x = MOCK.orders.find((y) => String(y.id) === String(id)); if (x && status !== 'hold') x.status = status; return wait(x); }
      return CR.update(R().orders, id, { [F().order.status]: status === 'active' ? K().acceptedStatus : status === 'hold' ? 'On hold' : 'Rejected' });
    },
    async getOrder(id) {
      if (mock()) {
        const o = MOCK.orders.find((x) => String(x.id) === String(id)); if (!o) throw new Error('Order not found');
        return wait({ id: o.id, no: 'SO-24-0' + o.id, source: o.source || 'Dealer app', when: o.when + ' ago', dealer: o.dealer, dealerId: (MOCK.dealers.find((d) => d.name === o.dealer) || {}).id, step: { accept: 0, active: 1, done: 4, rejected: 0 }[o.status],
          lines: [{ product: o.product, bags: o.bags, mt: o.mt }], ship: o.ship || 'Main godown', from: 'Maihar Plant',
          credit: { used: 620000, thisOrder: o.mt * 6000, limit: 1000000, overdue: 0, note: 'No overdue · last payment ₹2 L on 15 Dec' }, hint: '4 MT short of the Gold slab — suggest topping up.' });
      }
      const f = F().order, l = F().line, dl = F().dealer, r = (await CR.list(R().orders, `ID == ${id}`))[0];
      if (!r) throw new Error('Order not found');
      const lines = r[f.lines] || [], did = CR.id(r[f.dealer]), d = did ? (await CR.list(R().dealer, `ID == ${did}`))[0] : null;
      const st = r[f.status], created = CR.parse(r[f.created]) || new Date();
      return { id: r.ID, no: r[f.orderNo] || '', source: CR.disp(r[f.source]), when: ago(created) + ' ago', dealer: CR.disp(r[f.dealer]), dealerId: did,
        step: { 'Accepted': 1, 'Sent to ERP': 2, 'Confirmed': 2, 'Dispatched': 3, 'Delivered': 4 }[st] || 0,
        lines: lines.map((x) => ({ product: CR.disp(x[l.product]), bags: num(x[l.alt]), mt: num(x[l.base]) })),
        ship: CR.disp(r[f.shipTo]), from: CR.disp(r[f.supply]),
        credit: d ? { used: num(d[dl.outstanding]), thisOrder: lines.reduce((s, x) => s + num(x[l.value]), 0), limit: num(d[dl.limit]), overdue: num(d[dl.overdue]), note: '' } : null, hint: null };
    }
  };

  // ---- Screens below run on mock data only for now (live Creator wiring comes page by page) ----
  const M = (fn) => async (...x) => { if (!mock()) throw new Error('Live Creator data for this screen is not connected yet'); const r = fn(...x); MOCKSAVE(); return wait(r); };
  const find = (arr, id) => arr.find((x) => String(x.id) === String(id));
  const hhmm = () => new Date().toTimeString().slice(0, 5);
  Object.assign(window.API, {
    getDealers: M(() => ({ total: MOCK.user.dealers, list: MOCK.dealers })),
    getDealer: M((id) => { const d = find(MOCK.dealers, id); if (!d) throw new Error('Dealer not found'); return { ...d, recent: MOCK.orders.filter((o) => o.dealer === d.name).slice(0, 3) }; }),
    getVisits: M(() => MOCK.visits),
    getVisit: M((id) => { const v = find(MOCK.visits, id); if (!v) throw new Error('Visit not found'); return { ...v, d: find(MOCK.dealers, v.dealerId) }; }),
    updateVisit: M((id, p) => Object.assign(find(MOCK.visits, id), p)),
    addVisit: M((dealerId) => { const d = find(MOCK.dealers, dealerId); MOCK.visits.push({ id: 'V' + Date.now(), dealerId, dealer: d.name, status: 'planned', purpose: 'Self-planned visit', by: 'Self-planned' }); }),
    getProducts: M(() => MOCK.products), getSupplyPoints: M(() => MOCK.supply),
    getShipTos: M((id) => MOCK.shipTos[id] || []),
    addShipTo: M((id, s) => { (MOCK.shipTos[id] = MOCK.shipTos[id] || []).push({ ...s, status: 'Pending' }); }),
    placeOrder: M((o) => { MOCK.orders.unshift({ id: Date.now(), dealer: o.dealer, product: o.product, bags: o.bags, mt: o.mt, when: 'just now', day: 'Today', status: o.over ? 'accept' : 'active', dot: o.over ? 'amber' : 'green', source: o.via, ship: o.ship, flag: o.over ? { tone: 'amber', text: 'Credit hold', extra: 'Over limit' } : undefined }); }),
    submitDealer: M(() => true), logShare: M(() => true),
    getDayAhead: M(() => MOCK.dayAhead),
    signIn: M(() => { MOCK.user.onDutySince = hhmm(); }),
    getDayStats: M(() => ({ stats: MOCK.dayStats, missed: MOCK.visits.filter((v) => v.status !== 'done' && v.status !== 'progress').map((v) => ({ id: v.id, dealer: v.dealer })), reasons: MOCK.missReasons, since: MOCK.user.onDutySince })),
    signOut: M(() => { MOCK.user.onDutySince = null; })
  });
})();
