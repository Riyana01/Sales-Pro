(async function () {
  const out = document.getElementById('out'), K = CONFIG.CREATOR, esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const card = (h) => (out.innerHTML += `<div class="card">${h}</div>`);
  if (CONFIG.MOCK_MODE) { card('Open this page inside the Creator widget (or add ?mock=0) to check live data.'); return; }
  const map = { settings: 'settings', employee: 'employee', dealer: 'dealer', orders: 'order', visits: 'visit', attendance: 'attendance' };
  for (const [key, rep] of Object.entries(K.reports)) {
    try {
      const rows = await CR.list(rep), keys = rows[0] ? Object.keys(rows[0]) : [];
      const want = Object.values(K.fields[map[key]] || {}), miss = rows[0] ? want.filter((w) => !keys.includes(w)) : [];
      let sub = '';
      if (key === 'orders' && rows[0]) { const ln = (rows[0][K.fields.order.lines] || [])[0]; if (ln) { const lk = Object.keys(ln), lm = Object.values(K.fields.line).filter((w) => !lk.includes(w)); sub = `<div>Order lines keys: <code>${esc(lk.join(', '))}</code> ${lm.length ? '<span class="bad">missing: ' + esc(lm.join(', ')) + '</span>' : '<span class="ok">ok</span>'}</div>`; } }
      card(`<h3>${key} · <code>${esc(rep)}</code></h3><div>${rows.length} record(s)</div>` + (rows[0] ? `<div>Keys found: <code>${esc(keys.join(', '))}</code></div><div>${miss.length ? '<span class="bad">Not found: ' + esc(miss.join(', ')) + '</span>' : '<span class="ok">All configured fields found</span>'}</div>${sub}` : '<div class="mute">No records, so field names cannot be checked.</div>'));
    } catch (e) { card(`<h3>${key} · <code>${esc(rep)}</code></h3><div class="bad">${esc(e.message || JSON.stringify(e))}</div>`); }
  }
})();
