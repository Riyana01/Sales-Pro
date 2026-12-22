(function () {
  const $ = UI.el, FILTERS = [['all', 'All'], ['overdue', 'Overdue'], ['slab', 'Near slab'], ['inactive', 'Inactive'], ['top', 'Top 10']];
  let f = NAV.param('filter') || 'all', q = '', data = null;
  if (!FILTERS.find((x) => x[0] === f)) f = 'all';
  const row = (d) => `<a class="drow" href="dealer-profile.html?id=${d.id}"><span class="av">${UI.initials(d.name)}<i class="dot ${{ ok: 'green', near: 'amber', over: 'red' }[d.credit]}"></i></span>
    <span class="grow"><b>${d.name}</b><span class="mute">${d.town} · last order ${d.last}</span>${d.chip ? `<span><span class="pill ${d.chip.tone}">${d.chip.text}</span></span>` : ''}</span>
    <span class="mt"><b>${d.mt} MT</b><span class="mute">this month</span></span></a>`;
  function render() {
    $('chips').innerHTML = FILTERS.map(([k, l]) => `<button class="chip ${k === f ? 'on' : ''}" data-f="${k}">${l}</button>`).join('');
    $('chips').querySelectorAll('button').forEach((b) => b.onclick = () => { f = b.dataset.f; render(); });
    let r = data.list.filter((d) => (f === 'all' || f === 'top' || d.tags.includes(f)) && (!q || (d.name + d.code + d.town).toLowerCase().includes(q)));
    if (f === 'top') r = [...r].sort((a, b) => b.mt - a.mt).slice(0, 10);
    $('count').textContent = `${r.length} of ${data.total} dealers`;
    $('list').innerHTML = r.length ? r.map(row).join('') : '<div class="empty">No dealers found.</div>';
  }
  $('q').oninput = (e) => { q = e.target.value.trim().toLowerCase(); if (data) render(); };
  NAV.mountBar('dealers');
  API.getDealers().then((d) => { data = d; render(); }).catch((e) => UI.err($('list'), e));
})();
