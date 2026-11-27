// Grafik SVG inline SakuKeluarga: grafik batang anggaran vs realisasi dan
// grafik garis tren pengeluaran bulanan. Tanpa pustaka, tanpa gambar luar.
import { formatShort } from "./store.js";

function barRow(label, spent, budget, color, maxValue) {
  const spentWidth = Math.max(1, Math.round((spent / maxValue) * 100));
  const budgetWidth = Math.max(1, Math.round((budget / maxValue) * 100));
  const over = spent > budget;
  return `
  <g>
    <text x="0" y="18" class="chart-label">${label}</text>
    <text x="560" y="18" text-anchor="end" class="chart-value">${formatShort(spent)} / ${formatShort(budget)}</text>
    <rect x="0" y="24" width="${budgetWidth * 5.6}" height="12" rx="6" class="chart-track" />
    <rect x="0" y="24" width="${spentWidth * 5.6}" height="12" rx="6" fill="${color}" />
    ${over ? `<text x="0" y="52" class="chart-over">Lewat anggaran ${formatShort(spent - budget)}</text>` : ""}
  </g>`;
}

export function budgetBarChart(rows) {
  const maxValue = Math.max(1, ...rows.map((row) => Math.max(row.spent, row.budget)));
  const height = rows.length * 62 + 8;
  const groups = rows
    .map((row, index) => `<g transform="translate(0, ${index * 62})">${barRow(row.label, row.spent, row.budget, row.color, maxValue)}</g>`)
    .join("");
  return `<svg viewBox="0 0 560 ${height}" width="100%" role="img" aria-label="Grafik batang anggaran per kategori" xmlns="http://www.w3.org/2000/svg">${groups}</svg>`;
}

export function monthlyTrendChart(points) {
  const width = 560;
  const height = 220;
  const padLeft = 8;
  const padRight = 8;
  const padTop = 26;
  const padBottom = 30;
  const values = points.map((point) => point.spent);
  const maxValue = Math.max(...values) * 1.1;
  const minValue = Math.min(...values) * 0.85;
  const span = maxValue - minValue;
  const stepX = (width - padLeft - padRight) / (points.length - 1);
  const pointX = (index) => padLeft + index * stepX;
  const pointY = (value) => padTop + (1 - (value - minValue) / span) * (height - padTop - padBottom);
  const line = points.map((point, index) => `${index === 0 ? "M" : "L"}${pointX(index).toFixed(1)},${pointY(point.spent).toFixed(1)}`).join(" ");
  const area = `${line} L${pointX(points.length - 1).toFixed(1)},${height - padBottom} L${pointX(0).toFixed(1)},${height - padBottom} Z`;
  const dots = points
    .map((point, index) => {
      const anchor = index === 0 ? "start" : index === points.length - 1 ? "end" : "middle";
      return `
      <circle cx="${pointX(index).toFixed(1)}" cy="${pointY(point.spent).toFixed(1)}" r="4.5" fill="#0e7c5b" stroke="#ffffff" stroke-width="2" />
      <text x="${pointX(index).toFixed(1)}" y="${(pointY(point.spent) - 10).toFixed(1)}" text-anchor="${anchor}" class="chart-value">${formatShort(point.spent)}</text>
      <text x="${pointX(index).toFixed(1)}" y="${height - 8}" text-anchor="${anchor}" class="chart-label">${point.label} 2026</text>`;
    })
    .join("");
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Grafik tren pengeluaran enam bulan terakhir" xmlns="http://www.w3.org/2000/svg">
    <path d="${area}" fill="#0e7c5b" opacity="0.12" />
    <path d="${line}" fill="none" stroke="#0e7c5b" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />
    ${dots}
  </svg>`;
}

export function donutChart(used, total, color) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const ratio = total > 0 ? Math.min(1, used / total) : 0;
  const offset = circumference * (1 - ratio);
  return `<svg viewBox="0 0 140 140" width="140" height="140" role="img" aria-label="Donat pemakaian anggaran" xmlns="http://www.w3.org/2000/svg">
    <circle cx="70" cy="70" r="${radius}" fill="none" stroke="#e2e8f0" stroke-width="14" />
    <circle cx="70" cy="70" r="${radius}" fill="none" stroke="${color}" stroke-width="14" stroke-linecap="round"
      stroke-dasharray="${circumference.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"
      transform="rotate(-90 70 70)" />
    <text x="70" y="66" text-anchor="middle" class="donut-pct">${Math.round(ratio * 100)}%</text>
    <text x="70" y="84" text-anchor="middle" class="donut-sub">terpakai</text>
  </svg>`;
}
