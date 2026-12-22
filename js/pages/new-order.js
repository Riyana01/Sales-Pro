(function () {
  const $ = UI.el, STEP = CONFIG.STEP_BAGS; let dealers = [], products = [], supply = [], ships = [];
  const S = { d: null, via: 'Visit', ship: 0, sup: '', lines: [], note: '', photo: '' };
  const prod = (id) => products.find((p) => p.id === id);
  const tot = () => S.lines.reduce((a, l) => ({ bags: a.bags + l.bags, mt: a.mt + l.bags / prod(l.pid).conv, val: a.val + l.bags * prod(l.pid).price }), { bags: 0, mt: 0, val: 0 });
  const dirty = () => { $('draft').textContent = 'Draft saved'; };
  function s1() {
    const d = S.d, avail = d.limit - d.used;
    $('s1').innerHTML = `<div class="stitle"><span class="num">1</span>Dealer<a class="link" id="chg" style="margin-left:auto">Change</a></div>
      <div class="profhead" style="margin:0"><span class="av">${UI.initials(d.name)}</span><div><b>${d.name}</b><div class="mute">${d.code} · ${d.town}</div></div></div>
      <div class="row" style="margin-top:10px"><span class="mute">Credit available</span><b>${UI.inr(avail)} of ${UI.inr(d.limit)}</b></div><div class="bar2"><i style="width:${Math.min(100, d.used / d.limit * 100)}%"></i></div>
      <div class="mute" style="margin:8px 0 6px">Order received via</div><div class="seg">${['Call', 'WhatsApp', 'Visit'].map((x) => `<button class="${x === S.via ? 'on' : ''}" data-v="${x}">${x}</button>`).join('')}</div><div id="chgbox"></div>`;
    $('s1').querySelectorAll('[data-v]').forEach((b) => b.onclick = () => { S.via = b.dataset.v; s1(); dirty(); });
    $('chg').onclick = () => { $('chgbox').innerHTML = `<select id="dsel">${dealers.map((x) => `<option value="${x.id}" ${x.id === d.id ? 'selected' : ''}>${x.name}</option>`).join('')}</select>`; $('dsel').onchange = (e) => pickDealer(e.target.value); };
  }
  function s2() {
    $('s2').innerHTML = `<div class="stitle"><span class="num">2</span>Delivery</div><div class="mute">Ship to (approved addresses)</div>
      ${ships.map((s, i) => `<label class="rad ${i === S.ship ? 'on' : ''}"><input type="radio" name="sh" value="${i}" ${i === S.ship ? 'checked' : ''}><span><b>${s.name}</b> ${s.status === 'Pending' ? '<span class="pill amber">Pending approval</span>' : ''}<div class="mute">${s.addr}</div></span></label>`).join('')}
      <a class="dash" href="new-delivery-address.html?dealerId=${S.d.id}" style="display:block">+ Add new delivery address</a>
      <label class="field"><span>Supply from</span><select id="sup">${supply.map((x) => `<option ${x === S.sup ? 'selected' : ''}>${x}</option>`).join('')}</select></label>`;
    $('s2').querySelectorAll('[name=sh]').forEach((r) => r.onchange = () => { S.ship = +r.value; s2(); dirty(); }); $('sup').onchange = (e) => { S.sup = e.target.value; dirty(); };
  }
  function s3() {
    const t = tot(), left = products.filter((p) => !S.lines.find((l) => l.pid === p.id)), need = S.d.slabName ? Math.max(0, S.d.slabNeed - t.mt) : 0;
    $('s3').innerHTML = `<div class="stitle"><span class="num">3</span>Products<span class="mute" style="margin-left:auto">1 MT = ${products[0].conv} bags</span></div>
      ${S.lines.map((l, i) => `<div class="prow"><span><b>${prod(l.pid).name}</b><div class="mute">= ${(l.bags / prod(l.pid).conv).toFixed(1)} MT</div></span>
        <span class="step"><button data-m="${i}">−</button><input type="number" min="0" value="${l.bags}" data-q="${i}"><button data-p="${i}">+</button></span></div>`).join('')}
      ${left.length ? `<button class="dash" id="addp">+ Add product</button><div id="pbox"></div>` : ''}
      ${need ? `<div class="note g">🎁 Add ${need.toFixed(0)} MT more this month to reach the ${S.d.slabName} slab offer.</div>` : ''}`;
    const set = (i, n) => { S.lines[i].bags = Math.max(0, Math.round(n)); s3(); s4(); dirty(); };
    $('s3').querySelectorAll('[data-m]').forEach((b) => b.onclick = () => set(+b.dataset.m, S.lines[+b.dataset.m].bags - STEP));
    $('s3').querySelectorAll('[data-p]').forEach((b) => b.onclick = () => set(+b.dataset.p, S.lines[+b.dataset.p].bags + STEP));
    $('s3').querySelectorAll('[data-q]').forEach((b) => b.onchange = () => set(+b.dataset.q, +b.value || 0));
    if ($('addp')) $('addp').onclick = () => { $('pbox').innerHTML = `<select id="psel"><option value="">Choose product</option>${left.map((p) => `<option value="${p.id}">${p.name}</option>`).join('')}</select>`; $('psel').onchange = (e) => { if (e.target.value) { S.lines.push({ pid: e.target.value, bags: 0 }); s3(); } }; };
  }
  function s4() {
    const t = tot(), avail = S.d.limit - S.d.used, over = t.val > avail;
    $('s4').innerHTML = `<div class="stitle"><span class="num">4</span>Check & notes</div>
      <div class="note ${over ? 'r' : 'g'}">${over ? '⚠ Over credit limit · order will go on credit hold' : '✔ Within credit limit · ' + UI.inr(avail) + ' available'}</div>
      <label class="field"><span>Remarks for back office</span><textarea id="rem" placeholder="e.g. Unload before 6 pm">${S.note}</textarea></label>
      <button class="dash" id="ph">📷 ${S.photo ? S.photo : 'Attach photo of order slip'}</button>`;
    $('rem').oninput = (e) => { S.note = e.target.value; }; $('ph').onclick = () => UI.pick('environment', (f) => { S.photo = f.name; s4(); });
    $('tot').innerHTML = `<div class="mute">Total</div><b class="big">${t.bags} bags · ${t.mt.toFixed(1)} MT</b>`; S.over = over;
  }
  async function pickDealer(id) {
    S.d = dealers.find((x) => x.id === id) || dealers[0]; ships = await API.getShipTos(S.d.id); S.ship = 0; s1(); s2(); s3(); s4();
  }
  $('place').onclick = () => {
    const t = tot(); if (!t.bags) return NAV.toast('Add product quantity'); if (!ships.length) return NAV.toast('Add a delivery address');
    API.placeOrder({ dealer: S.d.name, product: S.lines.filter((l) => l.bags).map((l) => prod(l.pid).name).join(' + '), bags: t.bags, mt: +t.mt.toFixed(1), via: S.via, ship: ships[S.ship].name, over: S.over })
      .then(() => { NAV.toast('Order placed'); setTimeout(() => (location.href = 'orders.html' + (S.over ? '?tab=accept' : '?tab=active')), 700); }).catch((e) => NAV.toast(e.message));
  };
  Promise.all([API.getDealers(), API.getProducts(), API.getSupplyPoints()]).then(async ([d, p, sp]) => {
    dealers = d.list; products = p; supply = sp; S.sup = sp[0]; S.lines = [{ pid: p[0].id, bags: 0 }];
    await pickDealer(NAV.param('dealerId') || dealers[0].id);
  }).catch((e) => UI.err($('s1'), e));
  NAV.mountBar('new');
})();
