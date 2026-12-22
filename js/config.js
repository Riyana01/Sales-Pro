// Settings taken from KJS_Cement_Zoho_Creator_Integration_Configured_v2 (config/creator-schema.json).
// MOCK_MODE: off-Creator (normal browser tab) = sample data. Inside the Creator widget (iframe) = live data.
// Override: add ?mock=1 or ?mock=0 to the page URL.
const _q = new URLSearchParams(location.search).get('mock');
window.CONFIG = {
  MOCK_MODE: _q ? _q === '1' : window.self === window.top,
  MOCK_DELAY_MS: 250, STEP_BAGS: 20, GEOFENCE_M: 100, MOCK_OTP: '4827',  // TODO: STEP_BAGS, GEOFENCE_M, OTP come from Settings/Creator later
  DEFAULT_PERIOD: 'month',
  CREATOR: {
    app: { appLinkName: 'channel-sales-pro', ownerName: '5432demo1evasoftwaresolution' },
    // TODO: replace each REPLACE_ value with the REPORT link name from Creator (open the report; it is in the URL after #Report:)
    reports: {
      settings: 'REPLACE_SETTINGS_REPORT', employee: 'REPLACE_EMPLOYEE_REPORT', dealer: 'REPLACE_DEALER_REPORT',
      orders: 'REPLACE_SALES_ORDER_REPORT', visits: 'REPLACE_VISIT_REPORT', attendance: 'REPLACE_ATTENDANCE_REPORT'
    },
    // Field LINK names (lower_snake_case, from creator-schema.json). Only order_no is verified so far:
    // open pages/debug.html inside Creator to see which names are wrong.
    fields: {
      settings: { escalation: 'escalation_hours' },
      employee: { name: 'name', user: 'zoho_user', target: 'target_per_period', territories: 'territories' },
      dealer: { limit: 'credit_limit', assigned: 'assigned_salesperson', outstanding: 'outstanding', overdue: 'overdue', lastOrder: 'last_order_date' },
      order: { orderNo: 'order_no', supply: 'supply_point', dealer: 'dealer', shipTo: 'ship_to', source: 'source', bookedBy: 'booked_by', approver: 'approver', status: 'status', totalBase: 'total_base_qty', lines: 'order_lines', created: 'Added_Time' },
      line: { value: 'line_value', product: 'product', base: 'qty_base_unit', alt: 'qty_alt_unit' },   // base = MT, alt = bags (check)
      visit: { salesperson: 'salesperson', date: 'planned_date', status: 'status', dealer: 'dealer_or_prospect', checkIn: 'check_in_time' },
      attendance: { employee: 'employee', date: 'date', signIn: 'sign_in_time' }
    },
    // Sales_Order status values grouped into the Orders tabs
    statusGroups: {
      accept: ['Pending acceptance', 'Credit hold', 'On hold'],
      active: ['Accepted', 'Sent to ERP', 'Confirmed', 'Dispatched'],
      done: ['Delivered'], rejected: ['Rejected']
    },
    acceptedStatus: 'Accepted',
    inactiveDays: 15      // PDF shows "no order in 15 days"; no Settings field for it yet
  }
};
