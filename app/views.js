// Perender halaman SakuKeluarga: satu fungsi per rute hash. Setiap fungsi
// mengembalikan HTML lengkap untuk rute itu, memakai angka asli dari store.
import { CATEGORIES, GROUPS, MONTH_LABEL } from "./data.js";
import { budgetBarChart, donutChart, monthlyTrendChart } from "./charts.js";
import {
  categoryById, escapeHtml, formatDate, formatRp, formatShort, groupSpent,
  remainingMoney, spentByCategory, state, totalBudget, totalSpent, unpaidBillsTotal,
} from "./store.js";

function progressBar(used, total, color) {
  const pct = total > 0 ? Math.min(100, Math.round((used / total) * 100)) : 0;
  const over = used > total;
  return `<div class="bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
    <span class="bar-fill ${over ? "bar-over" : ""}" style="width:${pct}%;background:${color}"></span>
  </div>
  <p class="bar-note">${over ? "Lewat anggaran " + formatRp(used - total) : formatRp(total - used) + " lagi tersisa"}</p>`;
}

function statCard(label, value, sub, tone) {
  return `<article class="card stat ${tone || ""}">
    <p class="stat-label">${label}</p>
    <p class="stat-value">${value}</p>
    <p class="stat-sub">${sub}</p>
  </article>`;
}

export function renderDashboard() {
  const month = state.month;
  const spent = totalSpent(month);
  const remaining = remainingMoney(month);
  const byCategory = spentByCategory(month);
  const topCategories = [...CATEGORIES]
    .filter((category) => category.id !== "tabungan")
    .map((category) => ({ ...category, spent: byCategory[category.id] || 0 }))
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 4);
  const recent = [...state.expenses]
    .filter((expense) => expense.date.startsWith(month))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6);
  const unpaid = state.bills.filter((bill) => !bill.paid);
  const savedPct = Math.round((spent / state.income) * 100);
  const usedCategoryCount = CATEGORIES.filter((category) => category.id !== "tabungan" && (byCategory[category.id] || 0) > 0).length;
  const today = new Date();
  const daysLeft = today.getFullYear() === 2026 && today.getMonth() === 10
    ? Math.max(0, 30 - today.getDate())
    : null;
  const daysText = daysLeft === null ? "sampai akhir bulan" : `untuk ${daysLeft} hari ke depan`;

  return `
  <section class="hero">
    <div>
      <p class="eyebrow">${HOUSEHOLD_LABEL}</p>
      <h1>Ringkasan Anggaran ${MONTH_LABEL}</h1>
      <p class="lede">Pemasukan keluarga Rp 12.500.000 sebulan. Bulan ini sudah terpakai
      ${savedPct}% — sisa ${formatRp(remaining)} ${daysText}.</p>
      <p class="hero-actions">
        <a class="btn btn-primary" href="#/pengeluaran">+ Catat pengeluaran</a>
        <a class="btn" href="#/anggaran">Lihat anggaran</a>
      </p>
    </div>
    ${donutChart(spent, state.income, "#0e7c5b")}
  </section>

  <section class="grid stats" aria-label="Ringkasan angka">
    ${statCard("Pemasukan bulan ini", formatRp(state.income), "Gaji + usaha sampingan", "tone-green")}
    ${statCard("Pengeluaran bulan ini", formatRp(spent), usedCategoryCount + " kategori terpakai", "tone-red")}
    ${statCard("Sisa uang", formatRp(remaining), "Bisa ditabung atau dipakai", "tone-blue")}
    ${statCard("Tagihan belum dibayar", formatRp(unpaidBillsTotal()), unpaid.length + " tagihan menunggu", "tone-amber")}
  </section>

  <section class="grid two">
    <article class="card">
      <h2>Kategori terbesar bulan ini</h2>
      ${topCategories.map((category) => `
        <div class="cat-row">
          <span class="cat-dot" style="background:${category.color}"></span>
          <span class="cat-name">${category.icon} ${category.label}</span>
          <strong>${formatRp(category.spent)}</strong>
        </div>
        ${progressBar(category.spent, state.budgets[category.id], category.color)}`).join("")}
      <p><a href="#/anggaran">Atur semua anggaran &rarr;</a></p>
    </article>

    <article class="card">
      <h2>Pengeluaran terakhir</h2>
      <ul class="tx-list">
        ${recent.map((expense) => {
          const category = categoryById(expense.category);
          return `<li>
            <span class="cat-dot" style="background:${category.color}"></span>
            <span class="tx-note">${escapeHtml(expense.note)}</span>
            <span class="tx-date">${formatDate(expense.date)}</span>
            <strong>${formatRp(expense.amount)}</strong>
          </li>`;
        }).join("")}
      </ul>
      <p><a href="#/pengeluaran">Semua ${state.expenses.filter((e) => e.date.startsWith(month)).length} transaksi &rarr;</a></p>
    </article>
  </section>

  <section class="card">
    <h2>Pengingat tagihan</h2>
    ${unpaid.length === 0
      ? "<p>Semua tagihan bulan ini sudah dibayar. Bagus!</p>"
      : `<ul class="bill-list">${unpaid.map((bill) => `
        <li><strong>${escapeHtml(bill.name)}</strong> — ${formatRp(bill.amount)} · jatuh tempo ${bill.dueDay} November
        <button class="btn btn-small" data-action="pay-bill" data-id="${bill.id}">Tandai lunas</button></li>`).join("")}</ul>`}
    <p><a href="#/tagihan">Kelola tagihan &amp; tujuan tabungan &rarr;</a></p>
  </section>

  <section class="card tip">
    <h2>Tips bulan ini</h2>
    <p>Belanja harian sudah lewat anggaran ${formatRp(byCategory.belanja - state.budgets.belanja)}.
    Pindahkan sisa dana hiburan (${formatRp(state.budgets.hiburan - byCategory.hiburan)}) ke belanja,
    atau masak di rumah tiga kali seminggu sampai akhir bulan.</p>
  </section>`;
}

