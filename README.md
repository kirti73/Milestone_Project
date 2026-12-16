# Income & Expense Tracker

A responsive, browser-based personal finance tracker built with **HTML5**, **CSS3**, and **Vanilla JavaScript (ES6+)** — with zero frameworks or external libraries.

## Features

### Core Features
- **Add Transactions**: Record income and expenses with description, positive amount, type, category, and date.
- **Instant Summary Cards**: Automatically calculates and displays **Current Balance**, **Total Income**, and **Total Expenses**.
- **Edit & Delete Transactions**: Update any existing entry or remove entries with instant recalculation.
- **Form Validation**: Prevents empty fields and non-positive amounts with clear, per-field error messages.
- **Filtering & Search**: Filter transactions by type (All / Income / Expense), category, or description search.
- **Friendly Empty State**: Displays a helpful message when no transactions exist or match the active filters.
- **Persistent Storage**: Automatically saves all transactions in browser `localStorage`.

### Bonus / Stretch Features
- **Dark / Light Mode Toggle**: Switches themes using CSS custom properties and persists the preference in `localStorage`.
- **Category Breakdown Chart**: Pure CSS + JS horizontal bar chart comparing category totals and percentages for expenses and income.
- **CSV Export**: Downloads all recorded transactions as a `.csv` file using the `Blob` API.
- **Live Currency Conversion**: Fetches live exchange rates from `https://open.er-api.com/v6/latest/INR` using `fetch` and `async/await` to display the current balance in USD, EUR, GBP, or JPY.

## Project Structure

```text
├── index.html   # Semantic HTML5 layout and accessible form controls
├── style.css    # CSS Grid/Flexbox layout, light/dark themes, and 3 responsive breakpoints
├── script.js    # Modular ES6+ state management, validation, DOM updates, and API fetch
├── .gitignore   # Ignored OS/editor files
└── README.md    # Documentation and AI usage note
```

## How to Run Locally

1. Clone or download this repository.
2. Open `index.html` directly in any modern web browser (or serve it with VS Code **Live Server**).

## ES6+ & Web Concepts Demonstrated

- `const` / `let` block-scoped variables
- Arrow functions (`=>`)
- Template literals (`` `${...}` ``)
- Array methods: `.filter()`, `.map()`, `.reduce()`, `.find()`, `.sort()`, `.forEach()`
- Object destructuring & spread operator (`{ ...tx, ...transactionData }`)
- `Set` for deduplicating category lists
- `Intl.NumberFormat` for currency formatting
- `localStorage` persistence & `JSON.parse` / `JSON.stringify`
- `async` / `await` with `fetch` and `try/catch` error handling

## Screenshots
![alt text](image.png)
![alt text](image-1.png)

## AI Assistance Note

- AI assistance was used to structure the semantic HTML layout, CSS responsive grid/theme variables, modular JavaScript CRUD/chart/API functions, and README documentation. All code has been reviewed and understood line-by-line for viva explanation.
