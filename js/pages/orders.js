(function () {
  const $ = (id) => document.getElementById(id);
  const TABS = [['accept', 'To accept'], ['active', 'Active'], ['done', 'Done'], ['rejected', 'Rejected']];
  const q = NAV.param('tab');
  let tab = q === 'hold' ? 'accept' : (TABS.find((t) => t[0] === q) ? q : 'accept');

  function tabs(counts) {
    $('tabs').innerHTML = TABS.map(([k, l]) => `<button data-t="${k}" class="${k === tab ? 'on' : ''}">${l}${counts[k] ? `<i class="${k === 'accept' ? 'hot' : ''}">${counts[k]}</i>` : ''}</button>`).join('');
    $('tabs').querySelectorAll('button').forEach((b) => b.onclick = () => { tab = b.dataset.t; load(); });
  }
  function card(o) {
    const tags = o.flag ? `<span class="pill ${o.flag.tone}">${o.flag.text}</span><span>${o.flag.extra}</span>`
      : `<span class="pill blue">${o.source || 'Order'}</span><span>${o.ship ? 'Ship to: ' + o.ship : ''}</span>`;
    const acts = tab === 'accept' ? `<div class="acts"><button data-a="rejected" data-id="${o.id}">Reject</button><button data-r="${o.id}">Review</button><button class="ok" data-a="active" data-id="${o.id}">Accept</button></div>`
      : `<div class="acts" style="grid-template-columns:1fr"><button data-r="${o.id}">Review</button></div>`;
    return `<div class="oc"><div class="nm"><span class="dot ${o.dot}"></span><span>${o.dealer}</span><span>${o.when}</span></div>
      <div class="meta">${o.product} · ${o.bags} bags · ${o.mt} MT</div><div class="tags">${tags}</div>${acts}</div>`;
  }
  function render(d) {
    tabs(d.counts);
    if (!d.orders.length) { $('list').innerHTML = '<div class="empty">No orders here yet.</div>'; return; }
    let html = '', last = '';
    d.orders.forEach((o) => { if (o.day !== last) { html += `<div class="day">${o.day.toUpperCase()}</div>`; last = o.day; } html += card(o); });
    $('list').innerHTML = html + '<div class="foot">Showing last 7 days · <a class="link" href="#">See older orders</a></div>';
    $('list').querySelectorAll('[data-r]').forEach((b) => b.onclick = () => location.href = `order-details.html?id=${b.dataset.r}`);
    $('list').querySelectorAll('[data-a]').forEach((b) => b.onclick = () => {
      API.setOrderStatus(b.dataset.id, b.dataset.a).then(() => { NAV.toast(b.dataset.a === 'active' ? 'Order accepted' : 'Order rejected'); load(); });
    });
  }
  function load() {
    $('list').innerHTML = '<div class="skeleton"></div><div class="skeleton"></div>';
    API.getOrders(tab).then(render).catch((e) => { $('list').innerHTML = `<div class="empty">Could not load orders.<br>${e.message}<br><button class="btn" id="retry">Try again</button></div>`; $('retry').onclick = load; });
  }
  $('sbtn').innerHTML = NAV.svg('search');
  NAV.mountBar('orders'); load();
})();
