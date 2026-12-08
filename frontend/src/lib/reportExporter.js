/**
 * Executive Report Exporter (CSV UTF-8 BOM + Print-Ready PDF Executive Report)
 * Aura Beauty Mall — Seller & Admin Analytics
 */

function escapeCsvCell(value) {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Export tabular data to CSV with UTF-8 BOM so Vietnamese characters render cleanly in Excel.
 */
export function exportToCsv(filename, headers, rows) {
  const csvLines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(','))
  ];
  const blob = new Blob(['\uFEFF' + csvLines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeName = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  link.setAttribute('href', url);
  link.setAttribute('download', safeName);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Open a clean A4 Landscape print-ready Executive Report window (supports Save as PDF).
 */
export function exportExecutivePdfReport({
  title = 'Báo Cáo Điều Hành Aura Beauty Mall',
  subtitle = '',
  periodLabel = '7 ngày qua',
  scopeLabel = 'Toàn Sàn',
  kpis = [],
  tables = [],
  notes = []
}) {
  const generatedAt = new Date().toLocaleString('vi-VN');
  const kpiCardsHtml = kpis
    .map(
      (k) => `
      <div class="kpi-card">
        <div class="kpi-label">${escapeHtml(k.label)}</div>
        <div class="kpi-value">${escapeHtml(k.value)}</div>
        ${k.delta ? `<div class="kpi-delta">${escapeHtml(k.delta)}</div>` : ''}
      </div>`
    )
    .join('');

  const tablesHtml = tables
    .map(
      (t) => `
      <section class="section">
        <h2>${escapeHtml(t.title)}</h2>
        <table>
          <thead>
            <tr>${t.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr>
          </thead>
          <tbody>
            ${t.rows
              .map((r) => `<tr>${r.map((c) => `<td>${escapeHtml(c)}</td>`).join('')}</tr>`)
              .join('')}
          </tbody>
        </table>
      </section>`
    )
    .join('');

  const notesHtml = notes.length
    ? `<section class="notes"><strong>Ghi chú kiểm toán & vận hành:</strong><ul>${notes
        .map((n) => `<li>${escapeHtml(n)}</li>`)
        .join('')}</ul></section>`
    : '';

  const html = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    @page { size: A4 landscape; margin: 14mm; }
    * { box-sizing: border-box; }
    body { font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; color: #1C1815; margin: 0; padding: 20px; background: #fff; }
    header { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #E56B85; padding-bottom: 12px; margin-bottom: 18px; }
    .brand { font-size: 11px; letter-spacing: 2px; font-weight: 800; color: #E56B85; text-transform: uppercase; }
    h1 { font-size: 20px; margin: 4px 0 2px; color: #1C1815; }
    .subtitle { font-size: 12px; color: #64748B; margin: 0; }
    .meta { text-align: right; font-size: 11px; color: #475569; line-height: 1.6; }
    .kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 10px; margin-bottom: 18px; }
    .kpi-card { border: 1px solid #F1D5DC; border-radius: 10px; padding: 10px 12px; background: #FFFBFD; }
    .kpi-label { font-size: 10px; font-weight: 700; color: #64748B; text-transform: uppercase; }
    .kpi-value { font-size: 17px; font-weight: 800; color: #1C1815; margin-top: 4px; }
    .kpi-delta { font-size: 10.5px; color: #059669; font-weight: 700; margin-top: 3px; }
    .section { margin-top: 16px; page-break-inside: avoid; }
    .section h2 { font-size: 13.5px; color: #1C1815; margin: 0 0 8px; border-left: 3px solid #E56B85; padding-left: 8px; }
    table { width: 100%; border-collapse: collapse; font-size: 11px; }
    th, td { border: 1px solid #E2E8F0; padding: 6px 8px; text-align: left; }
    th { background: #FDF2F4; color: #1C1815; font-weight: 700; }
    tr:nth-child(even) td { background: #FAFAFA; }
    .notes { margin-top: 16px; padding: 10px 14px; background: #F8FAFC; border-radius: 8px; font-size: 11px; color: #334155; }
    .notes ul { margin: 6px 0 0 18px; padding: 0; }
    footer { margin-top: 18px; padding-top: 8px; border-top: 1px solid #E2E8F0; font-size: 10px; color: #94A3B8; display: flex; justify-content: space-between; }
    @media print { body { padding: 0; } }
  </style>
</head>
<body>
  <header>
    <div>
      <div class="brand">AURA BEAUTY MALL — EXECUTIVE REPORT</div>
      <h1>${escapeHtml(title)}</h1>
      <p class="subtitle">${escapeHtml(subtitle)}</p>
    </div>
    <div class="meta">
      <div><strong>Phạm vi:</strong> ${escapeHtml(scopeLabel)}</div>
      <div><strong>Kỳ báo cáo:</strong> ${escapeHtml(periodLabel)}</div>
      <div><strong>Thời điểm xuất:</strong> ${escapeHtml(generatedAt)}</div>
    </div>
  </header>
  ${kpiCardsHtml ? `<div class="kpi-grid">${kpiCardsHtml}</div>` : ''}
  ${tablesHtml}
  ${notesHtml}
  <footer>
    <span>Aura Beauty Mall • Hệ thống Sổ Cái Kép Double-Entry (10% Sàn / 90% Shop)</span>
    <span>Tài liệu nội bộ phục vụ điều hành &amp; trình chiếu</span>
  </footer>
  <script>window.onload = function () { setTimeout(function () { window.print(); }, 250); };</script>
</body>
</html>`;

  const printWin = window.open('', '_blank', 'width=1120,height=760');
  if (!printWin) {
    return false;
  }
  printWin.document.open();
  printWin.document.write(html);
  printWin.document.close();
  return true;
}
