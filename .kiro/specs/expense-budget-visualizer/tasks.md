# Implementation Plan: Expense & Budget Visualizer

## Overview

Builds the full app in seven sequential groups: file scaffold → HTML structure → CSS styling → JS foundation → render pipeline → user actions → smoke-test verification. Each wave depends on the previous one; within a wave, tasks are independent and can be done in any order.

## Tasks

- [x] 1. Set up project file structure
  - [x] 1.1. Create `index.html` at the project root with the HTML5 boilerplate, `<meta charset>`, `<meta viewport>`, page title, a `<link>` to `css/style.css`, a `<script>` tag loading Chart.js 4 from the jsDelivr CDN, and a `<script src="js/app.js">` tag at the bottom of `<body>`
    _Requirements: 1.1, 1.2, 1.3_
  - [x] 1.2. Create `css/style.css` as an empty file inside the `css/` directory
    _Requirements: 1.1_
  - [x] 1.3. Create `js/app.js` as an empty file inside the `js/` directory
    _Requirements: 1.1_

- [x] 2. Build the HTML structure in `index.html`
  - [x] 2.1. Add a `<header class="app-header">` containing the app title `<h1>` and a balance box with `<span id="totalBalance">`
    _Requirements: 5.1, 8.4_
  - [x] 2.2. Add a `<main class="app-main">` with two child sections: `.left-col` and `.right-col`
    _Requirements: 7.2, 8.4_
  - [x] 2.3. Inside `.left-col`, add a form card containing `<form id="expenseForm">` with three `.form-group` elements: `<input id="itemName">` (text), `<input id="itemAmount">` (number), `<select id="itemCategory">` with options Food / Transport / Fun plus a blank placeholder, and paired `<span class="field-error">` elements for each field, plus a submit button
    _Requirements: 3.1, 3.3_
  - [x] 2.4. Inside `.left-col`, add a chart card containing `<canvas id="spendingChart">` and a `<p id="chartEmpty">` placeholder paragraph
    _Requirements: 6.4_
  - [x] 2.5. Inside `.right-col`, add a list card containing a `.list-header` with `<span id="itemCount">`, a `<ul id="transactionList">`, and a `<p id="listEmpty">` empty-state paragraph
    _Requirements: 4.1, 4.6_

- [x] 3. Style the app in `css/style.css`
  - [x] 3.1. Define CSS custom properties (variables) on `:root` for the dark-theme color palette (`--bg`, `--bg-card`, `--bg-input`, `--border`, `--accent`, `--text-primary`, `--text-muted`, `--danger`) and per-category colors (`--food-color`, `--transport-color`, `--fun-color`)
    _Requirements: 6.6, 8.3_
  - [x] 3.2. Apply a CSS reset (`box-sizing: border-box`, zero margin/padding) and set `body` background, font family (system-ui stack), minimum font size 14 px, and line height
    _Requirements: 8.3_
  - [x] 3.3. Style the sticky `.app-header` with flexbox layout, `position: sticky; top: 0`, balance-amount prominent sizing, and accent color
    _Requirements: 5.1, 8.4_
  - [x] 3.4. Style `.app-main` with `display: grid; grid-template-columns: 380px 1fr; gap: 24px; padding: 28px 32px` and add a `@media (max-width: 820px)` breakpoint that collapses to `grid-template-columns: 1fr`
    _Requirements: 7.2_
  - [x] 3.5. Style `.card` with dark background, border, border-radius, padding, and box-shadow; style `.card-title` typography
    _Requirements: 8.3, 8.4_
  - [x] 3.6. Style all form elements: `.form-group` label (uppercase, small), `input` and `select` (dark background, border, focus ring with accent color), `.field-error` (danger color, small font), and the submit `.btn-primary` (accent background, full width, hover/active states)
    _Requirements: 3.1, 3.3, 8.3_
  - [x] 3.7. Style `.transaction-list` as a flex column with `overflow-y: auto; max-height: 520px` and a custom scrollbar; style `.list-empty` and `.item-count` badge
    _Requirements: 4.2, 4.6_
  - [x] 3.8. Style `.transaction-item` with flex layout, border-radius, hover border highlight, and a `slideIn` keyframe animation; add per-category left-border color strips (`.transaction-item.food`, `.transport`, `.fun`) and `.tx-badge` circular icon containers
    _Requirements: 4.3, 4.4_
  - [x] 3.9. Style the chart wrapper (centered flex container, min-height) and `.chart-empty` placeholder (centered, muted color)
    _Requirements: 6.4_

- [x] 4. Implement JS foundation in `js/app.js`
  - [x] 4.1. Declare the `STORAGE_KEY` constant and the `CATEGORY_META` object mapping each category to `{ icon, className, color }`
    _Requirements: 6.6_
  - [x] 4.2. Implement `loadFromStorage()`: reads `STORAGE_KEY` from `localStorage`, parses JSON inside a `try/catch`, and returns the array or `[]` on any error
    _Requirements: 2.2, 2.4_
  - [x] 4.3. Implement `saveToStorage()`: serializes the `transactions` array to JSON and writes it to `localStorage` under `STORAGE_KEY`
    _Requirements: 2.1, 2.3_
  - [x] 4.4. Declare the module-level `transactions` array (initialized by calling `loadFromStorage()`) and the `chart` variable (initialized to `null`)
    _Requirements: 2.2_
  - [x] 4.5. Cache all required DOM references at the top of the script (form, inputs, error spans, `totalBalance`, `transactionList`, `listEmpty`, `itemCount`, `spendingChart`, `chartEmpty`)
    _Requirements: 8.2_

