(function () {
  const $ = (id) => document.getElementById(id);
  const PERIODS = [['week', 'Week'], ['month', 'Month'], ['quarter', 'Quarter'], ['half', 'Half-year'], ['year', 'Year']];
  let period = CONFIG.DEFAULT_PERIOD;
  const LAB = { week: 'week', month: 'month', quarter: 'quarter', half: 'half-year', year: 'year' };

  function chips() {
    $('chips').innerHTML = PERIODS.map(([k, l]) => `<button class="chip ${k === period ? 'on' : ''}" data-p="${k}">${l}</button>`).join('');
    $('chips').querySelectorAll('button').forEach((b) => b.onclick = () => { period = b.dataset.p; load(); });
  }
  function donut(pct) {
    const r = 44, c = 2 * Math.PI * r;
    return `<svg width="104" height="104" viewBox="0 0 104 104"><circle cx="52" cy="52" r="${r}" fill="none" stroke="#e5e7eb" stroke-width="10"/>
      <circle cx="52" cy="52" r="${r}" fill="none" stroke="var(--blue)" stroke-width="10" stroke-linecap="round" stroke-dasharray="${c * Math.min(pct, 100) / 100} ${c}"/></svg>
      <div><strong>${pct}%</strong>of target</div>`;
  }
  function render(d) {
    const u = d.user, p = d.period, a = d.actions, v = d.visits, pct = Math.round(p.sales / p.target * 100);
    $('avatar').textContent = u.initials; $('name').textContent = u.name;
    $('terr').textContent = `${u.territory} · ${u.dealers} dealers`;
    $('duty').innerHTML = u.onDutySince ? `<span class="d"></span>On duty since ${u.onDutySince} · <a href="end-day.html">End day</a>` : `<a href="attendance.html">Start day</a>`;
    $('bellcount').textContent = u.notifications; $('bellcount').style.display = u.notifications ? '' : 'none';
    $('content').innerHTML = `
    <section class="card"><div class="target"><div class="donut">${donut(pct)}</div><div>
      <div class="mute">${period === 'month' ? 'MONTH' : period.toUpperCase()} SALES</div>
      <div class="sales">${p.sales.toLocaleString('en-IN')} <small>/ ${p.target.toLocaleString('en-IN')} MT</small></div>
      ${p.vsLast == null ? '' : `<span class="pill green">▲ ${p.vsLast}% vs last ${LAB[period]}</span>`}
      <div class="mute" style="margin-top:6px">Need ${p.perDay} MT/day · ${p.daysLeft} days left</div></div></div></section>
    <div class="sec">Needs your action</div>
    <div class="act"><a class="a1" href="orders.html?tab=accept">${NAV.svg('inbox')}<strong>${a.toAccept}</strong>To accept · oldest ${a.oldestWait}</a>
      <a class="a2" href="orders.html?tab=hold">${NAV.svg('alert')}<strong>${a.creditHold}</strong>On credit hold</a></div>
    <section class="card"><div class="row"><b>Today's visits</b><span class="link"><a href="visits.html">Plan</a> · <a href="visits.html?tab=nearby">Nearby</a></span></div>
      <div class="prog"><div class="bigrow"><i style="width:${v.total ? v.done / v.total * 100 : 0}%"></i></div><b>${v.done} of ${v.total} done</b></div>
      ${v.current ? `<a class="visit" href="visit-progress.html"><span class="dot"></span><div><b>In visit · ${v.current.dealer}</b><div class="mute">Checked in ${v.current.checkIn} · OTP verified · next: ${v.current.next}</div></div>${NAV.svg('chev')}</a>` : ''}</section>
    <section class="card"><div class="row"><b>Live orders</b><a class="link" href="orders.html">View all</a></div>
      ${d.orders.map((o) => `<a class="order" href="order-details.html?id=${o.id}"><span class="ic ${o.tone}">${NAV.svg('box')}</span><span class="grow"><b>${o.dealer}</b><span class="mute">${o.product} · ${o.bags} bags · ${o.mt} MT</span></span>
        <span style="text-align:right"><span class="pill ${o.tone}">${o.label || o.status}</span><div class="mute">${o.when}</div></span></a>`).join('')}</section>
    <div class="sec">${period === 'month' ? 'Month' : 'Period'} at a glance</div>
    <div class="tiles">
      <a href="orders.html"><span class="th"><span class="ti">${NAV.svg('orders')}</span>${NAV.svg('chev')}</span><span class="mute">Orders</span><strong>${p.orders}</strong><span class="mute">${p.bags.toLocaleString('en-IN')} bags · ${p.mt} MT</span></a>
      <a href="dealers.html?filter=overdue"><span class="th"><span class="ti">${NAV.svg('rupee')}</span>${NAV.svg('chev')}</span><span class="mute">Outstanding</span><strong>${p.outstanding}</strong><span style="color:var(--red);font-size:12px">${p.overdue} overdue</span></a>
      <a href="dealers.html?filter=slab"><span class="th"><span class="ti">${NAV.svg('gift')}</span>${NAV.svg('chev')}</span><span class="mute">Offer chances</span><strong>${p.offerDealers == null ? '-' : p.offerDealers + ' dealers'}</strong><span style="color:var(--green);font-size:12px">close to next slab</span></a>
      <a href="dealers.html?filter=inactive"><span class="th"><span class="ti">${NAV.svg('clock')}</span>${NAV.svg('chev')}</span><span class="mute">Inactive dealers</span><strong>${p.inactive}</strong><span style="color:var(--amber);font-size:12px">no order in 15 days</span></a></div>${CONFIG.MOCK_MODE ? '' : '<p class="mute" style="text-align:center;margin:16px"><a class="link" href="debug.html">Check Creator setup</a></p>'}`;
  }
  function load() {
    chips(); $('content').innerHTML = '<div class="skeleton"></div><div class="skeleton"></div>';
    API.getDashboard(period).then(render).catch((e) => { $('content').innerHTML = `<div class="empty">Could not load the dashboard.<br>${e.message}<br><button class="btn" id="retry">Try again</button></div>`; $('retry').onclick = load; });
  }
  $('bell').innerHTML = NAV.svg('bell') + '<b id="bellcount"></b>';
  NAV.mountBar('home'); load();
})();
