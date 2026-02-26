// -------------------------
// Demo data
// -------------------------
function cryptoRandomId() {
  if (window.crypto?.getRandomValues) {
    const buf = new Uint32Array(2);
    crypto.getRandomValues(buf);
    return `${buf[0].toString(16)}${buf[1].toString(16)}`;
  }
  return String(Math.random()).slice(2);
}

const initialTransactions = [
  {
    id: cryptoRandomId(),
    type: 'income',
    category: 'Plata',
    description: 'Plata (februar)',
    date: '2026-02-01',
    amount: 145000,
  },
  {
    id: cryptoRandomId(),
    type: 'expense',
    category: 'Kirija',
    description: 'Kirija',
    date: '2026-02-02',
    amount: 45000,
  },
  {
    id: cryptoRandomId(),
    type: 'expense',
    category: 'Računi',
    description: 'Struja i internet',
    date: '2026-02-03',
    amount: 8200,
  },
  {
    id: cryptoRandomId(),
    type: 'expense',
    category: 'Hrana',
    description: 'Namirnice (market)',
    date: '2026-02-04',
    amount: 5600,
  },
  {
    id: cryptoRandomId(),
    type: 'income',
    category: 'Bonus',
    description: 'Bonus projekat',
    date: '2026-02-05',
    amount: 18000,
  },
  {
    id: cryptoRandomId(),
    type: 'expense',
    category: 'Prevoz',
    description: 'Gorivo',
    date: '2026-02-06',
    amount: 4200,
  },
  {
    id: cryptoRandomId(),
    type: 'expense',
    category: 'Zabava',
    description: 'Bioskop',
    date: '2026-02-07',
    amount: 1200,
  },
  {
    id: cryptoRandomId(),
    type: 'expense',
    category: 'Zdravlje',
    description: 'Apoteka',
    date: '2026-02-08',
    amount: 950,
  },
  {
    id: cryptoRandomId(),
    type: 'income',
    category: 'Freelance',
    description: 'Freelance posao',
    date: '2026-02-10',
    amount: 22000,
  },
  {
    id: cryptoRandomId(),
    type: 'expense',
    category: 'Kupovina',
    description: 'Odeća',
    date: '2026-02-12',
    amount: 7800,
  },
  {
    id: cryptoRandomId(),
    type: 'expense',
    category: 'Hrana',
    description: 'Ručak (restoran)',
    date: '2026-02-14',
    amount: 2100,
  },
  {
    id: cryptoRandomId(),
    type: 'income',
    category: 'Povraćaj',
    description: 'Povraćaj novca',
    date: '2026-02-15',
    amount: 3200,
  },
  {
    id: cryptoRandomId(),
    type: 'expense',
    category: 'Pretplate',
    description: 'Streaming pretplata',
    date: '2026-02-16',
    amount: 999,
  },
  {
    id: cryptoRandomId(),
    type: 'expense',
    category: 'Računi',
    description: 'Telefon',
    date: '2026-02-18',
    amount: 1800,
  },
  {
    id: cryptoRandomId(),
    type: 'income',
    category: 'Poklon',
    description: 'Poklon',
    date: '2026-02-20',
    amount: 5000,
  },
];

let transactions = [...initialTransactions];

// -------------------------
// DOM Elements
// -------------------------
const tbody = document.getElementById('tbody');
const qEl = document.getElementById('q');
const typeEl = document.getElementById('type');
const catEl = document.getElementById('cat');
const fromEl = document.getElementById('from');
const toEl = document.getElementById('to');
const countInfo = document.getElementById('countInfo');

const sumIncomeEl = document.getElementById('sumIncome');
const sumExpenseEl = document.getElementById('sumExpense');
const sumNetEl = document.getElementById('sumNet');
const sumIncomeHint = document.getElementById('sumIncomeHint');
const sumExpenseHint = document.getElementById('sumExpenseHint');
const sumNetHint = document.getElementById('sumNetHint');