export function renderBudget() {
  const month = state.month;
  const byCategory = spentByCategory(month);
  const budgetTotal = totalBudget();
  return `
  <section class="page-head">
    <h1>Perencana Anggaran</h1>
    <p class="lede">Anggaran per kategori untuk ${MONTH_LABEL}. Total anggaran
    ${formatRp(budgetTotal)} sama dengan pemasukan ${formatRp(state.income)}.
    Ubah angka di bawah — total ikut berubah dan langsung tersimpan.</p>
  </section>

  <form id="income-form" class="card income-form">
    <label for="income-input"><strong>Pemasukan bulanan keluarga</strong></label>
    <div class="inline-form">
      <span class="rp">Rp</span>
      <input id="income-input" name="income" type="number" min="0" step="50000" value="${state.income}" required>
      <button class="btn btn-primary" type="submit">Simpan pemasukan</button>
    </div>
    <p class="hint">Gaji pokok Rp 10.000.000 + usaha sampingan Rp 2.500.000.</p>
  </form>

  <section class="card">
    <h2>Anggaran per kategori</h2>
    <div class="budget-list">
      ${CATEGORIES.map((category) => {
        const spent = category.id === "tabungan" ? state.budgets.tabungan : byCategory[category.id] || 0;
        const budget = state.budgets[category.id];
        const pct = budget > 0 ? Math.round((spent / budget) * 100) : 0;
        return `<div class="budget-row">
          <div class="budget-info">
            <span class="cat-dot" style="background:${category.color}"></span>
            <div>
              <strong>${category.icon} ${category.label}</strong>
              <span class="muted">${category.id === "tabungan" ? "Dialokasikan ke tabungan" : "Terpakai " + formatRp(spent) + " dari " + formatRp(budget) + " (" + pct + "%)"}</span>
            </div>
          </div>
          <label class="budget-edit">
            <span class="sr-only">Anggaran ${category.label}</span>
            <span class="rp">Rp</span>
            <input type="number" min="0" step="50000" value="${budget}" data-action="edit-budget" data-id="${category.id}">
          </label>
          ${category.id === "tabungan" ? "" : progressBar(spent, budget, category.color)}
        </div>`;
      }).join("")}
    </div>
    <p class="total-line">Total anggaran <strong>${formatRp(budgetTotal)}</strong> dari pemasukan
    <strong>${formatRp(state.income)}</strong> — ${budgetTotal === state.income ? "pas, tidak ada sisa yang belum dialokasikan." : budgetTotal > state.income ? "melebihi pemasukan " + formatRp(budgetTotal - state.income) + "." : "sisa " + formatRp(state.income - budgetTotal) + " belum dialokasikan."}</p>
  </section>

  <section class="card">
    <h2>Aturan 50/30/20 sekilas</h2>
    <p>Kebutuhan sebaiknya 50% (${formatRp(state.income * 0.5)}), keinginan 30%
    (${formatRp(state.income * 0.3)}), tabungan 20% (${formatRp(state.income * 0.2)}).
    Anggaran keluarga ini: kebutuhan ${formatRp(groupSpent(month).kebutuhan)},
    keinginan ${formatRp(groupSpent(month).keinginan)}, tabungan ${formatRp(state.budgets.tabungan)}.
    Hitung lengkapnya di <a href="#/kalkulator">Kalkulator</a>.</p>
  </section>`;
}

