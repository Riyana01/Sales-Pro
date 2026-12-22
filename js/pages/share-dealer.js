(function () {
  const $ = UI.el, id = NAV.param('id'); let d, ch = 'WhatsApp', item = 'out', per = 'month';
  const ITEMS = [['out', 'PDF', 'Outstanding statement', 'Ledger PDF with ageing'], ['perf', 'PDF', 'Performance statement', 'Purchase vs target, growth'], ['pay', '₹', 'Payment reminder', 'Overdue amount'], ['offer', '%', 'Offer & slab status', 'Distance to next slab'], ['ord', 'ORD', 'Order status', 'Latest order · stage'], ['cr', 'CR', 'Credit status', 'Limit, used, available']];
  const PER = ['month', 'quarter', 'year', 'custom'];
  function text() {
    const body = { out: `Your statement for this ${per} is attached.\nOutstanding: ${UI.inr(d.outstanding)} · Overdue: ${UI.inr(d.overdue)}`,
      perf: `Your purchase this ${per}: ${d.mt} MT against target ${d.target} MT.`, pay: d.overdue ? `This is a reminder that ${UI.inr(d.overdue)} is overdue. Please arrange the payment.` : 'Your account has no overdue amount. Thank you.',
      offer: d.slabName ? `${d.slabNeed} MT more this month unlocks the ${d.slabName} slab benefit.` : 'No slab offer is running for you right now.',
      ord: d.recent[0] ? `Latest order: ${d.recent[0].product} · ${d.recent[0].mt} MT.` : 'You have no recent order.', cr: `Credit limit ${UI.inr(d.limit)}, used ${UI.inr(d.used)}, available ${UI.inr(d.limit - d.used)}.` }[item];
    return `Dear ${d.name},\n${body}\n— KJS Cement`;
  }
  function render() {
    $('tabs').innerHTML = ['WhatsApp', 'SMS', 'Email'].map((c) => `<button class="${c === ch ? 'on' : ''}" data-c="${c}">${c}</button>`).join('');
    $('items').innerHTML = ITEMS.map(([k, ic, t, s]) => `<div class="opt ${k === item ? 'on' : ''}" data-k="${k}"><span class="ic">${ic}</span><span class="grow"><b>${t}</b><span class="mute">${s}</span></span><span>${k === item ? '●' : '○'}</span></div>`).join('');
    $('per').innerHTML = PER.map((p) => `<button class="chip ${p === per ? 'on' : ''}" data-p="${p}">${p[0].toUpperCase() + p.slice(1)}</button>`).join('');
    $('prev').textContent = text(); $('send').textContent = 'Send on ' + ch;
    $('tabs').querySelectorAll('button').forEach((b) => b.onclick = () => { ch = b.dataset.c; render(); });
    $('items').querySelectorAll('.opt').forEach((o) => o.onclick = () => { item = o.dataset.k; render(); });
    $('per').querySelectorAll('button').forEach((b) => b.onclick = () => { per = b.dataset.p; render(); });
  }
  $('shade').onclick = () => history.back();
  $('send').onclick = () => {
    const t = encodeURIComponent(text()), p = d.phone;
    API.logShare({ dealer: d.id, item, per, ch }).then(() => { NAV.toast('Logged in communication history'); window.open(ch === 'WhatsApp' ? `https://wa.me/91${p}?text=${t}` : ch === 'SMS' ? `sms:${p}?body=${t}` : `mailto:?subject=KJS Cement&body=${t}`, '_blank'); }).catch((e) => NAV.toast(e.message));
  };
  API.getDealer(id).then((x) => { d = x; $('who').textContent = d.name + ' · +91 ••••• ' + d.phone.slice(-4); render(); }).catch((e) => UI.err($('items'), e));
})();