const btnAdd = document.getElementById('btnAdd');
const btnReset = document.getElementById('btnReset');

// Modal elements
const modalBackdrop = document.getElementById('modalBackdrop');
const btnClose = document.getElementById('btnClose');
const btnCancel = document.getElementById('btnCancel');
const btnSave = document.getElementById('btnSave');
const formError = document.getElementById('formError');

const mType = document.getElementById('mType');
const mCategory = document.getElementById('mCategory');
const mDesc = document.getElementById('mDesc');
const mDate = document.getElementById('mDate');
const mAmount = document.getElementById('mAmount');

// -------------------------
// Init
// -------------------------
init();

function init() {
  mDate.valueAsDate = new Date();

  const baseCats = [
    'Plata',
    'Bonus',
    'Freelance',
    'Povraćaj',
    'Poklon',
    'Kirija',
    'Računi',
    'Hrana',
    'Prevoz',
    'Zabava',
    'Zdravlje',
    'Kupovina',
    'Pretplate',
    'Ostalo',
  ];
  const uniqueFromData = Array.from(
    new Set(transactions.map((t) => t.category)),
  );
  const categories = Array.from(new Set([...baseCats, ...uniqueFromData])).sort(
    (a, b) => a.localeCompare(b, 'sr'),
  );

  fillSelect(catEl, ['all', ...categories], (v) =>
    v === 'all' ? 'Sve kategorije' : v,
  );
  fillSelect(mCategory, categories, (v) => v);

  // Events
  [qEl, typeEl, catEl, fromEl, toEl].forEach((el) => {
    el.addEventListener('input', render);
    el.addEventListener('change', render);
  });

  btnAdd.addEventListener('click', openModal);
  btnReset.addEventListener('click', resetFilters);

  btnClose.addEventListener('click', closeModal);
  btnCancel.addEventListener('click', closeModal);
  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isModalOpen()) closeModal();
  });

  btnSave.addEventListener('click', onSave);

  render();
}

function fillSelect(selectEl, values, labelFn) {
  selectEl.innerHTML = '';
  for (const v of values) {
    const opt = document.createElement('option');
    opt.value = v;
    opt.textContent = labelFn(v);
    selectEl.appendChild(opt);
  }
}

function resetFilters() {
  qEl.value = '';
  typeEl.value = 'all';
  catEl.value = 'all';
  fromEl.value = '';
  toEl.value = '';
  render();
}

// -------------------------
// Render
// -------------------------
function render() {
  const filtered = applyFilters(transactions);

  // newest first
  filtered.sort((a, b) => b.date.localeCompare(a.date));

  // Table
  tbody.innerHTML = '';
  for (const t of filtered) {
    tbody.appendChild(rowEl(t));
  }
  countInfo.textContent = `${filtered.length} stavki prikazano`;

  // Summary (based on filtered list)
  const income = sumBy(filtered, (x) => (x.type === 'income' ? x.amount : 0));
  const expense = sumBy(filtered, (x) => (x.type === 'expense' ? x.amount : 0));
  const net = income - expense;

  sumIncomeEl.textContent = formatRSD(income);
  sumExpenseEl.textContent = formatRSD(expense);
  sumNetEl.textContent = formatRSD(net);

  sumNetEl.classList.toggle('good', net >= 0);
  sumNetEl.classList.toggle('bad', net < 0);

  const ctx = makeFilterContext();
  sumIncomeHint.textContent = ctx || '—';
  sumExpenseHint.textContent = ctx || '—';
  sumNetHint.textContent = ctx
    ? `Za prikazane stavke (${ctx})`
    : 'Priliv − Odliv';
}

