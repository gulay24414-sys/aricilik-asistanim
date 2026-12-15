(function (root) {
  'use strict';

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function todayIso() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function addDaysIso(iso, days) {
    if (!iso) return todayIso();
    const p = String(iso).slice(0, 10).split('-').map(Number);
    if (p.length !== 3 || p.some(Number.isNaN)) return String(iso);
    const d = new Date(p[0], p[1] - 1, p[2]);
    d.setDate(d.getDate() + Number(days || 0));
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  // Bugünden geçmişe kaç gün geçtiği (> 0: geçmiş tarih, 0: bugün, < 0: gelecek tarih)
  function daysBetween(isoDate) {
    if (!isoDate) return 999;
    const t = new Date(String(isoDate).slice(0, 10)).getTime();
    const now = new Date(todayIso()).getTime();
    if (Number.isNaN(t)) return 999;
    return Math.round((now - t) / 86400000);
  }

  // Bugünden geleceğe kaç gün kaldığı (> 0: gelecek tarih, 0: bugün, < 0: geçmiş tarih)
  function daysFromToday(isoDate) {
    if (!isoDate) return 999;
    const t = new Date(String(isoDate).slice(0, 10)).getTime();
    const now = new Date(todayIso()).getTime();
    if (Number.isNaN(t)) return 999;
    return Math.round((t - now) / 86400000);
  }

  function formatDateTr(iso) {
    if (!iso) return '—';
    const p = String(iso).slice(0, 10).split('-');
    return p.length === 3 ? `${p[2]}.${p[1]}.${p[0]}` : String(iso);
  }

  const api = {
    escapeHtml,
    esc: escapeHtml,
    todayIso,
    addDaysIso,
    daysBetween,
    daysFromToday,
    formatDateTr,
    formatTr: formatDateTr
  };

  if (root && typeof root === 'object') {
    root.ARICILIK_UTILS = api;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
