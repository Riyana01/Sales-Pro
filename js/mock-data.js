// Sample data taken from the PDF. Replace only through js/api.js later.
window.MOCK = {
  user: { name: 'Rahul Sharma', initials: 'RS', territory: 'Satna North', dealers: 38, onDutySince: '9:05', notifications: 3 },
  periods: {
    week:    { sales: 190, target: 280,  vsLast: 3,  perDay: 18, daysLeft: 5,  orders: 5,  bags: 650,   mt: 32,  outstanding: '₹42.5 L', overdue: '₹6.2 L', offerDealers: 12, inactive: 9 },
    month:   { sales: 864, target: 1200, vsLast: 8,  perDay: 24, daysLeft: 14, orders: 18, bags: 2400,  mt: 120, outstanding: '₹42.5 L', overdue: '₹6.2 L', offerDealers: 12, inactive: 9 },
    quarter: { sales: 2310, target: 3600, vsLast: 5, perDay: 21, daysLeft: 62, orders: 52, bags: 7000,  mt: 350, outstanding: '₹42.5 L', overdue: '₹6.2 L', offerDealers: 12, inactive: 9 },
    half:    { sales: 4620, target: 7200, vsLast: 6, perDay: 20, daysLeft: 120, orders: 104, bags: 14000, mt: 700, outstanding: '₹42.5 L', overdue: '₹6.2 L', offerDealers: 12, inactive: 9 },
    year:    { sales: 9100, target: 14400, vsLast: 4, perDay: 19, daysLeft: 300, orders: 210, bags: 28000, mt: 1400, outstanding: '₹42.5 L', overdue: '₹6.2 L', offerDealers: 12, inactive: 9 }
  },
  actions: { toAccept: 5, oldestWait: '3h', creditHold: 2 },
  todayVisits: { done: 3, total: 6, current: { dealer: 'Shree Ganesh Traders', checkIn: '12:40', otp: true, next: 'Vindhya Hardware, 2.4 km' } },
  liveOrders: [
    { id: 1001, dealer: 'Shree Ganesh Traders', product: 'OPC 53', bags: 400, mt: 20, status: 'To accept', tone: 'blue', when: '12 min ago' },
    { id: 1002, dealer: 'Maa Sharda Building Mart', product: 'PPC', bags: 600, mt: 30, status: 'In transit', tone: 'green', when: 'ETA 4:30 pm' },
    { id: 1003, dealer: 'Patel Cement Agency', product: 'OPC 53', bags: 200, mt: 10, status: 'Credit hold', tone: 'amber', when: '1 h ago' }
  ]
};
MOCK.orderCounts = { accept: 5, active: 13 };
MOCK.orders = [
  { id: 1001, dealer: 'Shree Ganesh Traders', product: 'OPC 53', bags: 400, mt: 20, when: '12 min', day: 'Today', status: 'accept', dot: 'green', source: 'From dealer app', ship: 'Rewa Road site' },
  { id: 1003, dealer: 'Patel Cement Agency', product: 'OPC 53', bags: 200, mt: 10, when: '1 h', day: 'Today', status: 'accept', dot: 'red', flag: { tone: 'amber', text: 'Credit hold', extra: '₹1.2 L over limit' } },
  { id: 1004, dealer: 'Vindhya Hardware', product: 'PPC', bags: 300, mt: 15, when: '3 h', day: 'Today', status: 'accept', dot: 'amber', source: 'From dealer app', ship: 'Main godown' },
  { id: 1005, dealer: 'Jai Ambe Traders', product: 'PPC', bags: 400, mt: 20, when: '6:40 pm', day: 'Yesterday', status: 'accept', dot: 'green', flag: { tone: 'red', text: 'Waiting 18 h', extra: 'Escalated to RHM' } },
  { id: 1002, dealer: 'Maa Sharda Building Mart', product: 'PPC', bags: 600, mt: 30, when: '9:40 am', day: 'Today', status: 'active', dot: 'green', source: 'Visit', ship: 'Main godown' },
  { id: 1006, dealer: 'Satna Steel & Cement', product: 'OPC 53', bags: 400, mt: 20, when: '10:50 am', day: 'Today', status: 'active', dot: 'amber', source: 'Visit', ship: 'Station Road' },
  { id: 1007, dealer: 'Shree Ganesh Traders', product: 'PPC', bags: 600, mt: 30, when: 'Mon', day: 'Yesterday', status: 'done', dot: 'green', source: 'Call', ship: 'Main godown' },
  { id: 1008, dealer: 'Om Traders', product: 'OPC 53', bags: 100, mt: 5, when: 'Sun', day: 'Yesterday', status: 'rejected', dot: 'amber', source: 'WhatsApp', ship: 'Main godown' }
];
MOCK.dealers = [
  { id: 'D1', name: 'Shree Ganesh Traders', code: 'D-10482', town: 'Satna', owner: 'Ramesh Gupta', phone: '9826045210', last: 'today', mt: 86, target: 100, vs: 12, limit: 1000000, used: 620000, outstanding: 410000, ageing: [320000, 90000, 0], overdue: 0, credit: 'ok', chip: { tone: 'green', text: '4 MT to Gold slab' }, tags: ['slab'], slabNeed: 4, slabName: 'Gold', geo: [23.5893, 80.8322], km: 0.1, offers: ['Gold slab: 4 MT more this month unlocks the next slab benefit.', 'PPC push: extra benefit on PPC till 31 Dec.'] },
  { id: 'D2', name: 'Maa Sharda Building Mart', code: 'D-10311', town: 'Maihar', owner: 'Sunil Tiwari', phone: '9826011122', last: 'today', mt: 120, target: 150, vs: 9, limit: 1500000, used: 400000, outstanding: 520000, ageing: [520000, 0, 0], overdue: 0, credit: 'ok', tags: [], geo: [24.2658, 80.7569], km: 3.1, offers: [] },
  { id: 'D3', name: 'Patel Cement Agency', code: 'D-10277', town: 'Rewa', owner: 'Jitendra Patel', phone: '9826033344', last: '1 h ago', mt: 42, target: 80, vs: -6, limit: 800000, used: 900000, outstanding: 900000, ageing: [300000, 420000, 180000], overdue: 180000, credit: 'over', chip: { tone: 'red', text: '₹1.8 L overdue · 47 days' }, tags: ['overdue'], geo: [24.5362, 81.3037], km: 52, offers: [] },
  { id: 'D4', name: 'Satna Steel & Cement', code: 'D-10190', town: 'Satna', owner: 'Anil Jain', phone: '9826055566', last: 'today', mt: 64, target: 90, vs: 4, limit: 1200000, used: 1100000, outstanding: 700000, ageing: [500000, 200000, 0], overdue: 0, credit: 'near', chip: { tone: 'amber', text: 'Near credit limit' }, tags: [], geo: [24.6005, 80.8322], km: 5.2, offers: [] },
  { id: 'D5', name: 'Vindhya Hardware', code: 'D-10533', town: 'Amarpatan', owner: 'Dinesh Soni', phone: '9826077788', last: 'yesterday', mt: 38, target: 60, vs: 2, limit: 600000, used: 250000, outstanding: 250000, ageing: [250000, 0, 0], overdue: 0, credit: 'ok', chip: { tone: 'green', text: '2 MT to Silver slab' }, tags: ['slab'], slabNeed: 2, slabName: 'Silver', geo: [24.3133, 80.9731], km: 2.4, offers: ['Silver slab: 2 MT more this month unlocks the next slab benefit.'] },
  { id: 'D6', name: 'Jai Ambe Traders', code: 'D-10402', town: 'Nagod', owner: 'Mohan Das', phone: '9826099900', last: '2 days ago', mt: 27, target: 50, vs: 1, limit: 500000, used: 150000, outstanding: 150000, ageing: [150000, 0, 0], overdue: 0, credit: 'ok', tags: [], geo: [24.5667, 80.5933], km: 24, offers: [] },
  { id: 'D7', name: 'Om Traders', code: 'D-10655', town: 'Unchehara', owner: 'Rakesh Om', phone: '9826012399', last: '19 days ago', mt: 0, target: 30, vs: -100, limit: 400000, used: 340000, outstanding: 340000, ageing: [0, 140000, 200000], overdue: 0, credit: 'near', chip: { tone: 'amber', text: 'No order in 19 days' }, tags: ['inactive'], geo: [24.4, 80.7], km: 12, offers: [] }
];
MOCK.visits = [
  { id: 'V1', dealerId: 'D2', dealer: 'Maa Sharda Building Mart', status: 'done', in: '9:40', out: '10:15', mins: 35, result: 'Order 30 MT', by: 'Planned by back office', otp: true },
  { id: 'V2', dealerId: 'D4', dealer: 'Satna Steel & Cement', status: 'done', in: '10:50', out: '11:20', mins: 30, result: 'Order 20 MT', by: 'Self-planned', otp: true },
  { id: 'V3', dealerId: 'D6', dealer: 'Jai Ambe Traders', status: 'done', in: '11:45', out: '12:05', mins: 20, result: 'Payment follow-up', by: 'Planned by back office', otp: true },
  { id: 'V4', dealerId: 'D1', dealer: 'Shree Ganesh Traders', status: 'progress', in: '12:40', inAt: Date.now() - 18.4 * 60000, by: 'Planned by back office', dist: 35, otp: true },
  { id: 'V5', dealerId: 'D5', dealer: 'Vindhya Hardware', status: 'next', km: 2.4, purpose: 'collect ₹1.1 L · new PPC offer', by: 'Planned by back office' },
  { id: 'V6', dealerId: 'D7', dealer: 'Om Traders', status: 'planned', purpose: 'revive — no order in 19 days', by: 'Self-planned' }
];
MOCK.products = [{ id: 'P1', name: 'OPC 53 Grade', conv: 20, price: 310 }, { id: 'P2', name: 'PPC', conv: 20, price: 295 }];
MOCK.supply = ['Maihar Plant', 'Satna Depot'];
MOCK.shipTos = {};
MOCK.dealers.forEach((d) => { MOCK.shipTos[d.id] = [{ name: 'Main godown', addr: 'Station Road, ' + d.town, status: 'Approved' }]; });
MOCK.shipTos.D1.push({ name: 'Rewa Road site', addr: 'Near Bypass, Rewa Road, Satna', status: 'Approved' });
MOCK.dayStats = { onDuty: '8 h 40 m', visits: '5 of 6', orders: '3 · 70 MT', accepted: 5, promised: '₹2.1 L', km: 62 };
MOCK.dayAhead = { visits: 6, byBack: 4, first: 'Maa Sharda, 3.1 km', toAccept: 5, oldest: '14 h', todayTarget: 40, month: '864 / 1,200 MT' };
MOCK.missReasons = ['Shop closed', 'Dealer not available', 'Time / route constraint', 'Other'];
try { const s = JSON.parse(sessionStorage.getItem('kjs_mock') || 'null'); if (s) Object.assign(MOCK, s); } catch (e) {}
window.MOCKSAVE = () => { try { sessionStorage.setItem('kjs_mock', JSON.stringify({ orders: MOCK.orders, dealers: MOCK.dealers, visits: MOCK.visits, shipTos: MOCK.shipTos, user: MOCK.user })); } catch (e) {} };
