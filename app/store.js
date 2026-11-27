// State dan penyimpanan SakuKeluarga: memuat data contoh, menyimpan perubahan
// ke localStorage (dengan cadangan di memori bila localStorage tidak ada),
// dan menghitung total-total yang dipakai semua halaman.
import { CATEGORIES, SAMPLE_STATE } from "./data.js";

const STORAGE_KEY = "sakukeluarga-v1";
let memoryFallback = null;

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function loadStored() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.expenses)) return null;
    return parsed;
  } catch (_err) {
    return memoryFallback;
  }
}

function persist(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (_err) {
    memoryFallback = clone(state);
  }
}

export const state = loadStored() ?? clone(SAMPLE_STATE);

export function saveState() {
  persist(state);
}

export function resetToSample() {
  const fresh = clone(SAMPLE_STATE);
  Object.keys(state).forEach((key) => delete state[key]);
  Object.assign(state, fresh);
  persist(state);
}

export function formatRp(amount) {
  const value = Math.round(Number(amount) || 0);
  return "Rp " + value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export function formatShort(amount) {
  const value = Number(amount) || 0;
  if (value >= 1000000) return "Rp " + (value / 1000000).toFixed(value % 1000000 === 0 ? 0 : 1).replace(".", ",") + " jt";
  if (value >= 1000) return "Rp " + Math.round(value / 1000) + " rb";
  return formatRp(value);
}

export function formatDate(isoDate) {
  const parts = String(isoDate).split("-");
  if (parts.length !== 3) return String(isoDate);
  return `${Number(parts[2])} Nov 2026`;
}

export function categoryById(id) {
  return CATEGORIES.find((category) => category.id === id) ?? CATEGORIES[0];
}

export function expensesInMonth(month) {
  return state.expenses.filter((expense) => expense.date.startsWith(month));
}

export function totalSpent(month) {
  return expensesInMonth(month).reduce((sum, expense) => sum + expense.amount, 0);
}

export function spentByCategory(month) {
  const totals = {};
  for (const category of CATEGORIES) totals[category.id] = 0;
  for (const expense of expensesInMonth(month)) {
    if (totals[expense.category] === undefined) totals[expense.category] = 0;
    totals[expense.category] += expense.amount;
  }
  return totals;
}

export function totalBudget() {
  return Object.values(state.budgets).reduce((sum, value) => sum + value, 0);
}

export function remainingMoney(month) {
  return state.income - totalSpent(month);
}

export function groupSpent(month) {
  const byCategory = spentByCategory(month);
  const groups = { kebutuhan: 0, keinginan: 0, tabungan: 0 };
  for (const category of CATEGORIES) {
    if (category.id === "tabungan") continue;
    groups[category.group] += byCategory[category.id] || 0;
  }
  groups.tabungan = state.budgets.tabungan;
  return groups;
}

export function unpaidBillsTotal() {
  return state.bills.filter((bill) => !bill.paid).reduce((sum, bill) => sum + bill.amount, 0);
}

export function nextExpenseId() {
  let max = 0;
  for (const expense of state.expenses) {
    const num = Number(String(expense.id).replace(/\D/g, "")) || 0;
    if (num > max) max = num;
  }
  return "t" + String(max + 1).padStart(2, "0");
}

export function addExpense(expense) {
  const entry = { id: nextExpenseId(), ...expense };
  state.expenses.push(entry);
  saveState();
  return entry;
}

export function updateExpense(id, patch) {
  const expense = state.expenses.find((item) => item.id === id);
  if (!expense) return false;
  Object.assign(expense, patch);
  saveState();
  return true;
}

export function deleteExpense(id) {
  const index = state.expenses.findIndex((item) => item.id === id);
  if (index < 0) return false;
  state.expenses.splice(index, 1);
  saveState();
  return true;
}

export function setBudget(categoryId, amount) {
  state.budgets[categoryId] = Math.max(0, Math.round(amount) || 0);
  saveState();
}

export function setIncome(amount) {
  state.income = Math.max(0, Math.round(amount) || 0);
  saveState();
}

export function toggleBillPaid(id) {
  const bill = state.bills.find((item) => item.id === id);
  if (!bill) return false;
  bill.paid = !bill.paid;
  saveState();
  return true;
}

export function addToGoal(id, amount) {
  const goal = state.goals.find((item) => item.id === id);
  if (!goal) return false;
  goal.saved = Math.min(goal.target, goal.saved + Math.max(0, Math.round(amount) || 0));
  saveState();
  return true;
}

export function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
