(function () {
  const $ = UI.el; let selfie = null, loc = null, on = null;
  $('date').textContent = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
  const tick = () => { $('time').textContent = new Date().toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }); }; tick(); setInterval(tick, 20000);
  UI.locate().then((l) => { loc = l; $('loc').textContent = l ? 'Location ±' + l.acc + ' m' : 'Location off'; });
  $('cam').onclick = () => UI.pick('user', (f) => { selfie = f; $('cam').innerHTML = `<img src="${URL.createObjectURL(f)}" style="width:100%;max-height:220px;object-fit:cover;border-radius:12px"><div class="mute">Tap to retake</div>`; });
  Promise.all([API.getDayAhead(), API.getDashboard('month')]).then(([a, d]) => {
    on = d.user.onDutySince;
    $('chip').innerHTML = on ? `<span class="pill green">On duty since ${on}</span>` : '<span class="pill" style="background:#e5e7eb;color:#4b5563">● Signed out</span>';
    $('ahead').innerHTML = `<div class="prow"><span>📍 <b>${a.visits} visits planned</b><div class="mute">${a.byBack} by back office · first: ${a.first}</div></span></div>
      <div class="prow"><span>📥 <b>${a.toAccept} dealer orders to accept</b><div class="mute">Oldest waiting ${a.oldest}</div></span></div>
      <div class="prow"><span>🎯 <b>Today's target · ${a.todayTarget} MT</b><div class="mute">Month ${a.month}</div></span></div>`;
    if (on) { $('cam').style.display = 'none'; $('go').textContent = 'Go to Home'; }
  }).catch((e) => UI.err($('ahead'), e));
  $('go').onclick = () => {
    if (on) return (location.href = 'home.html');
    if (!selfie) return NAV.toast('Take the attendance selfie first'); if (!loc) return NAV.toast('Turn on location');
    API.signIn({ lat: loc.lat, lng: loc.lng }).then(() => { NAV.toast('Day started'); setTimeout(() => (location.href = 'home.html'), 600); }).catch((e) => NAV.toast(e.message));
  };
})();