export function renderExpenses(filterCategory) {
  const month = state.month;
  let list = state.expenses.filter((expense) => expense.date.startsWith(month));
  if (filterCategory && filterCategory !== "semua") {
    list = list.filter((expense) => expense.category === filterCategory);
  }
  list = [...list].sort((a, b) => b.date.localeCompare(a.date));
  const shownTotal = list.reduce((sum, expense) => sum + expense.amount, 0);
  return `
  <section class="page-head">
    <h1>Pelacak Pengeluaran</h1>
    <p class="lede">${list.length} transaksi pada ${MONTH_LABEL}, total
    <strong>${formatRp(shownTotal)}</strong>. Tambah, ubah, atau hapus transaksi —
    semua total di situs ikut berubah.</p>
  </section>

  <section class="card">
    <h2>Tambah pengeluaran baru</h2>
    <form id="expense-form" class="form-grid">
      <label>Tanggal <input type="date" name="date" value="2026-11-27" min="2026-11-01" max="2026-11-30" required></label>
      <label>Kategori
        <select name="category">${CATEGORIES.filter((c) => c.id !== "tabungan").map((c) => `<option value="${c.id}">${c.label}</option>`).join("")}</select>
      </label>
      <label>Catatan <input type="text" name="note" maxlength="80" placeholder="Contoh: Pasar — sayur & buah" required></label>
      <label>Nominal (Rp) <input type="number" name="amount" min="1000" step="500" placeholder="150000" required></label>
      <button class="btn btn-primary" type="submit">Simpan pengeluaran</button>
    </form>
    <p class="hint">Contoh cepat: tanggal 27 Nov, kategori Belanja Harian, nominal Rp 150.000.</p>
  </section>

  <section class="card">
    <h2>Daftar transaksi</h2>
    <form class="filter-row" id="filter-form">
      <label for="filter-category">Saring kategori</label>
      <select id="filter-category" name="category">
        <option value="semua">Semua kategori</option>
        ${CATEGORIES.filter((c) => c.id !== "tabungan").map((c) => `<option value="${c.id}" ${filterCategory === c.id ? "selected" : ""}>${c.label}</option>`).join("")}
      </select>
      <span class="muted">Menampilkan ${list.length} dari ${state.expenses.filter((e) => e.date.startsWith(month)).length} transaksi</span>
    </form>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Tanggal</th><th>Kategori</th><th>Catatan</th><th class="num">Nominal</th><th>Aksi</th></tr></thead>
        <tbody>
          ${list.map((expense) => {
            const category = categoryById(expense.category);
            return `<tr>
              <td>${formatDate(expense.date)}</td>
              <td><span class="cat-dot" style="background:${category.color}"></span> ${category.label}</td>
              <td>${escapeHtml(expense.note)}</td>
              <td class="num">${formatRp(expense.amount)}</td>
              <td class="actions">
                <button class="btn btn-small" data-action="edit-expense" data-id="${expense.id}">Ubah</button>
                <button class="btn btn-small btn-danger" data-action="delete-expense" data-id="${expense.id}">Hapus</button>
              </td>
            </tr>`;
          }).join("")}
        </tbody>
      </table>
    </div>
  </section>

  <dialog id="edit-dialog">
    <form method="dialog" id="edit-form" class="form-grid">
      <h2>Ubah pengeluaran</h2>
      <input type="hidden" name="id" id="edit-id">
      <label>Tanggal <input type="date" name="date" id="edit-date" min="2026-11-01" max="2026-11-30" required></label>
      <label>Kategori
        <select name="category" id="edit-category">${CATEGORIES.filter((c) => c.id !== "tabungan").map((c) => `<option value="${c.id}">${c.label}</option>`).join("")}</select>
      </label>
      <label>Catatan <input type="text" name="note" id="edit-note" maxlength="80" required></label>
      <label>Nominal (Rp) <input type="number" name="amount" id="edit-amount" min="1000" step="500" required></label>
      <div class="dialog-actions">
        <button class="btn btn-primary" type="submit">Simpan perubahan</button>
        <button class="btn" type="button" data-action="close-dialog">Batal</button>
      </div>
    </form>
  </dialog>`;
}

