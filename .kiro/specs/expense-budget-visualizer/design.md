# Design Document — Expense & Budget Visualizer

## Overview

The Expense & Budget Visualizer is a zero-dependency, single-page web application delivered as three static files: `index.html`, `css/style.css`, and `js/app.js`. Chart.js is the only external dependency and is loaded from a CDN. No build step, server, or login is required.

The design follows a simple **data → render** loop: every user action mutates an in-memory array, persists it to Local Storage, then calls a single `render()` function that repaints all three reactive areas (Total Balance, Transaction List, Pie Chart) from scratch. This approach is easy to follow and fast enough for the expected data volume (hundreds of transactions at most).

### Key Decisions

| Decision | Choice | Rationale |
|---|---|---|
| State model | In-memory array + Local Storage | Simple, no framework needed |
| Render strategy | Full re-render on every mutation | Avoids stale-state bugs; DOM diff overhead is negligible at this scale |
| Chart library | Chart.js 4 via CDN | Widely supported, good pie-chart API, no install needed |
| Currency format | `Intl.NumberFormat` / `toLocaleString('id-ID')` | Correct Rupiah grouping (`.` thousands separator) with no extra library |
| Layout | CSS Grid two-column, collapses to one column below 820 px | Satisfies requirement 7.2 without a CSS framework |
| Color palette | Dark theme (`#0f1117` background) | High contrast, modern aesthetic, good readability |

---

## Architecture

```mermaid
flowchart TD
    A[User Action\nadd / delete] --> B[Mutate transactions array]
    B --> C[saveToStorage\nlocalStorage.setItem]
    B --> D[render]
    D --> E[renderBalance\nupdate #totalBalance]
    D --> F[renderList\nrebuild <ul>]
    D --> G[renderChart\nChart.js update / init]
    H[Page Load] --> I[loadFromStorage\nlocalStorage.getItem]
    I --> B
```

The entire application state is a single JavaScript array called `transactions`. Nothing else is stateful. All DOM elements are derived from that array every time `render()` runs.

---

## File Structure

```
project-root/
├── index.html          ← markup, loads CSS + Chart.js CDN + app.js
├── css/
│   └── style.css       ← all styles (one file, per folder rule)
└── js/
    └── app.js          ← all logic (one file, per folder rule)
```

**Validates: Requirements 1.1, 1.2**

---

## Components and Interfaces

### 1. Header — Total Balance

A sticky `<header>` at the top of the page containing the app title and a live Total Balance readout.

- Element: `<span id="totalBalance">`
- Updated by `renderBalance()` on every `render()` call.
- Formatted with `toLocaleString('id-ID')` prefixed with `Rp `.

**Validates: Requirements 5.1, 5.2, 5.3, 5.4**

---

### 2. Input Form

An HTML `<form id="expenseForm">` with three fields and a submit button.

| Field | Element | Validation rule |
|---|---|---|
| Item Name | `<input type="text" id="itemName">` | Non-empty string |
| Amount | `<input type="number" id="itemAmount">` | Numeric, > 0 |
| Category | `<select id="itemCategory">` | One of Food / Transport / Fun (non-empty value) |

Validation runs on the `submit` event (not `blur`) to avoid interrupting the user mid-entry. Each field has a paired `<span class="field-error">` element that receives or clears an error message string. If validation passes, a new transaction object is prepended to the array, `saveToStorage()` is called, `render()` is called, and the form is reset.

**Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.5**

---

### 3. Transaction List

A `<ul id="transactionList">` rendered inside a fixed-height scrollable container.

Each `<li>` transaction item contains:
- A colored circular badge with a category emoji (🍔 / 🚗 / 🎉)
- A colored left border (category color strip)
- Item name, category label, formatted amount
- A `✕` delete button that calls `deleteTransaction(id)`

The list is rebuilt completely by `renderList()` on each `render()` call. Items are ordered newest-to-oldest because new transactions are `unshift`-ed to the front of the array.

An empty-state `<p id="listEmpty">` paragraph is shown (and the `<ul>` hidden) when the array is empty.

A transaction count badge `<span id="itemCount">` shows the current number of items.

**Validates: Requirements 4.1, 4.2, 4.3, 4.4, 4.5, 4.6**

---

### 4. Pie Chart

A `<canvas id="spendingChart">` managed by a single Chart.js `pie` instance stored in the module-level variable `chart`.

Category totals are computed by reducing the transactions array. Only categories with a total > 0 produce a slice.

**Chart lifecycle:**
- **No data** → destroy and null the chart instance, hide the canvas, show `<p id="chartEmpty">`.
- **First data** → instantiate a new `Chart(canvas, config)`.
- **Subsequent updates** → mutate `chart.data` and call `chart.update()` (avoids recreating the DOM canvas and prevents animation flicker).

