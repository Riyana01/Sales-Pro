window.UI = {
  el: (id) => document.getElementById(id),
  inr: (n) => (n >= 100000 ? '₹' + (n / 100000).toFixed(1) + ' L' : '₹' + Math.round(n).toLocaleString('en-IN')),
  hhmm: () => new Date().toTimeString().slice(0, 5),
  initials: (s) => s.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase(),
  locate() {   // real GPS in Creator; sample coordinates in mock mode
    return new Promise((ok) => {
      if (CONFIG.MOCK_MODE || !navigator.geolocation) return ok({ lat: 23.5893, lng: 80.8322, acc: 12 });
      navigator.geolocation.getCurrentPosition((p) => ok({ lat: p.coords.latitude, lng: p.coords.longitude, acc: Math.round(p.coords.accuracy) }), () => ok(null), { enableHighAccuracy: true, timeout: 10000 });
    });
  },
  dist(a, b) {   // metres between [lat,lng] pairs
    const r = (x) => x * Math.PI / 180, dl = r(b[0] - a[0]), dg = r(b[1] - a[1]);
    const h = Math.sin(dl / 2) ** 2 + Math.cos(r(a[0])) * Math.cos(r(b[0])) * Math.sin(dg / 2) ** 2;
    return Math.round(12742000 * Math.asin(Math.sqrt(h)));
  },
  pick(capture, cb) {
    const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*,application/pdf'; if (capture) i.capture = capture;
    i.onchange = () => i.files[0] && cb(i.files[0]); i.click();
  },
  err(box, e, retry) { box.innerHTML = `<div class="empty">${e.message || 'Something went wrong'}${retry ? '<br><button class="btn" id="retry">Try again</button>' : ''}</div>`; if (retry) UI.el('retry').onclick = retry; }
};