export function renderBills() {
  return `
  <section class="page-head">
    <h1>Tagihan &amp; Tujuan Tabungan</h1>
    <p class="lede">Tagihan rutin bulan ini total ${formatRp(state.bills.reduce((s, b) => s + b.amount, 0))},
    ${formatRp(unpaidBillsTotal())} di antaranya belum dibayar. Tandai lunas begitu dibayar.</p>
  </section>

  <section class="card">
    <h2>Tagihan rutin — November 2026</h2>
    <ul class="bill-list big">
      ${state.bills.map((bill) => `
        <li class="${bill.paid ? "paid" : "unpaid"}">
          <div>
            <strong>${escapeHtml(bill.name)}</strong>
            <span class="muted">${escapeHtml(bill.note)}</span>
          </div>
          <div class="bill-right">
            <strong>${formatRp(bill.amount)}</strong>
            <span class="badge ${bill.paid ? "badge-paid" : "badge-due"}">${bill.paid ? "✓ Lunas" : "Jatuh tempo " + bill.dueDay + " Nov"}</span>
            <button class="btn btn-small" data-action="pay-bill" data-id="${bill.id}">${bill.paid ? "Batalkan lunas" : "Tandai lunas"}</button>
          </div>
        </li>`).join("")}
    </ul>
  </section>

  <section class="card">
    <h2>Tujuan tabungan</h2>
    ${state.goals.map((goal) => {
      const pct = Math.round((goal.saved / goal.target) * 100);
      return `<div class="goal">
        <div class="goal-head">
          <div><strong>${escapeHtml(goal.name)}</strong><span class="muted">${escapeHtml(goal.note)}</span></div>
          <strong>${formatRp(goal.saved)} / ${formatRp(goal.target)}</strong>
        </div>
        ${progressBar(goal.saved, goal.target, "#0f766e")}
        <form class="inline-form goal-form" data-goal="${goal.id}">
          <span class="rp">Rp</span>
          <input type="number" name="amount" min="10000" step="10000" value="250000" aria-label="Tambah ke ${escapeHtml(goal.name)}" required>
          <button class="btn btn-primary btn-small" type="submit">+ Tambah tabungan</button>
          <span class="muted">${pct}% tercapai — kurang ${formatRp(goal.target - goal.saved)}</span>
        </form>
      </div>`;
    }).join("")}
    <p class="hint">Sisa uang bulan ini ${formatRp(remainingMoney(state.month))} — cukup untuk menambah
    tabungan dana darurat sampai ${formatRp(state.goals[0].saved + 1000000)} bila dipindahkan Rp 1.000.000.</p>
  </section>`;
}

