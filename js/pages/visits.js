(function () {
  const $ = UI.el; let tab = NAV.param('tab') === 'nearby' ? 'nearby' : 'plan', visits = [], dealers = [];
  $('date').textContent = new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
  function item(v) {
    const mark = v.status === 'done' ? '✓' : '', st = { done: ['green', 'Done'], progress: ['green', 'In progress'], next: ['blue', 'Next · ' + v.km + ' km'], planned: ['', 'Planned'] }[v.status];
    const info = v.status === 'done' ? `In ${v.in} · Out ${v.out} · ${v.mins} min · ${v.result}` : v.status === 'progress' ? `Checked in ${v.in}` : `Purpose: ${v.purpose}`;
    const btn = v.status === 'progress' ? `<a href="visit-progress.html?id=${v.id}"><button class="btn">Continue visit</button></a>` : v.status === 'next' ? `<a href="visit-progress.html?id=${v.id}&start=1"><button class="btn blue">📍 Start visit · check in</button></a>` : '';
    return `<div class="tl"><span class="c ${v.status}">${mark}</span><div class="grow"><div class="row"><b>${v.dealer}</b>${st[0] ? `<span class="pill ${st[0]}">${st[1]}</span>` : `<span class="pill" style="background:#f3f4f6;color:var(--mute)">${st[1]}</span>`}</div>
      <div class="mute">${info}</div><div class="mute">${v.by}${v.otp ? ' · OTP verified' : ''}</div>${btn}</div></div>`;
  }
  function render() {
    document.querySelectorAll('#tabs button').forEach((b) => b.classList.toggle('on', b.dataset.t === tab));
    if (tab === 'nearby') {
      $('sum').innerHTML = ''; $('list').innerHTML = '<div class="card"><b>Nearby dealers</b>' + [...dealers].sort((a, b) => a.km - b.km).map((d) => `<div class="drow"><span class="av">${UI.initials(d.name)}</span><span class="grow"><b>${d.name}</b><span class="mute">${d.town} · ${d.km} km</span></span><a class="link" data-add="${d.id}">+ Plan</a></div>`).join('') + '</div>';
      $('list').querySelectorAll('[data-add]').forEach((a) => a.onclick = () => API.addVisit(a.dataset.add).then(() => { NAV.toast('Added to today\'s plan'); tab = 'plan'; load(); }));
      return;
    }
    const done = visits.filter((v) => v.status === 'done').length;
    $('sum').innerHTML = `<div class="strip"><div><b>${done}<small class="mute"> / ${visits.length}</small></b><span class="mute">Visits done</span></div><div><b>2</b><span class="mute">Orders taken</span></div><div><b>38 km</b><span class="mute">Travelled</span></div></div>`;
    $('list').innerHTML = `<div class="card">${visits.map(item).join('')}<button class="dash" id="add">+ Add visit to today's plan</button><div id="pick"></div></div>`;
    $('add').onclick = () => {
      $('pick').innerHTML = `<select id="sel"><option value="">Choose dealer</option>${dealers.map((d) => `<option value="${d.id}">${d.name}</option>`).join('')}</select>`;
      $('sel').onchange = (e) => e.target.value && API.addVisit(e.target.value).then(() => { NAV.toast('Visit added'); load(); });
    };
  }
  function load() { Promise.all([API.getVisits(), API.getDealers()]).then(([v, d]) => { visits = v; dealers = d.list; render(); }).catch((e) => UI.err($('list'), e, load)); }
  document.querySelectorAll('#tabs button').forEach((b) => b.onclick = () => { tab = b.dataset.t; render(); });
  NAV.mountBar('visits'); load();
})();
