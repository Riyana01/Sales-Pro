(function () {
  const $ = UI.el, id = NAV.param('id'); let v, outcome = '', timer;
  const OUT = ['Order taken', 'Follow-up', 'Payment due', 'No order'];
  const mmss = () => { const s = Math.max(0, Math.floor((Date.now() - v.inAt) / 1000)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  async function checkIn() {
    const loc = await UI.locate(); if (!loc) { NAV.toast('Turn on location to check in'); return; }
    const dist = UI.dist([loc.lat, loc.lng], v.d.geo);
    v = await API.updateVisit(id, { status: 'progress', in: UI.hhmm(), inAt: Date.now(), lat: loc.lat, lng: loc.lng, dist: CONFIG.MOCK_MODE ? 35 : dist }); v.d = v.d || (await API.getVisit(id)).d; render();
  }
  function render() {
    const out = v.dist > CONFIG.GEOFENCE_M;
    $('title').textContent = v.dealer; $('timer').innerHTML = `${mmss()}<small>min in visit</small>`;
    $('body').innerHTML = `
    <div class="card"><div class="stitle">✅ Checked in · ${v.in}</div><div class="mute">Location captured · ${(v.lat || v.d.geo[0]).toFixed(4)}° N, ${(v.lng || v.d.geo[1]).toFixed(4)}° E</div>
      <div class="note ${out ? 'a' : 'g'}">📍 ${v.dist} m from dealer's saved location${out ? ' · outside ' + CONFIG.GEOFENCE_M + ' m geofence (flagged)' : ''}</div></div>
    <div class="card"><div class="stitle">${v.otp ? '✅ Dealer OTP verified' : 'Dealer OTP'}</div><div class="mute">Sent to registered mobile ••••• ${v.d.phone.slice(-4)}</div>
      <div class="otp" style="margin-top:10px">${[0, 1, 2, 3].map((i) => `<input maxlength="1" inputmode="numeric" data-i="${i}" ${v.otp ? 'disabled value="' + CONFIG.MOCK_OTP[i] + '"' : ''}>`).join('')}</div>
      ${v.otp ? '' : `<button class="dash" id="sendotp">Send OTP</button>${CONFIG.MOCK_MODE ? '<div class="mute">Demo code: ' + CONFIG.MOCK_OTP + '</div>' : ''}`}</div>
    <div class="card"><div class="stitle"><span class="num">3</span>During the visit</div>
      <div class="actg"><button class="p" id="take">+ Take order</button><button id="pend">Accept pending</button><button id="pay">₹ Payment promise</button><button id="photo">📷 Shop photo${v.photos ? ' (' + v.photos + ')' : ''}</button></div>
      <div id="payf"></div>
      <div class="mute" style="margin:14px 0 6px">Visit outcome</div><div class="seg" style="grid-auto-flow:row;grid-template-columns:1fr 1fr">${OUT.map((o) => `<button class="${o === outcome ? 'on' : ''}" data-o="${o}">${o}</button>`).join('')}</div>
      <label class="field"><span>Notes</span><textarea id="notes" placeholder="e.g. Will pay ₹1 L by Monday; wants PPC rate">${v.notes || ''}</textarea></label></div>
    <div class="fbar blk"><div style="width:100%"><button class="btn dark-btn" id="end" style="width:100%">⏹ End visit</button><div class="mute" style="text-align:center;margin-top:4px">Records end time and location</div></div></div>`;
    $('take').onclick = () => (location.href = 'new-order.html?dealerId=' + v.dealerId); $('pend').onclick = () => (location.href = 'orders.html?tab=accept');
    $('photo').onclick = () => UI.pick('environment', () => API.updateVisit(id, { photos: (v.photos || 0) + 1 }).then((x) => { v.photos = x.photos; render(); }));
    $('pay').onclick = () => { $('payf').innerHTML = '<div class="two"><label class="field"><span>Amount (₹)</span><input id="pa" type="number" min="0"></label><label class="field"><span>Pay by</span><input id="pd" type="date"></label></div><button class="btn" id="psave">Save promise</button>'; $('psave').onclick = () => { if (!$('pa').value) return NAV.toast('Enter amount'); API.updateVisit(id, { promise: $('pa').value + ' by ' + $('pd').value }).then(() => { NAV.toast('Payment promise saved'); $('payf').innerHTML = ''; }); }; };
    $('body').querySelectorAll('[data-o]').forEach((b) => b.onclick = () => { outcome = b.dataset.o; v.notes = $('notes').value; render(); });
    const ins = [...$('body').querySelectorAll('.otp input')];
    ins.forEach((el, i) => el.oninput = () => { if (el.value && ins[i + 1]) ins[i + 1].focus(); if (ins.every((x) => x.value)) { if (ins.map((x) => x.value).join('') === CONFIG.MOCK_OTP) API.updateVisit(id, { otp: true }).then(() => { v.otp = true; NAV.toast('OTP verified'); render(); }); else NAV.toast('Wrong OTP'); } });
    if ($('sendotp')) $('sendotp').onclick = () => NAV.toast('OTP sent to dealer');
    $('end').onclick = () => {
      if (!v.otp) return NAV.toast('Verify the dealer OTP first'); if (!outcome) return NAV.toast('Choose a visit outcome');
      clearInterval(timer); API.updateVisit(id, { status: 'done', out: UI.hhmm(), mins: Math.round((Date.now() - v.inAt) / 60000), result: outcome, notes: $('notes').value }).then(() => { NAV.toast('Visit ended'); setTimeout(() => (location.href = 'visits.html'), 600); });
    };
  }
  API.getVisit(id).then(async (x) => {
    v = x; if (v.status === 'progress') { render(); timer = setInterval(() => { $('timer').innerHTML = `${mmss()}<small>min in visit</small>`; }, 1000); return; }
    if (NAV.param('start')) { $('body').innerHTML = '<div class="empty">Capturing your location…</div>'; await checkIn(); timer = setInterval(() => { $('timer').innerHTML = `${mmss()}<small>min in visit</small>`; }, 1000); }
    else $('body').innerHTML = '<div class="empty">This visit has not started. <a class="link" href="visits.html">Back to visits</a></div>';
  }).catch((e) => UI.err($('body'), e));
})();