export function renderCalculators() {
  const groups = groupSpent(state.month);
  const income = state.income;
  return `
  <section class="page-head">
    <h1>Kalkulator Anggaran</h1>
    <p class="lede">Tiga alat bantu: bagi pemasukan dengan aturan 50/30/20, simulasikan
    perubahan pemasukan atau pengeluaran, dan hitung berapa lama utang lunas.</p>
  </section>

  <section class="grid two">
    <article class="card">
      <h2>Aturan 50/30/20</h2>
      <p>Masukkan pemasukan bulanan, lihat pembagian idealnya — lalu bandingkan
      dengan pengeluaran keluarga bulan ini.</p>
      <form id="rule-form" class="inline-form">
        <label for="rule-income">Pemasukan (Rp)</label>
        <input id="rule-income" name="income" type="number" min="0" step="100000" value="${income}" required>
        <button class="btn btn-primary" type="submit">Hitung</button>
      </form>
      <div id="rule-result" class="calc-result">
        <p><strong>Kebutuhan 50%:</strong> ${formatRp(income * 0.5)} — aktual ${formatRp(groups.kebutuhan)} (${Math.round((groups.kebutuhan / income) * 100)}%)</p>
        <p><strong>Keinginan 30%:</strong> ${formatRp(income * 0.3)} — aktual ${formatRp(groups.keinginan)} (${Math.round((groups.keinginan / income) * 100)}%)</p>
        <p><strong>Tabungan 20%:</strong> ${formatRp(income * 0.2)} — dialokasikan ${formatRp(state.budgets.tabungan)} (${Math.round((state.budgets.tabungan / income) * 100)}%)</p>
        <p class="calc-note">${groups.kebutuhan <= income * 0.5 ? "Kebutuhan sudah di bawah 50% — bagus." : "Kebutuhan melewati 50%. Pangkas belanja harian atau tagihan."}</p>
      </div>
    </article>

    <article class="card">
      <h2>Simulasi "Bagaimana jika"</h2>
      <p>Ubah satu angka dan lihat sisa uang di akhir bulan.</p>
      <form id="whatif-form" class="form-grid">
        <label>Pemasukan naik/turun (Rp) <input type="number" name="incomeDelta" step="100000" value="500000"></label>
        <label>Belanja harian dipangkas (Rp) <input type="number" name="cutBelanja" step="50000" value="300000"></label>
        <label>Langganan hiburan dipangkas (Rp) <input type="number" name="cutHiburan" step="50000" value="180000"></label>
        <button class="btn btn-primary" type="submit">Simulasikan</button>
      </form>
      <div id="whatif-result" class="calc-result">
        <p>Sisa uang sekarang: <strong>${formatRp(remainingMoney(state.month))}</strong></p>
        <p class="calc-note">Coba: pemasukan +Rp 500.000, pangkas belanja Rp 300.000, dan hentikan
        langganan hiburan Rp 180.000 — sisa naik menjadi ${formatRp(remainingMoney(state.month) + 500000 + 300000 + 180000)}.</p>
      </div>
    </article>
  </section>

  <section class="card">
    <h2>Kalkulator lunasi utang</h2>
    <p>Contoh: sisa cicilan motor Rp 11.500.000, bunga 1% per bulan, cicilan Rp 1.150.000
    per bulan. Ubah angkanya untuk utang Anda sendiri.</p>
    <form id="debt-form" class="form-grid three">
      <label>Sisa utang (Rp) <input type="number" name="principal" min="0" step="100000" value="11500000" required></label>
      <label>Bunga per bulan (%) <input type="number" name="rate" min="0" step="0.1" value="1" required></label>
      <label>Cicilan per bulan (Rp) <input type="number" name="payment" min="0" step="50000" value="1150000" required></label>
      <button class="btn btn-primary" type="submit">Hitung pelunasan</button>
    </form>
    <div id="debt-result" class="calc-result">
      <p>Dengan cicilan Rp 1.150.000 per bulan, utang Rp 11.500.000 lunas dalam
      <strong>11 bulan</strong> dengan total bunga sekitar <strong>Rp 693.000</strong>.</p>
      <p class="calc-note">Naikkan cicilan Rp 200.000 per bulan dan utang lunas 2 bulan lebih cepat.</p>
    </div>
  </section>`;
}

