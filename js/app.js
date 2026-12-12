const STORAGE_KEY = 'expense_visualizer_transactions';

function loadFromStorage() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (e) {
    return [];
  }
}

function saveToStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

const CATEGORY_META = {
  Food:      { icon: '🍔', className: 'food',      color: '#f97316' },
  Transport: { icon: '🚗', className: 'transport', color: '#3b82f6' },
  Fun:       { icon: '🎉', className: 'fun',        color: '#a855f7' },
};

let transactions = loadFromStorage();
let chart = null;

// Cached DOM references — avoids repeated getElementById calls on every render
const expenseForm       = document.getElementById('expenseForm');
const itemNameEl        = document.getElementById('itemName');
const itemAmountEl      = document.getElementById('itemAmount');
const itemCategoryEl    = document.getElementById('itemCategory');
const nameErrorEl       = document.getElementById('itemNameError');
const amountErrorEl     = document.getElementById('itemAmountError');
const categoryErrorEl   = document.getElementById('itemCategoryError');
const totalBalanceEl    = document.getElementById('totalBalance');
const transactionListEl = document.getElementById('transactionList');
const listEmptyEl       = document.getElementById('listEmpty');
const itemCountEl       = document.getElementById('itemCount');
const spendingChartEl   = document.getElementById('spendingChart');
const chartEmptyEl      = document.getElementById('chartEmpty');

// --- Form validation ---

function validateForm() {
  let valid = true;

  // Check item name
  if (itemNameEl.value.trim() === '') {
    nameErrorEl.textContent = 'Item name is required.';
    valid = false;
  } else {
    nameErrorEl.textContent = '';
  }

  // Check amount
  const amountVal = parseFloat(itemAmountEl.value);
  if (!itemAmountEl.value || isNaN(amountVal) || amountVal <= 0) {
    amountErrorEl.textContent = 'Please enter an amount greater than 0.';
    valid = false;
  } else {
    amountErrorEl.textContent = '';
  }

  // Check category
  if (itemCategoryEl.value === '') {
    categoryErrorEl.textContent = 'Please select a category.';
    valid = false;
  } else {
    categoryErrorEl.textContent = '';
  }

  return valid;
}

// --- Render helpers ---

function formatRupiah(amount) {
  return 'Rp ' + amount.toLocaleString('id-ID');
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function renderBalance() {
  const total = transactions.reduce((sum, t) => sum + t.amount, 0);
  totalBalanceEl.textContent = formatRupiah(total);
}

function renderList() {
  // Clear existing list items
  transactionListEl.innerHTML = '';

  const count = transactions.length;

  // Update item count badge
  itemCountEl.textContent = count === 0 ? '' : `${count} item${count === 1 ? '' : 's'}`;

  // Toggle empty-state visibility
  listEmptyEl.style.display   = count === 0 ? 'block' : 'none';
  transactionListEl.style.display = count === 0 ? 'none'  : 'block';

  // Build one <li> per transaction (index 0 is newest — already unshifted)
  transactions.forEach(function (tx) {
    const meta = CATEGORY_META[tx.category] || { icon: '?', className: '', color: '#888' };

    const li = document.createElement('li');
    li.className = `transaction-item ${meta.className}`;

    li.innerHTML =
      `<span class="tx-badge ${meta.className}">${meta.icon}</span>` +
      `<div class="tx-info">` +
        `<span class="tx-name">${escapeHtml(tx.name)}</span>` +
        `<span class="tx-category">${escapeHtml(tx.category)}</span>` +
      `</div>` +
      `<span class="tx-amount">${formatRupiah(tx.amount)}</span>` +
      `<button class="btn-delete" aria-label="Delete transaction" data-id="${tx.id}">✕</button>`;

    li.querySelector('.btn-delete').addEventListener('click', function () {
      deleteTransaction(tx.id);
    });

    transactionListEl.appendChild(li);
  });
}

function renderChart() {
  // 1. Compute per-category totals
  const totals = {};
  transactions.forEach(function (tx) {
    totals[tx.category] = (totals[tx.category] || 0) + tx.amount;
  });

  // 2. Filter to categories with a positive total
  const activeCategories = Object.keys(CATEGORY_META).filter(function (cat) {
    return (totals[cat] || 0) > 0;
  });

  const hasData = activeCategories.length > 0;

  // 3. Toggle canvas / placeholder visibility
  spendingChartEl.style.display = hasData ? 'block' : 'none';
  chartEmptyEl.style.display    = hasData ? 'none'  : 'block';

  // 4. No data — destroy any existing chart instance and bail
  if (!hasData) {
    if (chart !== null) {
      chart.destroy();
      chart = null;
    }
    return;
  }

  const labels          = activeCategories;
  const data            = activeCategories.map(function (cat) { return totals[cat]; });
  const backgroundColors = activeCategories.map(function (cat) { return CATEGORY_META[cat].color; });

  // 5. Chart already exists — mutate its data and update
  if (chart !== null) {
    chart.data.labels                        = labels;
    chart.data.datasets[0].data             = data;
    chart.data.datasets[0].backgroundColor  = backgroundColors;
    chart.update();
    return;
  }

  // 6. First render — create a new Chart.js pie instance
  chart = new Chart(spendingChartEl, {
    type: 'pie',
    data: {
      labels: labels,
      datasets: [{
        data: data,
        backgroundColor: backgroundColors,
        borderWidth: 2,
        borderColor: '#0f1117',
      }],
    },
    options: {
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            color: '#ffffff',
            padding: 16,
            font: { size: 13 },
          },
        },
        tooltip: {
          callbacks: {
            label: function (context) {
              const label      = context.label || '';
              const value      = context.parsed;
              const total      = context.dataset.data.reduce(function (s, v) { return s + v; }, 0);
              const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : '0.0';
              return ' ' + label + ': ' + formatRupiah(value) + '  (' + percentage + '%)';
            },
          },
        },
      },
    },
  });
}

// --- Actions ---

function deleteTransaction(id) {
  transactions = transactions.filter(function (tx) { return tx.id !== id; });
  saveToStorage();
  render();
}

// --- Top-level render ---

function render() {
  renderBalance();
  renderList();
  renderChart();
}

// --- Form submission ---

expenseForm.addEventListener('submit', function (e) {
  e.preventDefault();

  if (!validateForm()) return;

  const transaction = {
    id:       Date.now(),
    name:     itemNameEl.value.trim(),
    amount:   parseFloat(itemAmountEl.value),
    category: itemCategoryEl.value,
  };

  transactions.unshift(transaction);
  saveToStorage();
  render();

  expenseForm.reset();
  itemNameEl.focus();
});

// Hydrate the UI from Local Storage on page load
render();
