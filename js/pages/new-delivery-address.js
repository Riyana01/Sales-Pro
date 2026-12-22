(function () {
  const $ = UI.el, did = NAV.param('dealerId'); let loc = null, dealerName = '';
  $('shade').onclick = () => history.back();
  async function pin() { $('loc').innerHTML = 'Capturing location…'; loc = await UI.locate(); $('loc').innerHTML = loc ? `<b>📍 Location pinned here</b><div class="mute">${loc.lat.toFixed(4)}° N, ${loc.lng.toFixed(4)}° E · tap to re-capture</div>` : 'Could not get location. Tap to retry.'; }
  $('loc').onclick = pin; pin();
  API.getDealers().then((d) => { const x = d.list.find((y) => y.id === did); dealerName = x ? x.name : ''; $('for').textContent = dealerName ? 'for ' + dealerName : ''; });
  $('go').onclick = () => {
    const v = (k) => $(k).value.trim(); if (!v('site') || !v('addr') || !v('city') || !/^\d{6}$/.test(v('pin'))) return NAV.toast('Fill site name, address, city and a 6-digit PIN');
    if (!loc) return NAV.toast('Pin the location first');
    API.addShipTo(did, { name: v('site'), addr: v('addr') + ', ' + v('city') + ' ' + v('pin'), contact: v('cn'), phone: v('ph'), truck: v('truck'), geo: [loc.lat, loc.lng] })
      .then(() => { NAV.toast('Sent to Commercial for approval'); setTimeout(() => history.back(), 700); }).catch((e) => NAV.toast(e.message));
  };
})();
