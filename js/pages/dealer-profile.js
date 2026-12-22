(function () {
  const $ = UI.el, id = NAV.param('id');
  const TAB = { accept: 'To accept', active: 'Active', done: 'Delivered', rejected: 'Rejected' };
  $('shade').onclick = () => (location.href = 'dealers.html');
  API.getDealer(id).then((d) => {
    const avail = d.limit - d.used, tot = d.ageing.reduce((a, b) => a + b, 0) || 1, pct = Math.min(100, d.mt / d.target * 100);
    $('body').innerHTML = `
    <div class="profhead"><span class="av">${UI.initials(d.name)}</span><div><div class="big">${d.name}</div><div class="mute">${d.code} · ${d.town} · ${d.owner}</div></div></div>
    <div class="quick"><a href="tel:${d.phone}">Call</a><a href="https://wa.me/91${d.phone}" target="_blank">WhatsApp</a><a href="share-dealer.html?id=${d.id}">Share</a><a class="p" href="new-order.html?dealerId=${d.id}">+ New order</a></div>
    <div class="kpis"><div>Credit available<b>${UI.inr(avail)}</b><div class="bar2"><i style="width:${Math.min(100, d.used / d.limit * 100)}%"></i></div>${UI.inr(d.used)} used of ${UI.inr(d.limit)}</div>
      <div>Month target<b>${d.mt} / ${d.target} MT</b><div class="bar2"><i style="width:${pct}%;background:var(--blue)"></i></div><span style="color:${d.vs >= 0 ? 'var(--green)' : 'var(--red)'}">${d.vs >= 0 ? '▲' : '▼'} ${Math.abs(d.vs)}% vs last month</span></div></div>
    <div class="row" style="margin-top:16px"><b>Outstanding ${UI.inr(d.outstanding)}</b><b style="color:${d.overdue ? 'var(--red)' : 'var(--green)'}">${d.overdue ? UI.inr(d.overdue) + ' overdue' : 'No overdue'}</b></div>
    <div style="display:flex;height:8px;border-radius:8px;overflow:hidden;margin:8px 0"><i style="width:${d.ageing[0] / tot * 100}%;background:var(--green)"></i><i style="width:${d.ageing[1] / tot * 100}%;background:#d97706"></i><i style="width:${d.ageing[2] / tot * 100}%;background:var(--red)"></i></div>
    <div class="row mute"><span>0–30 days ${UI.inr(d.ageing[0])}</span><span>31–45 ${UI.inr(d.ageing[1])}</span><span>45+ ${UI.inr(d.ageing[2])}</span></div>
    ${d.offers.length ? `<div class="note g" style="margin-top:16px"><b>Offers to pitch</b>${d.offers.map((o) => `<div style="margin-top:6px">• ${o}</div>`).join('')}</div>` : ''}
    <div class="row" style="margin-top:16px"><b>Recent orders</b><a class="link" href="orders.html">All orders</a></div>
    ${d.recent.length ? d.recent.map((o) => `<div class="prow"><span>${o.product} · ${o.mt} MT</span><span class="pill blue">${TAB[o.status]}</span><span class="mute">${o.when}</span></div>`).join('') : '<div class="mute" style="margin-top:8px">No recent orders.</div>'}`;
  }).catch((e) => UI.err($('body'), e));
})();
