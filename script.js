
const STORAGE_KEY = "milestone_expense_tracker_data";
const THEME_KEY = "milestone_expense_tracker_theme";
const EXCHANGE_API_URL = "https://open.er-api.com/v6/latest/INR";

const CATEGORIES = {
  income: ["Salary", "Allowance", "Investment", "Gift", "Other"],
  expense: [
    "Food",
    "Rent",
    "Transport",
    "Utilities",
    "Education",
    "Entertainment",
    "Health",
    "Shopping",
    "Other",
  ],
};

const CURRENCY_SYMBOLS = {
  USD: "$",
  EUR: "€",
  GBP: "£",
  JPY: "¥",
};

let transactions = loadTransactions();
let editingId = null;
let activeChartType = "expense";
let exchangeRates = null;

const transactionForm = document.getElementById("transaction-form");
const formHeading = document.getElementById("form-heading");
const submitBtn = document.getElementById("submit-btn");
const cancelEditBtn = document.getElementById("cancel-edit-btn");

const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeSelect = document.getElementById("type");
const categorySelect = document.getElementById("category");
const dateInput = document.getElementById("date");

const descriptionError = document.getElementById("description-error");
const amountError = document.getElementById("amount-error");
const typeError = document.getElementById("type-error");
const categoryError = document.getElementById("category-error");
const dateError = document.getElementById("date-error");

const totalBalanceEl = document.getElementById("total-balance");
const totalIncomeEl = document.getElementById("total-income");
const totalExpensesEl = document.getElementById("total-expenses");
const targetCurrencySelect = document.getElementById("target-currency");
const convertedBalanceEl = document.getElementById("converted-balance");

const filterTypeSelect = document.getElementById("filter-type");
const filterCategorySelect = document.getElementById("filter-category");
const searchInput = document.getElementById("search-input");
const transactionCountEl = document.getElementById("transaction-count");
const emptyStateEl = document.getElementById("empty-state");
const emptyStateTextEl = document.getElementById("empty-state-text");
const transactionListEl = document.getElementById("transaction-list");

const categoryChartEl = document.getElementById("category-chart");
const chartToggleBtns = document.querySelectorAll(".chip-btn");
const themeToggleBtn = document.getElementById("theme-toggle-btn");
const exportCsvBtn = document.getElementById("export-csv-btn");

function loadTransactions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    console.error("Failed to parse saved transactions:", error);
    return [];
  }
}

function saveTransactions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);

