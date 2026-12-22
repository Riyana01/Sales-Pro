// Thin wrapper over Zoho Creator JS API v2 (widget SDK). Used only when MOCK_MODE is false.
(function () {
  const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const pad = (n) => String(n).padStart(2, '0');
  window.CR = {
    fmtDate: (d) => `${pad(d.getDate())}-${MON[d.getMonth()]}-${d.getFullYear()}`,
    fmtDateTime: (d) => `${pad(d.getDate())}-${MON[d.getMonth()]}-${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`,
    parse: (s) => (s ? new Date(String(s).replace(/-/g, ' ')) : null),
    disp: (v) => (v == null ? '' : typeof v === 'object' ? (v.display_value || v.zc_display_value || '') : String(v)),
    id: (v) => (v && typeof v === 'object' ? v.ID : v),
    init() { return this._init || (this._init = Promise.resolve(ZOHO.CREATOR.UTIL.getInitParams())); },
    // Get records of a report. "No records" (code 3100) returns [].
    list(report, criteria) {
      if (!report || String(report).startsWith('REPLACE_')) return Promise.reject(new Error('Set the report link name in js/config.js (' + report + ')'));
      const cfg = { report_name: report, max_records: 200, field_config: 'detail_view' };
      if (criteria) cfg.criteria = criteria;
      return ZOHO.CREATOR.DATA.getRecords(cfg).then((r) => r.data || []).catch((e) => { if (e && e.code == 3100) return []; throw e; });
    },
    update(report, id, data) {
      return ZOHO.CREATOR.DATA.updateRecordById({ report_name: report, id, payload: { data } }).then((r) => { if (r.code != 3000) throw r; return r; });
    }
  };
})();
