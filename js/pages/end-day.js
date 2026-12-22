(function () {
  const $ = UI.el, why = {};
  API.getDayStats().then((d) => {
    const s = d.stats; $('since').textContent = d.since ? 'On duty since ' + d.since : 'On duty';
    $('kpis').innerHTML = [['On duty', s.onDuty], ['Visits', s.visits], ['Orders', s.orders], ['Dealer orders accepted', s.accepted], ['Payments promised', s.promised], ['Distance', s.km + ' km']].map(([k, v]) => `<div>${k}<b>${v}</b></div>`).join('');
    $('miss').innerHTML = d.missed.map((m) => `<div class="note a"><b>1 planned visit missed · ${m.dealer}</b><label class="field"><span>Reason (needed to sign out)</span><select data-m="${m.id}"><option value="">Choose reason</option>${d.reasons.map((r) => `<option>${r}</option>`).join('')}</select></label></div>`).join('');
    const check = () => { $('out').disabled = d.missed.some((m) => !why[m.id]); };
    $('miss').querySelectorAll('select').forEach((x) => x.onchange = () => { why[x.dataset.m] = x.value; check(); }); check();
  }).catch((e) => UI.err($('kpis'), e));
  $('out').onclick = () => API.signOut(why).then(() => { NAV.toast('Signed out. Summary sent to your manager'); setTimeout(() => (location.href = 'attendance.html'), 800); }).catch((e) => NAV.toast(e.message));
})();