Tooltip callback formats the value as Rupiah and appends the percentage.

Category colors are defined once in the `CATEGORY_META` constant and reused for both the chart and the list badges, guaranteeing consistency.

**Validates: Requirements 6.1, 6.2, 6.3, 6.4, 6.5, 6.6**

---

## Data Models

### Transaction object

```js
{
  id:       Number,   // Date.now() at creation — unique enough for client-side use
  name:     String,   // Item name, HTML-escaped before rendering
  amount:   Number,   // Positive float, stored as-is
  category: String,   // "Food" | "Transport" | "Fun"
}
```

### Local Storage schema

```
Key:   "expense_visualizer_transactions"
Value: JSON.stringify(Transaction[])
```

A `try/catch` around `JSON.parse` handles malformed or missing data by returning `[]`.

**Validates: Requirements 2.1, 2.2, 2.3, 2.4**

---

## Category Metadata

A single `CATEGORY_META` constant maps each category to its display properties so colors and icons are defined once and referenced everywhere:

```js
const CATEGORY_META = {
  Food:      { icon: '🍔', className: 'food',      color: '#f97316' },
  Transport: { icon: '🚗', className: 'transport',  color: '#3b82f6' },
  Fun:       { icon: '🎉', className: 'fun',        color: '#a855f7' },
};
```

**Validates: Requirement 6.6**

---

## Layout and Responsive Design

```
Desktop (≥ 820 px)
┌─────────────────────────────────────────────────┐
│  💰 Expense & Budget Visualizer   Total: Rp …   │  ← sticky header
├──────────────────┬──────────────────────────────┤
│  Add Expense     │  Transactions                │
│  [form]          │  [scrollable list]           │
│                  │                              │
│  Spending by     │                              │
│  Category        │                              │
│  [pie chart]     │                              │
└──────────────────┴──────────────────────────────┘

Mobile (< 820 px) — single column, top-to-bottom
┌─────────────────┐
│  header         │
│  Add Expense    │
│  Pie Chart      │
│  Transactions   │
└─────────────────┘
```

Implemented with `display: grid; grid-template-columns: 380px 1fr` on `.app-main`, collapsing to `1fr` via a single `@media (max-width: 820px)` rule.

**Validates: Requirements 7.2, 8.4**

---

## Security Considerations

User-supplied text (item names) is HTML-escaped with `escapeHtml()` before being injected into `innerHTML` to prevent XSS:

```js
function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
```

---

## Error Handling

| Scenario | Handling |
|---|---|
| Local Storage empty | `loadFromStorage` returns `[]` |
| Local Storage contains invalid JSON | `try/catch` around `JSON.parse` returns `[]` |
| Amount field non-numeric or ≤ 0 | Inline validation error, transaction not created |
| Name field empty | Inline validation error, transaction not created |
| Category not selected | Inline validation error, transaction not created |
| Chart.js CDN unavailable | The chart section stays blank; all other features work because Chart.js is only referenced inside `renderChart()` |

**Validates: Requirements 2.4, 3.3, 3.5**

---

## Performance

- The DOM is updated synchronously in the same event-loop tick as the user action, so the perceived response is well under 100 ms for any realistic number of transactions.
- Chart.js `chart.update()` runs an internal animation (150 ms default) which is visually smooth and does not block the UI.
- Local Storage reads/writes are synchronous but negligible (< 1 ms) for arrays of a few hundred items.
- The only network request is the Chart.js CDN script, which is loaded once and cached by the browser. Total page weight is under 60 KB (Chart.js minified ≈ 55 KB, all other assets < 5 KB combined).

**Validates: Requirements 8.1, 8.2**

---

## Testing Strategy

Because this app has no build toolchain and the requirements exclude a test setup, automated unit testing is out of scope. The appropriate strategy is **manual smoke testing** against a checklist derived from the acceptance criteria:

| Test | Steps | Expected result |
|---|---|---|
| Add valid transaction | Fill all fields, click Add | Item appears at top of list; balance and chart update |
| Validation — empty name | Submit with name blank | Error shown under Name field; no item added |
| Validation — zero amount | Submit amount = 0 | Error shown under Amount field; no item added |
| Validation — no category | Submit without selecting category | Error shown under Category field; no item added |
| Delete transaction | Click ✕ on any item | Item removed; balance and chart update |
| Persistence | Add items, reload page | All items still present |
| Empty state | Delete all items | Empty-state message shown; chart hidden |
| Responsiveness | Resize window below 820 px | Layout collapses to single column |
| Cross-browser | Open in Chrome, Firefox, Edge, Safari | App renders and functions correctly in all four |

**Validates: Requirements 1.2, 2.1–2.4, 3.2–3.5, 4.1–4.6, 5.1–5.4, 6.1–6.4, 7.1–7.2**
