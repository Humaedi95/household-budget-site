// Router dan pengkabelan SakuKeluarga: membaca hash, merender halaman dari
// views.js, lalu memasang semua kendali (form, tombol, saringan) lewat
// delegasi kejadian pada elemen #view.
import {
  renderBudget, renderBills, renderCalculators, renderDashboard,
  renderExpenses, renderReport,
} from "./views.js";
import {
  addExpense, addToGoal, deleteExpense, formatRp, resetToSample, setBudget,
  setIncome, state, toggleBillPaid, updateExpense,
} from "./store.js";

const view = document.getElementById("view");
const navLinks = [...document.querySelectorAll("nav.main-nav a")];
let expenseFilter = "semua";

const ROUTES = {
  "": renderDashboard,
  "anggaran": renderBudget,
  "pengeluaran": () => renderExpenses(expenseFilter),
  "tagihan": renderBills,
  "kalkulator": renderCalculators,
  "laporan": renderReport,
};

function currentRoute() {
  const hash = window.location.hash.replace(/^#\/?/, "").split("?")[0];
  return ROUTES[hash] ? hash : "";
}

function render() {
  const route = currentRoute();
  view.innerHTML = ROUTES[route]();
  for (const link of navLinks) {
    link.classList.toggle("active", link.dataset.route === route);
  }
  window.scrollTo(0, 0);
}

function rerender() {
  render();
}

function readForm(form) {
  const data = {};
  for (const field of new FormData(form).entries()) data[field[0]] = field[1];
  return data;
}

function parseAmount(value) {
  const amount = Math.round(Number(value) || 0);
  return amount > 0 ? amount : 0;
}

function openEditDialog(id) {
  const expense = state.expenses.find((item) => item.id === id);
  const dialog = document.getElementById("edit-dialog");
  if (!expense || !dialog) return;
  document.getElementById("edit-id").value = expense.id;
  document.getElementById("edit-date").value = expense.date;
  document.getElementById("edit-category").value = expense.category;
  document.getElementById("edit-note").value = expense.note;
  document.getElementById("edit-amount").value = expense.amount;
  dialog.showModal();
}

function simulateWhatIf(form) {
  const data = readForm(form);
  const extra = parseAmount(data.incomeDelta) * (String(data.incomeDelta).trim().startsWith("-") ? -1 : 1);
  const cutBelanja = parseAmount(data.cutBelanja);
  const cutHiburan = parseAmount(data.cutHiburan);
  const now = state.income - state.expenses
    .filter((expense) => expense.date.startsWith(state.month))
    .reduce((sum, expense) => sum + expense.amount, 0);
  const after = now + extra + cutBelanja + cutHiburan;
  const result = document.getElementById("whatif-result");
  result.innerHTML = `<p>Sisa uang sekarang: <strong>${formatRp(now)}</strong></p>
    <p>Setelah simulasi: <strong>${formatRp(after)}</strong> (${after >= now ? "+" : ""}${formatRp(after - now)}).</p>
    <p class="calc-note">${after >= now
      ? "Simulasi ini menambah sisa uang — pindahkan selisihnya ke dana darurat."
      : "Simulasi ini mengurangi sisa uang — periksa lagi angka yang diubah."}</p>`;
}

function calculateDebt(form) {
  const data = readForm(form);
  const principal = parseAmount(data.principal);
  const rate = Number(data.rate) || 0;
  const payment = parseAmount(data.payment);
  const result = document.getElementById("debt-result");
  if (principal <= 0 || payment <= 0) {
    result.innerHTML = "<p>Isi sisa utang dan cicilan per bulan dengan angka di atas nol.</p>";
    return;
  }
  const monthlyRate = rate / 100;
  if (monthlyRate > 0 && payment <= principal * monthlyRate) {
    result.innerHTML = "<p>Cicilan per bulan lebih kecil dari bunganya — utang tidak akan pernah lunas. Naikkan cicilan.</p>";
    return;
  }
  let balance = principal;
  let months = 0;
  let totalInterest = 0;
  while (balance > 0 && months < 600) {
    const interest = balance * monthlyRate;
    totalInterest += interest;
    balance = balance + interest - payment;
    months += 1;
  }
  result.innerHTML = `<p>Dengan cicilan ${formatRp(payment)} per bulan, utang ${formatRp(principal)} lunas dalam
    <strong>${months} bulan</strong> dengan total bunga sekitar <strong>${formatRp(totalInterest)}</strong>.</p>
    <p class="calc-note">Total yang dibayar: ${formatRp(principal + totalInterest)}.</p>`;
}

function calculateRule(form) {
  const data = readForm(form);
  const income = parseAmount(data.income);
  const result = document.getElementById("rule-result");
  if (income <= 0) {
    result.innerHTML = "<p>Isi pemasukan bulanan dengan angka di atas nol.</p>";
    return;
  }
  const groups = { kebutuhan: 0, keinginan: 0 };
  for (const expense of state.expenses.filter((item) => item.date.startsWith(state.month))) {
    const category = expense.category;
    if (["belanja", "transportasi", "tagihan", "pendidikan", "kesehatan"].includes(category)) groups.kebutuhan += expense.amount;
    if (["makanan", "hiburan", "pakaian"].includes(category)) groups.keinginan += expense.amount;
  }
  result.innerHTML = `<p><strong>Kebutuhan 50%:</strong> ${formatRp(income * 0.5)} — aktual ${formatRp(groups.kebutuhan)} (${Math.round((groups.kebutuhan / income) * 100)}%)</p>
    <p><strong>Keinginan 30%:</strong> ${formatRp(income * 0.3)} — aktual ${formatRp(groups.keinginan)} (${Math.round((groups.keinginan / income) * 100)}%)</p>
    <p><strong>Tabungan 20%:</strong> ${formatRp(income * 0.2)} — dialokasikan ${formatRp(state.budgets.tabungan)} (${Math.round((state.budgets.tabungan / income) * 100)}%)</p>
    <p class="calc-note">${groups.kebutuhan <= income * 0.5 ? "Kebutuhan sudah di bawah 50% — bagus." : "Kebutuhan melewati 50%. Pangkas belanja harian atau tagihan."}</p>`;
}

view.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const action = button.dataset.action;
  const id = button.dataset.id;
  if (action === "pay-bill") {
    toggleBillPaid(id);
    rerender();
  } else if (action === "delete-expense") {
    if (window.confirm("Hapus transaksi ini?")) {
      deleteExpense(id);
      rerender();
    }
  } else if (action === "edit-expense") {
    openEditDialog(id);
  } else if (action === "close-dialog") {
    document.getElementById("edit-dialog")?.close();
  }
});