export function renderReport() {
  const month = state.month;
  const byCategory = spentByCategory(month);
  const rows = CATEGORIES.filter((c) => c.id !== "tabungan").map((category) => ({
    label: category.label,
    spent: byCategory[category.id] || 0,
    budget: state.budgets[category.id],
    color: category.color,
  }));
  const spent = totalSpent(month);
  const topRow = [...rows].sort((a, b) => b.spent - a.spent)[0];
  const points = state.monthlyTotals;
  return `
  <section class="page-head">
    <h1>Laporan Bulanan</h1>
    <p class="lede">November 2026: pengeluaran ${formatRp(spent)} dari pemasukan
    ${formatRp(state.income)} (${Math.round((spent / state.income) * 100)}%).
    Kategori terbesar: ${topRow.label} (${formatRp(topRow.spent)}).</p>
  </section>

  <section class="grid two">
    <article class="card">
      <h2>Anggaran vs realisasi per kategori</h2>
      ${budgetBarChart(rows)}
      <p class="hint">Batang berwarna = realisasi, batang abu-abu = anggaran. Belanja harian
      satu-satunya kategori yang lewat anggaran bulan ini.</p>
    </article>
    <article class="card">
      <h2>Tren pengeluaran 6 bulan</h2>
      ${monthlyTrendChart(points)}
      <p class="hint">Pengeluaran paling tinggi Agustus 2026 (${formatRp(7210000)}) karena
      biaya masuk sekolah; November turun ${formatRp(7150000 - 7034500)} dari Oktober.</p>
    </article>
  </section>

  <section class="card">
    <h2>Rincian per kategori</h2>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Kategori</th><th class="num">Anggaran</th><th class="num">Terpakai</th><th class="num">Sisa</th><th class="num">% Terpakai</th></tr></thead>
        <tbody>
          ${rows.map((row) => `<tr>
            <td><span class="cat-dot" style="background:${row.color}"></span> ${row.label}</td>
            <td class="num">${formatRp(row.budget)}</td>
            <td class="num">${formatRp(row.spent)}</td>
            <td class="num">${formatRp(row.budget - row.spent)}</td>
            <td class="num">${Math.round((row.spent / row.budget) * 100)}%</td>
          </tr>`).join("")}
          <tr class="total-row"><td><strong>Total</strong></td>
            <td class="num"><strong>${formatRp(rows.reduce((s, r) => s + r.budget, 0))}</strong></td>
            <td class="num"><strong>${formatRp(spent)}</strong></td>
            <td class="num"><strong>${formatRp(rows.reduce((s, r) => s + r.budget, 0) - spent)}</strong></td>
            <td class="num"><strong>${Math.round((spent / rows.reduce((s, r) => s + r.budget, 0)) * 100)}%</strong></td>
          </tr>
        </tbody>
      </table>
    </div>
    <p class="hint">Sisa anggaran ${formatRp(rows.reduce((s, r) => s + r.budget, 0) - spent)} bisa dipindahkan
    ke dana darurat — targetnya kurang ${formatRp(state.goals[0].target - state.goals[0].saved)} lagi.</p>
  </section>`;
}

const HOUSEHOLD_LABEL = "Keluarga Wijaya · Jakarta";
