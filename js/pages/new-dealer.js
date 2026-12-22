(function () {
  const $ = UI.el;
  const DOCS = ['GST certificate', 'PAN card', 'Owner Aadhaar / ID', 'Shop photo', 'Cancelled cheque', 'ITR · last 3 years'];
  const BANKS = { SBIN: 'State Bank of India', HDFC: 'HDFC Bank', ICIC: 'ICICI Bank', PUNB: 'Punjab National Bank' };
  const S = { gst: '', gstOk: false, firm: '', addr: '', owner: '', type: 'Dealer', mob: '', mobOk: false, docs: {}, acc: '', ifsc: '', geo: null };
  const done = () => [S.gstOk && S.firm && S.owner && S.mobOk, DOCS.every((x) => S.docs[x]), S.acc && /^[A-Z]{4}0[A-Z0-9]{6}$/.test(S.ifsc), S.addr && S.geo];
  function prog() { const d = done(); $('bars').innerHTML = d.map((x) => `<i style="background:${x ? 'var(--green)' : '#e5e7eb'}"></i>`).join(''); $('cnt').textContent = `${d.filter(Boolean).length} of 4 sections complete`; $('submit').disabled = !d.every(Boolean); }
  function render() {
    $('f').innerHTML = `
    <div class="card"><div class="stitle">${done()[0] ? '✅' : '<span class="num">1</span>'} Business details</div>
      <label class="field"><span>GSTIN</span><div class="row"><input id="gst" maxlength="15" value="${S.gst}" placeholder="15-character GSTIN" style="flex:1">${S.gstOk ? '<span class="pill green">Verified</span>' : '<button class="btn" id="vg" style="padding:10px 14px">Verify</button>'}</div></label>
      ${S.gstOk ? '<div class="mute">Name and billing address filled from the GST record</div>' : ''}
      <label class="field"><span>Firm name</span><input id="firm" value="${S.firm}"></label>
      <div class="two"><label class="field"><span>Owner</span><input id="owner" value="${S.owner}"></label><label class="field"><span>Type</span><select id="type">${['Dealer', 'Retailer', 'Prospect'].map((t) => `<option ${t === S.type ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div>
      <label class="field"><span>Mobile (OTP verified)</span><div class="row"><input id="mob" type="tel" maxlength="10" value="${S.mob}" style="flex:1">${S.mobOk ? '<span class="pill green">Verified</span>' : '<button class="btn" id="vm" style="padding:10px 14px">Send OTP</button>'}</div></label><div id="otpbox"></div></div>
    <div class="card"><div class="stitle">${done()[1] ? '✅' : '<span class="num">2</span>'} KYC documents <span class="mute" style="margin-left:auto">${DOCS.filter((x) => S.docs[x]).length} of 6</span></div>
      ${DOCS.map((x, i) => `<div class="docrow ${S.docs[x] ? 'ok' : ''}"><span class="grow"><b>${x}</b><div class="mute">${S.docs[x] ? 'Uploaded · ' + S.docs[x] : 'Required'}</div></span><button data-d="${i}">${S.docs[x] ? 'Replace' : 'Upload'}</button></div>`).join('')}</div>
    <div class="card"><div class="stitle">${done()[2] ? '✅' : '<span class="num">3</span>'} Bank details</div>
      <label class="field"><span>Account number</span><input id="acc" inputmode="numeric" value="${S.acc}" placeholder="Enter account number"></label>
      <label class="field"><span>IFSC</span><input id="ifsc" maxlength="11" value="${S.ifsc}" placeholder="e.g. SBIN0001234" style="text-transform:uppercase"></label>
      <div class="mute">${BANKS[S.ifsc.slice(0, 4)] ? BANKS[S.ifsc.slice(0, 4)] : 'Bank and branch fill in from IFSC'}</div></div>
    <div class="card"><div class="stitle">${done()[3] ? '✅' : '<span class="num">4</span>'} Locations</div>
      <div class="note" style="background:#f9fafb"><div class="mute">Billing address · from GST</div>${S.addr || '<span class="mute">Verify GSTIN to fill</span>'}</div>
      <button class="dash" id="pin">${S.geo ? '📍 Shop location pinned · tap to re-capture' : '📍 Pin shop location'}</button></div>
    <div class="card"><b>Approval route</b><div class="route" style="margin-top:8px"><span class="me">You</span>→<span>ASM</span>→<span>RHM</span>→<span>Commercial</span>→<span>Dealer code in ERP</span></div>
      <div class="mute" style="margin-top:8px">You'll be notified at each step. The dealer gets app login once the code is created.</div></div>`;
    const bind = (k, key, up) => $(k).oninput = (e) => { S[key] = up ? e.target.value.toUpperCase() : e.target.value; prog(); };
    bind('gst', 'gst', 1); bind('firm', 'firm'); bind('owner', 'owner'); bind('mob', 'mob'); bind('acc', 'acc');
    $('type').onchange = (e) => { S.type = e.target.value; }; $('ifsc').oninput = (e) => { S.ifsc = e.target.value.toUpperCase(); prog(); if (S.ifsc.length === 4 || S.ifsc.length === 11) render(), $('ifsc').focus(), $('ifsc').setSelectionRange(11, 11); };
    if ($('vg')) $('vg').onclick = () => { if (S.gst.length !== 15) return NAV.toast('GSTIN must be 15 characters'); S.gstOk = true; S.firm = S.firm || 'Rajat Building Materials'; S.addr = 'Shop 12, Rewa Road, Satna 485001'; NAV.toast('GSTIN verified (demo record)'); render(); prog(); };
    if ($('vm')) $('vm').onclick = () => { if (!/^\d{10}$/.test(S.mob)) return NAV.toast('Enter a 10-digit mobile'); $('otpbox').innerHTML = `<input id="otp" maxlength="4" placeholder="Enter OTP"><div class="mute">${CONFIG.MOCK_MODE ? 'Demo code: ' + CONFIG.MOCK_OTP : ''}</div>`; $('otp').oninput = (e) => { if (e.target.value === CONFIG.MOCK_OTP) { S.mobOk = true; render(); prog(); } }; };
    $('f').querySelectorAll('[data-d]').forEach((b) => b.onclick = () => UI.pick(DOCS[+b.dataset.d] === 'Shop photo' ? 'environment' : '', (f) => { S.docs[DOCS[+b.dataset.d]] = f.name; render(); prog(); }));
    $('pin').onclick = async () => { const l = await UI.locate(); if (!l) return NAV.toast('Turn on location'); S.geo = l; render(); prog(); };
  }
  $('draft').onclick = () => NAV.toast('Draft saved');
  $('submit').onclick = () => API.submitDealer(S).then(() => { NAV.toast('Submitted for approval'); setTimeout(() => (location.href = 'dealers.html'), 800); }).catch((e) => NAV.toast(e.message));
  render(); prog();
})();