function applyFilters(list) {
  const q = qEl.value.trim().toLowerCase();
  const type = typeEl.value;
  const cat = catEl.value;
  const from = fromEl.value ? new Date(fromEl.value) : null;
  const to = toEl.value ? new Date(toEl.value) : null;

  return list.filter((t) => {
    if (type !== 'all' && t.type !== type) return false;
    if (cat !== 'all' && t.category !== cat) return false;

    if (from) {
      const d = new Date(t.date);
      if (d < from) return false;
    }
    if (to) {
      const d = new Date(t.date);
      if (d > to) return false;
    }

    if (q) {
      const hay = `${t.category} ${t.description}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function rowEl(t) {
  const tr = document.createElement('tr');

  const tdType = document.createElement('td');
  tdType.innerHTML = pillHTML(t.type);

  const tdCat = document.createElement('td');
  tdCat.textContent = t.category;

  const tdDesc = document.createElement('td');
  tdDesc.textContent = t.description;

  const tdDate = document.createElement('td');
  tdDate.textContent = formatDateSR(t.date);

  const tdAmt = document.createElement('td');
  tdAmt.style.textAlign = 'right';
  tdAmt.className = `amount ${t.type}`;
  tdAmt.textContent =
    (t.type === 'income' ? '+ ' : '- ') + formatRSD(Math.abs(t.amount));

  tr.append(tdType, tdCat, tdDesc, tdDate, tdAmt);
  return tr;
}

function pillHTML(type) {
  if (type === 'income') {
    return `<span class="pill income"><i class="fa-solid fa-circle-arrow-up"></i> PRILIV</span>`;
  }
  return `<span class="pill expense"><i class="fa-solid fa-circle-arrow-down"></i> ODLIV</span>`;
}

// -------------------------
// Modal logic
// -------------------------
function openModal() {
  clearError();
  mType.value = 'income';
  mCategory.value = mCategory.options[0]?.value || 'Ostalo';
  mDesc.value = '';
  mDate.valueAsDate = new Date();
  mAmount.value = '';
  modalBackdrop.style.display = 'flex';
  setTimeout(() => mDesc.focus(), 0);
}

function closeModal() {
  modalBackdrop.style.display = 'none';
  clearError();
}

function isModalOpen() {
  return modalBackdrop.style.display === 'flex';
}

function onSave() {
  clearError();

  const type = mType.value;
  const category = mCategory.value;
  const description = mDesc.value.trim();
  const date = mDate.value;
  const amount = Number(mAmount.value);

  if (type !== 'income' && type !== 'expense') {
    return showError('Izaberi validan tip transakcije.');
  }
  if (!category) {
    return showError('Izaberi kategoriju.');
  }
  if (description.length < 2) {
    return showError('Opis treba da ima bar 2 karaktera.');
  }
  if (!date) {
    return showError('Izaberi datum.');
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    return showError('Iznos mora biti pozitivan broj.');
  }

  const newTx = {
    id: cryptoRandomId(),
    type,
    category,
    description,
    date,
    amount: Math.round(amount),
  };

  transactions.push(newTx);
  closeModal();
  render();
}

function showError(msg) {
  formError.textContent = msg;
  formError.style.display = 'block';
}
function clearError() {
  formError.textContent = '';
  formError.style.display = 'none';
}

// -------------------------
// Utils
// -------------------------
function sumBy(arr, fn) {
  let s = 0;
  for (const x of arr) s += fn(x);
  return s;
}

function formatRSD(n) {
  const abs = Math.abs(n);
  const formatted = abs.toLocaleString('sr-RS');
  const sign = n < 0 ? '- ' : '';
  return `${sign}${formatted} RSD`;
}

function formatDateSR(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('sr-RS', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}

function makeFilterContext() {
  const parts = [];
  if (typeEl.value !== 'all')
    parts.push(typeEl.value === 'income' ? 'prilivi' : 'troškovi');
  if (catEl.value !== 'all') parts.push(catEl.value);
  if (fromEl.value) parts.push(`od ${formatDateSR(fromEl.value)}`);
  if (toEl.value) parts.push(`do ${formatDateSR(toEl.value)}`);
  const q = qEl.value.trim();
  if (q) parts.push(`pretraga: "${q}"`);
  return parts.join(' • ');
}
