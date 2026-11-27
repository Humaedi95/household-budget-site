// Data contoh SakuKeluarga: satu rumah tangga di Jakarta, November 2026.
// Semua angka konsisten: total pengeluaran Rp 7.034.500 dari pemasukan
// Rp 12.500.000, dan total anggaran per kategori sama dengan pemasukan.

export const HOUSEHOLD_NAME = "Keluarga Wijaya";
export const HOUSEHOLD_CITY = "Jakarta";
export const CURRENT_MONTH = "2026-11";
export const MONTH_LABEL = "November 2026";

export const CATEGORIES = [
  { id: "belanja", label: "Belanja Harian", group: "kebutuhan", color: "#0e7c5b", icon: "🛒" },
  { id: "makanan", label: "Makanan & Minuman", group: "keinginan", color: "#d97706", icon: "🍜" },
  { id: "transportasi", label: "Transportasi", group: "kebutuhan", color: "#2563eb", icon: "🛵" },
  { id: "tagihan", label: "Tagihan & Utilitas", group: "kebutuhan", color: "#7c3aed", icon: "💡" },
  { id: "pendidikan", label: "Pendidikan", group: "kebutuhan", color: "#0891b2", icon: "📚" },
  { id: "kesehatan", label: "Kesehatan", group: "kebutuhan", color: "#dc2626", icon: "💊" },
  { id: "hiburan", label: "Hiburan", group: "keinginan", color: "#db2777", icon: "🎬" },
  { id: "pakaian", label: "Pakaian", group: "keinginan", color: "#65a30d", icon: "👕" },
  { id: "tabungan", label: "Tabungan", group: "tabungan", color: "#0f766e", icon: "💰" },
];

export const GROUPS = {
  kebutuhan: { label: "Kebutuhan", target: 50 },
  keinginan: { label: "Keinginan", target: 30 },
  tabungan: { label: "Tabungan", target: 20 },
};

export const SAMPLE_STATE = {
  income: 12500000,
  month: "2026-11",
  budgets: {
    belanja: 3000000,
    makanan: 1500000,
    transportasi: 1200000,
    tagihan: 1800000,
    pendidikan: 1500000,
    kesehatan: 500000,
    hiburan: 600000,
    pakaian: 400000,
    tabungan: 2000000,
  },
  expenses: [
    { id: "t01", date: "2026-11-02", category: "belanja", note: "Pasar tradisional — sayur & buah", amount: 185000 },
    { id: "t02", date: "2026-11-03", category: "makanan", note: "Warteg — makan siang", amount: 28000 },
    { id: "t03", date: "2026-11-05", category: "belanja", note: "Supermarket — belanja mingguan", amount: 642000 },
    { id: "t04", date: "2026-11-05", category: "tagihan", note: "Listrik PLN", amount: 425000 },
    { id: "t05", date: "2026-11-06", category: "tagihan", note: "Internet & TV kabel", amount: 389000 },
    { id: "t06", date: "2026-11-07", category: "makanan", note: "GoFood — ayam geprek", amount: 56000 },
    { id: "t07", date: "2026-11-08", category: "transportasi", note: "Bensin mobil", amount: 350000 },
    { id: "t08", date: "2026-11-09", category: "belanja", note: "Pasar tradisional — ikan & ayam", amount: 210000 },
    { id: "t09", date: "2026-11-10", category: "tagihan", note: "Air PDAM", amount: 156000 },
    { id: "t10", date: "2026-11-11", category: "makanan", note: "Kopi & sarapan keluarga", amount: 84500 },
    { id: "t11", date: "2026-11-12", category: "belanja", note: "Supermarket — kebutuhan dapur", amount: 587500 },
    { id: "t12", date: "2026-11-12", category: "tagihan", note: "Pulsa & paket data", amount: 120000 },
    { id: "t13", date: "2026-11-13", category: "pendidikan", note: "Buku & alat tulis anak", amount: 185000 },
    { id: "t14", date: "2026-11-14", category: "transportasi", note: "Ojek online", amount: 68000 },
    { id: "t15", date: "2026-11-15", category: "makanan", note: "Restoran keluarga — makan malam", amount: 312000 },
    { id: "t16", date: "2026-11-16", category: "belanja", note: "Pasar tradisional — sayur & buah", amount: 198000 },
    { id: "t17", date: "2026-11-17", category: "kesehatan", note: "Apotek — vitamin & obat", amount: 95000 },
    { id: "t18", date: "2026-11-18", category: "pakaian", note: "Baju anak — seragam olahraga", amount: 240000 },
    { id: "t19", date: "2026-11-19", category: "belanja", note: "Supermarket — belanja mingguan", amount: 611000 },
    { id: "t20", date: "2026-11-20", category: "makanan", note: "GoFood — makan malam", amount: 72000 },
    { id: "t21", date: "2026-11-21", category: "transportasi", note: "Bensin motor", amount: 100000 },
    { id: "t22", date: "2026-11-22", category: "hiburan", note: "Bioskop keluarga — 4 tiket", amount: 180000 },
    { id: "t23", date: "2026-11-23", category: "belanja", note: "Pasar tradisional — beras 10 kg", amount: 176500 },
    { id: "t24", date: "2026-11-24", category: "makanan", note: "Warung makan — makan siang", amount: 45000 },
    { id: "t25", date: "2026-11-25", category: "transportasi", note: "Tol & parkir", amount: 145000 },
    { id: "t26", date: "2026-11-26", category: "belanja", note: "Supermarket — belanja mingguan", amount: 524000 },
    { id: "t27", date: "2026-11-01", category: "transportasi", note: "Bensin motor", amount: 100000 },
    { id: "t28", date: "2026-11-04", category: "pendidikan", note: "SPP sekolah anak", amount: 750000 },
  ],
  bills: [
    { id: "b1", name: "Listrik PLN", amount: 425000, dueDay: 5, paid: true, note: "Tagihan November sudah dibayar" },
    { id: "b2", name: "Internet & TV kabel", amount: 389000, dueDay: 6, paid: true, note: "Tagihan November sudah dibayar" },
    { id: "b3", name: "Air PDAM", amount: 156000, dueDay: 10, paid: true, note: "Tagihan November sudah dibayar" },
    { id: "b4", name: "Iuran RT & keamanan", amount: 75000, dueDay: 15, paid: false, note: "Jatuh tempo 15 November" },
    { id: "b5", name: "Cicilan motor", amount: 1150000, dueDay: 20, paid: false, note: "Angsuran ke-14 dari 35" },
  ],
  goals: [
    { id: "g1", name: "Dana darurat", target: 15000000, saved: 8750000, note: "Target 6× pengeluaran bulanan" },
    { id: "g2", name: "Liburan keluarga ke Yogyakarta", target: 5000000, saved: 2400000, note: "Berangkat Juni 2027" },
  ],
  // Total pengeluaran bulanan Juni–Oktober 2026 (untuk tren di Laporan).
  monthlyTotals: [
    { month: "2026-06", label: "Jun", spent: 6420000 },
    { month: "2026-07", label: "Jul", spent: 6890000 },
    { month: "2026-08", label: "Agu", spent: 7210000 },
    { month: "2026-09", label: "Sep", spent: 6780000 },
    { month: "2026-10", label: "Okt", spent: 7150000 },
    { month: "2026-11", label: "Nov", spent: 7034500 },
  ],
};
