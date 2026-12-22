(function () {
  const $ = (id) => document.getElementById(id), id = NAV.param('id');
  const STEPS = ['Placed', 'Accepted', 'ERP order', 'Dispatched', 'Delivered'];
  const inr = (n) => (n >= 100000 ? '₹' + (n / 100000).toFixed(1) + ' L' : '₹' + Math.round(n).toLocaleString('en-IN'));
  const back = () => (location.href = 'orders.html');
  $('shade').onclick = back;
  function render(o) {
    const c = o.credit, lim = c ? c.limit : 0, ok = c && c.used + c.thisOrder <= lim;
    $('body').innerHTML = `
    <div class="top"><div><div class="mute">${o.no} · ${o.source ? o.source + ' · ' : ''}${o.when}</div><h2>${o.dealer}</h2></div>
      <div class="tb"><a href="share-dealer.html?id=${o.dealerId || ''}">Share</a><a href="dealer-profile.html?id=${o.dealerId || ''}">Profile</a></div></div>
    <div class="track">${STEPS.map((s, i) => `<div class="${i < o.step ? 'done' : i === o.step ? 'cur' : ''}"><i>${i < o.step ? '✓' : ''}</i>${s}</div>`).join('')}</div>
    <div class="lines">${o.lines.map((l) => `<div><span>${l.product}</span><span>${l.bags} bags · <b>${l.mt} MT</b></span></div>`).join('')}
      <div><span>Ship to · ${o.ship || '-'}</span><span>From · ${o.from || '-'}</span></div></div>
    ${c && lim ? `<div class="credit"><div class="row"><b>Credit check</b><span class="pill ${ok ? 'green' : 'red'}">${ok ? 'WITHIN LIMIT' : 'OVER LIMIT'}</span></div>
      <div class="cbar"><i style="width:${Math.min(100, c.used / lim * 100)}%"></i><i style="width:${Math.min(100, c.thisOrder / lim * 100)}%"></i></div>
      <div class="three"><div>Used<b>${inr(c.used)}</b></div><div>This order<b>≈ ${inr(c.thisOrder)}</b></div><div style="text-align:right">Limit<b>${inr(lim)}</b></div></div>
      <div class="mute" style="margin-top:8px">${c.overdue ? inr(c.overdue) + ' overdue' : 'No overdue'}${c.note ? ' · ' + c.note.replace('No overdue · ', '') : ''}</div></div>` : ''}
    ${o.hint ? `<div class="hint">🎁 ${o.hint}</div>` : ''}`;
    $('sfoot').innerHTML = '<button class="rej" data-a="rejected">Reject</button><button data-a="hold">Hold</button><button class="ok" data-a="active">Accept order</button>';
    $('sfoot').querySelectorAll('button').forEach((b) => b.onclick = () => {
      API.setOrderStatus(id, b.dataset.a).then(() => { NAV.toast({ rejected: 'Order rejected', hold: 'Order on hold', active: 'Order accepted' }[b.dataset.a]); setTimeout(back, 700); })
        .catch((e) => NAV.toast('Could not update: ' + (e.message || 'error')));
    });
  }
  if (!id) { $('body').innerHTML = '<div class="empty">No order selected.</div>'; return; }
  API.getOrder(id).then(render).catch((e) => { $('body').innerHTML = `<div class="empty">Could not load the order.<br>${e.message || ''}</div>`; });
})();