- [x] 5. Implement the render pipeline
  - [x] 5.1. Implement `formatRupiah(amount)`: returns `'Rp ' + amount.toLocaleString('id-ID')`
    _Requirements: 5.4_
  - [x] 5.2. Implement `escapeHtml(str)`: replaces `&`, `<`, `>`, `"`, `'` with their HTML entities
    _Requirements: 4.3_
  - [x] 5.3. Implement `renderBalance()`: sums all `transaction.amount` values and sets `totalBalanceEl.textContent` to the formatted Rupiah string
    _Requirements: 5.1, 5.2, 5.3, 5.4_
  - [x] 5.4. Implement `renderList()`: clears `transactionList.innerHTML`, updates `itemCount` text, toggles `listEmpty` visibility, then iterates the `transactions` array to build one `<li>` per transaction using `CATEGORY_META` for the badge emoji, category class, and left-border color; attaches a click handler on the delete button that calls `deleteTransaction(id)`
    _Requirements: 4.1, 4.3, 4.4, 4.5, 4.6_
  - [x] 5.5. Implement `renderChart()`: computes per-category totals, filters to categories with total > 0, toggles canvas/placeholder visibility; if no data destroys any existing chart instance; if the chart already exists mutates `chart.data` and calls `chart.update()`; otherwise creates a new `Chart` pie instance with legend at bottom (white labels), a tooltip callback that appends Rupiah amount and percentage, and `CATEGORY_META` colors as `backgroundColor`
    _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6_
  - [x] 5.6. Implement `render()`: calls `renderBalance()`, `renderList()`, and `renderChart()` in sequence; call `render()` once at module load to hydrate the UI from stored data
    _Requirements: 2.2, 5.2, 5.3, 6.2, 6.3_

- [x] 6. Implement user actions
  - [x] 6.1. Implement `validateForm()`: checks that `itemName.value.trim()` is non-empty, that `itemAmount.value` is a number > 0, and that `itemCategory.value` is non-empty; writes an error string to each paired `<span class="field-error">` for failing fields and clears it for passing fields; returns `true` only if all three pass
    _Requirements: 3.3, 3.5_
  - [x] 6.2. Attach a `submit` listener on `expenseForm`: call `e.preventDefault()`, run `validateForm()`, and if valid construct a transaction object `{ id: Date.now(), name, amount, category }`, `unshift` it onto `transactions`, call `saveToStorage()`, call `render()`, then reset all form fields and return focus to `itemName`
    _Requirements: 3.2, 3.4, 2.1_
  - [x] 6.3. Implement `deleteTransaction(id)`: filters `transactions` to exclude the item with the matching `id`, calls `saveToStorage()`, then calls `render()`
    _Requirements: 4.5, 2.3_

- [x] 7. Verify correctness against the smoke-test checklist
  - [x] 7.1. Open `index.html` directly in Chrome (no server); confirm the page loads, the header shows `Rp 0`, the form renders all three fields, the list shows the empty-state message, and the chart shows the placeholder text
    _Requirements: 1.2, 4.6, 6.4_
  - [x] 7.2. Submit the form with all fields blank; confirm three inline error messages appear and no transaction is added
    _Requirements: 3.3_
  - [x] 7.3. Submit with Amount = 0; confirm the amount error appears and no transaction is added
    _Requirements: 3.5_
  - [x] 7.4. Add three valid transactions across different categories; confirm each appears at the top of the list with correct name, amount (Rupiah format), and category icon; confirm the total balance updates after each addition; confirm the pie chart appears and updates its slices
    _Requirements: 3.2, 4.3, 4.4, 5.2, 6.1, 6.2_
  - [x] 7.5. Hover over a pie slice; confirm the tooltip shows the category name, Rupiah amount, and percentage
    _Requirements: 6.5_
  - [x] 7.6. Delete one transaction; confirm it disappears from the list, the total balance decreases correctly, and the chart slice shrinks or disappears
    _Requirements: 4.5, 5.3, 6.3_
  - [x] 7.7. Reload the page; confirm all remaining transactions are restored from Local Storage and the balance and chart match the pre-reload state
    _Requirements: 2.1, 2.2_
  - [x] 7.8. Delete all transactions; confirm the empty-state message reappears in the list and the chart is hidden with its placeholder text visible
    _Requirements: 4.6, 6.4_
  - [x] 7.9. Resize the browser window below 820 px; confirm the layout collapses to a single column with all sections still visible and usable
    _Requirements: 7.2_
  - [x] 7.10. Open `index.html` in Firefox, Edge, and Safari; confirm the app renders and behaves identically to Chrome
    _Requirements: 7.1_

## Notes

- Task 7.10 requires access to Firefox, Edge, and Safari. Skip on platforms where a browser is unavailable.
- All tasks in a wave are independent; complete them in any order before advancing to the next wave.
- No build tool or test runner is needed at any step — open `index.html` directly in a browser for all verification tasks.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "1.3"] },
    { "id": 1, "tasks": ["2.1", "2.2", "2.3", "2.4", "2.5"] },
    { "id": 2, "tasks": ["3.1", "3.2", "4.1", "4.2", "4.3", "4.4", "4.5"] },
    { "id": 3, "tasks": ["3.3", "3.4", "3.5", "3.6", "3.7", "3.8", "3.9", "5.1", "5.2"] },
    { "id": 4, "tasks": ["5.3", "5.4", "5.5"] },
    { "id": 5, "tasks": ["5.6", "6.1"] },
    { "id": 6, "tasks": ["6.2", "6.3"] },
    { "id": 7, "tasks": ["7.1", "7.2", "7.3", "7.4", "7.5", "7.6", "7.7", "7.8", "7.9", "7.10"] }
  ]
}
```