const formatDate = (dateStr) => {
  const parsed = new Date(`${dateStr}T00:00:00`);
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getTodayISO = () => new Date().toISOString().split("T")[0];

const generateId = () =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

function populateFormCategories(type, selectedCategory = "") {
  categorySelect.innerHTML = '<option value="">-- Select Category --</option>';

  const options = CATEGORIES[type] || [];
  options.forEach((cat) => {
    const option = document.createElement("option");
    option.value = cat;
    option.textContent = cat;
    if (cat === selectedCategory) {
      option.selected = true;
    }
    categorySelect.appendChild(option);
  });
}

function populateFilterCategories() {
  const allCategories = [...new Set([...CATEGORIES.income, ...CATEGORIES.expense])];

  allCategories.forEach((cat) => {
    const option = document.createElement("option");
    option.value = cat;
    option.textContent = cat;
    filterCategorySelect.appendChild(option);
  });
}

function setFieldError(inputEl, errorEl, message) {
  errorEl.textContent = message;
  inputEl.classList.toggle("input-error", Boolean(message));
}

function clearAllErrors() {
  setFieldError(descriptionInput, descriptionError, "");
  setFieldError(amountInput, amountError, "");
  setFieldError(typeSelect, typeError, "");
  setFieldError(categorySelect, categoryError, "");
  setFieldError(dateInput, dateError, "");
}

function validateForm() {
  clearAllErrors();
  let isValid = true;

  const description = descriptionInput.value.trim();
  const amountValue = amountInput.value.trim();
  const parsedAmount = Number(amountValue);
  const type = typeSelect.value;
  const category = categorySelect.value;
  const date = dateInput.value;

  if (!description) {
    setFieldError(descriptionInput, descriptionError, "Please enter a description.");
    isValid = false;
  }

  if (!amountValue || Number.isNaN(parsedAmount) || parsedAmount <= 0) {
    setFieldError(amountInput, amountError, "Enter a positive amount greater than 0.");
    isValid = false;
  }

  if (!type) {
    setFieldError(typeSelect, typeError, "Please choose Income or Expense.");
    isValid = false;
  }

  if (!category) {
    setFieldError(categorySelect, categoryError, "Please select a category.");
    isValid = false;
  }

  if (!date) {
    setFieldError(dateInput, dateError, "Please choose a valid date.");
    isValid = false;
  }

  return isValid;
}

function handleFormSubmit(event) {
  event.preventDefault();

  if (!validateForm()) return;

  const transactionData = {
    description: descriptionInput.value.trim(),
    amount: Number(Number(amountInput.value).toFixed(2)),
    type: typeSelect.value,
    category: categorySelect.value,
    date: dateInput.value,
  };

  if (editingId) {
    transactions = transactions.map((tx) =>
      tx.id === editingId ? { ...tx, ...transactionData } : tx
    );
    resetFormState();
  } else {
    const newTransaction = {
      id: generateId(),
      ...transactionData,
    };
    transactions = [newTransaction, ...transactions];
    transactionForm.reset();
    dateInput.value = getTodayISO();
    populateFormCategories("");
  }

  saveTransactions();
  renderApp();
}

function startEditTransaction(id) {
  const target = transactions.find((tx) => tx.id === id);
  if (!target) return;

  const { description, amount, type, category, date } = target;

  editingId = id;
  descriptionInput.value = description;
  amountInput.value = amount;
  typeSelect.value = type;
  populateFormCategories(type, category);
  dateInput.value = date;

  clearAllErrors();
  formHeading.textContent = "Edit Transaction";
  submitBtn.textContent = "Update Transaction";
  cancelEditBtn.classList.remove("hidden");
  descriptionInput.focus();
}

function resetFormState() {
  editingId = null;
  transactionForm.reset();
  dateInput.value = getTodayISO();
  populateFormCategories("");
  clearAllErrors();

  formHeading.textContent = "Add Transaction";
  submitBtn.textContent = "Add Transaction";
  cancelEditBtn.classList.add("hidden");
}

function deleteTransaction(id) {
  transactions = transactions.filter((tx) => tx.id !== id);

  if (editingId === id) {
    resetFormState();
  }

  saveTransactions();
  renderApp();
}

function calculateTotals() {
  const totalIncome = transactions
    .filter((tx) => tx.type === "income")
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalExpenses = transactions
    .filter((tx) => tx.type === "expense")
    .reduce((sum, tx) => sum + tx.amount, 0);

  const balance = totalIncome - totalExpenses;
  return { totalIncome, totalExpenses, balance };
}

function renderSummary() {
  const { totalIncome, totalExpenses, balance } = calculateTotals();

  totalIncomeEl.textContent = formatCurrency(totalIncome);
  totalExpensesEl.textContent = formatCurrency(totalExpenses);
  totalBalanceEl.textContent = formatCurrency(balance);

  totalBalanceEl.classList.toggle("expense-text", balance < 0);
  totalBalanceEl.classList.toggle("income-text", balance > 0);

  updateConvertedBalance(balance);
}

function getFilteredTransactions() {
  const typeFilter = filterTypeSelect.value;
  const categoryFilter = filterCategorySelect.value;
  const searchQuery = searchInput.value.trim().toLowerCase();

  return transactions
    .filter((tx) => {
      const matchesType = typeFilter === "all" || tx.type === typeFilter;
      const matchesCategory = categoryFilter === "all" || tx.category === categoryFilter;
      const matchesSearch = tx.description.toLowerCase().includes(searchQuery);
      return matchesType && matchesCategory && matchesSearch;
    })
    .sort((a, b) => new Date(b.date) - new Date(a.date));
}

function createTransactionElement(tx) {
  const { id, description, amount, type, category, date } = tx;
  const isIncome = type === "income";

  const li = document.createElement("li");
  li.className = `transaction-item ${isIncome ? "income-item" : "expense-item"}`;

  const infoDiv = document.createElement("div");
  infoDiv.className = "tx-info";

  const titleEl = document.createElement("span");
  titleEl.className = "tx-title";
  titleEl.textContent = description;

  const metaEl = document.createElement("div");
  metaEl.className = "tx-meta";

  const catBadge = document.createElement("span");
  catBadge.className = "tx-category";
  catBadge.textContent = category;

  const dateEl = document.createElement("span");
  dateEl.textContent = formatDate(date);

  metaEl.append(catBadge, dateEl);
  infoDiv.append(titleEl, metaEl);

  const rightDiv = document.createElement("div");
  rightDiv.className = "tx-right";

  const amountEl = document.createElement("span");
  amountEl.className = `tx-amount ${isIncome ? "income-text" : "expense-text"}`;
  amountEl.textContent = `${isIncome ? "+" : "-"}${formatCurrency(amount)}`;

  const actionsDiv = document.createElement("div");
  actionsDiv.className = "tx-actions";

  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.className = "icon-btn edit-btn";
  editBtn.textContent = "Edit";
  editBtn.setAttribute("aria-label", `Edit ${description}`);
  editBtn.addEventListener("click", () => startEditTransaction(id));

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "icon-btn delete-btn";
  deleteBtn.textContent = "Delete";
  deleteBtn.setAttribute("aria-label", `Delete ${description}`);
  deleteBtn.addEventListener("click", () => deleteTransaction(id));

  actionsDiv.append(editBtn, deleteBtn);
  rightDiv.append(amountEl, actionsDiv);
  li.append(infoDiv, rightDiv);

  return li;
}

function renderTransactions() {
  const filtered = getFilteredTransactions();
  transactionListEl.innerHTML = "";

  transactionCountEl.textContent = `${filtered.length} ${filtered.length === 1 ? "item" : "items"
    }`;

  if (filtered.length === 0) {
    emptyStateEl.classList.remove("hidden");
    emptyStateTextEl.textContent =
      transactions.length === 0
        ? "Add your first income or expense  to start tracking your balance."
        : "No transactions match your current filter or search.";
    return;
  }

  emptyStateEl.classList.add("hidden");
  filtered.forEach((tx) => {
    transactionListEl.appendChild(createTransactionElement(tx));
  });
}

function renderCategoryChart() {
  categoryChartEl.innerHTML = "";

  const relevant = transactions.filter((tx) => tx.type === activeChartType);
  if (relevant.length === 0) {
    const emptyMsg = document.createElement("p");
    emptyMsg.className = "chart-empty";
    emptyMsg.textContent = `No ${activeChartType} transactions recorded yet.`;
    categoryChartEl.appendChild(emptyMsg);
    return;
  }

  const totalsByCategory = relevant.reduce((acc, tx) => {
    acc[tx.category] = (acc[tx.category] || 0) + tx.amount;
    return acc;
  }, {});

  const grandTotal = relevant.reduce((sum, tx) => sum + tx.amount, 0);

  const sortedEntries = Object.entries(totalsByCategory).sort((a, b) => b[1] - a[1]);

  sortedEntries.forEach(([category, amount]) => {
    const percentage = Math.round((amount / grandTotal) * 100);

    const row = document.createElement("div");
    row.className = "chart-row";

    const labelRow = document.createElement("div");
    labelRow.className = "chart-label-row";

    const nameSpan = document.createElement("span");
    nameSpan.textContent = `${category} (${percentage}%)`;

    const valueSpan = document.createElement("span");
    valueSpan.textContent = formatCurrency(amount);

    labelRow.append(nameSpan, valueSpan);

    const track = document.createElement("div");
    track.className = "chart-track";

    const fill = document.createElement("div");
    fill.className = `chart-fill ${activeChartType}`;
    fill.style.width = `${percentage}%`;

    track.appendChild(fill);
    row.append(labelRow, track);
    categoryChartEl.appendChild(row);
  });
}

function renderApp() {
  renderSummary();
  renderTransactions();
  renderCategoryChart();
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  const isDark = theme === "dark";
  themeToggleBtn.textContent = isDark ? "Light Mode" : "Dark Mode";
  themeToggleBtn.setAttribute("aria-pressed", String(isDark));
  themeToggleBtn.setAttribute(
    "aria-label",
    isDark ? "Switch to light mode" : "Switch to dark mode"
  );
}

function initTheme() {
  const savedTheme = localStorage.getItem(THEME_KEY) || "light";
  applyTheme(savedTheme);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme");
  const next = current === "dark" ? "light" : "dark";
  localStorage.setItem(THEME_KEY, next);
  applyTheme(next);
}

function escapeCsvValue(value) {
  const str = String(value).replace(/"/g, '""');
  return `"${str}"`;
}

function exportToCSV() {
  if (transactions.length === 0) {
    alert("There are no transactions to export yet.");
    return;
  }

  const headers = ["Date", "Description", "Type", "Category", "Amount (INR)"];
  const rows = transactions.map(({ date, description, type, category, amount }) =>
    [date, description, type, category, amount.toFixed(2)]
      .map(escapeCsvValue)
      .join(",")
  );

  const csvContent = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = `transactions-${getTodayISO()}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

async function fetchExchangeRates() {
  try {
    const response = await fetch(EXCHANGE_API_URL);
    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    const data = await response.json();
    exchangeRates = data.rates;
    const { balance } = calculateTotals();
    updateConvertedBalance(balance);
  } catch (error) {
    console.warn("Could not fetch exchange rates:", error);
    convertedBalanceEl.textContent = "Exchange rate unavailable";
  }
}

function updateConvertedBalance(balanceInINR) {
  if (!exchangeRates) return;

  const targetCode = targetCurrencySelect.value;
  const rate = exchangeRates[targetCode];
  if (!rate) {
    convertedBalanceEl.textContent = "Rate unavailable";
    return;
  }

  const converted = balanceInINR * rate;
  const symbol = CURRENCY_SYMBOLS[targetCode] || "";
  const formatted = Math.abs(converted).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const sign = converted < 0 ? "-" : "";

  convertedBalanceEl.textContent = `≈ ${sign}${symbol}${formatted} ${targetCode}`;
}

typeSelect.addEventListener("change", (event) => {
  populateFormCategories(event.target.value);
});

transactionForm.addEventListener("submit", handleFormSubmit);
cancelEditBtn.addEventListener("click", resetFormState);

filterTypeSelect.addEventListener("change", renderTransactions);
filterCategorySelect.addEventListener("change", renderTransactions);
searchInput.addEventListener("input", renderTransactions);

chartToggleBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    chartToggleBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeChartType = btn.dataset.chartType;
    renderCategoryChart();
  });
});

targetCurrencySelect.addEventListener("change", () => {
  const { balance } = calculateTotals();
  updateConvertedBalance(balance);
});

themeToggleBtn.addEventListener("click", toggleTheme);
exportCsvBtn.addEventListener("click", exportToCSV);

function init() {
  dateInput.value = getTodayISO();
  populateFilterCategories();
  initTheme();
  renderApp();
  fetchExchangeRates();
}

init();