view.addEventListener("change", (event) => {
  const target = event.target;
  if (target.matches("[data-action='edit-budget']")) {
    setBudget(target.dataset.id, target.value);
    rerender();
  } else if (target.id === "filter-category") {
    expenseFilter = target.value;
    rerender();
  }
});

view.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.target;
  if (form.id === "expense-form") {
    const data = readForm(form);
    addExpense({
      date: data.date,
      category: data.category,
      note: data.note.trim(),
      amount: parseAmount(data.amount),
    });
    rerender();
  } else if (form.id === "edit-form") {
    const data = readForm(form);
    updateExpense(data.id, {
      date: data.date,
      category: data.category,
      note: data.note.trim(),
      amount: parseAmount(data.amount),
    });
    document.getElementById("edit-dialog")?.close();
    rerender();
  } else if (form.id === "income-form") {
    setIncome(readForm(form).income);
    rerender();
  } else if (form.id === "rule-form") {
    calculateRule(form);
  } else if (form.id === "whatif-form") {
    simulateWhatIf(form);
  } else if (form.id === "debt-form") {
    calculateDebt(form);
  } else if (form.classList.contains("goal-form")) {
    addToGoal(form.dataset.goal, readForm(form).amount);
    rerender();
  }
});

document.getElementById("reset-sample").addEventListener("click", () => {
  if (window.confirm("Kembalikan semua data ke contoh awal? Perubahan Anda akan hilang.")) {
    expenseFilter = "semua";
    resetToSample();
    rerender();
  }
});

window.addEventListener("hashchange", render);
render();
