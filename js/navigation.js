(function () {
  const I = {
    home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    visits: '<path d="M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    orders: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    dealers: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6 6 0 0 1 3.5 5.5"/>',
    inbox: '<path d="M3 13l3-8h12l3 8v6H3zM3 13h5a4 4 0 0 0 8 0h5"/>',
    alert: '<path d="M12 3l10 18H2zM12 10v5M12 18h.01"/>',
    box: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"/>',
    rupee: '<path d="M7 5h10M7 10h10M7 5c6 0 6 8 0 8l8 6"/>',
    gift: '<path d="M3 9h18v4H3zM5 13v8h14v-8M12 9v12M12 9c-3 0-4-4-1.5-4S12 9 12 9zm0 0c3 0 4-4 1.5-4S12 9 12 9z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    chev: '<path d="M9 6l6 6-6 6"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    bell: '<path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7M10 20a2 2 0 0 0 4 0"/>'
  };
  const svg = (k) => `<svg viewBox="0 0 24 24">${I[k]}</svg>`;
  window.NAV = {
    svg,
    param: (k) => new URLSearchParams(location.search).get(k),
    toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.append(t); setTimeout(() => t.remove(), 2500); },
    mountBar(active) {
      const tabs = [['home', 'Home', 'home.html'], ['visits', 'Visits', 'visits.html'], ['fab', 'New order', 'new-order.html'], ['orders', 'Orders', 'orders.html'], ['dealers', 'Dealers', 'dealers.html']];
      const el = document.createElement('nav'); el.className = 'bar';
      el.innerHTML = tabs.map(([k, label, href]) => k === 'fab'
        ? `<a class="fab" href="${href}"><span class="circle">${svg('plus')}</span>${label}</a>`
        : `<a href="${href}" class="${k === active ? 'on' : ''}">${svg(k)}${label}</a>`).join('');
      document.body.append(el);
    }
  };
})();
