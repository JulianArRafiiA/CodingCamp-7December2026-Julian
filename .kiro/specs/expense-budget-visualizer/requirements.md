# Requirements Document

## Introduction

The Expense & Budget Visualizer is a client-side, single-page web application that lets users record personal expenses, view them in a scrollable transaction list, and understand their spending distribution through a live pie chart. The app requires no backend, no login, and no build step — it runs directly in any modern browser from a single `index.html` file. All data persists across sessions via the browser's Local Storage API.

## Glossary

| Term | Definition |
|---|---|
| **App** | The Expense & Budget Visualizer single-page web application |
| **Transaction** | A single expense entry composed of an item name, a numeric amount, and a category |
| **Category** | One of three fixed spending labels: Food, Transport, or Fun |
| **Total Balance** | The running sum of all transaction amounts currently stored |
| **Pie Chart** | A circular chart that shows the proportional spending per category |
| **Local Storage** | The browser's built-in key-value persistence API (`window.localStorage`) |
| **Input Form** | The HTML form through which the user creates a new transaction |
| **Transaction List** | The scrollable UI list that displays all stored transactions |
| **Chart.js** | A JavaScript charting library loaded from a CDN, used to render the Pie Chart |

---

## Requirements

### Requirement 1: Technology Stack

**User Story:** As a developer deploying this project, I want the app built with plain HTML, CSS, and vanilla JavaScript so that it runs anywhere without a build step or framework dependency.

#### Acceptance Criteria

1.1 THE App SHALL be delivered as a single `index.html` file that references exactly one CSS file located at `css/style.css` and exactly one JavaScript file located at `js/app.js`.

1.2 THE App SHALL load and run correctly without any build tool, package manager, or local server — opening `index.html` directly in a browser is sufficient.

1.3 THE App SHALL NOT use any JavaScript framework or library other than Chart.js (which may be loaded from a CDN).

---

### Requirement 2: Data Persistence

**User Story:** As a user, I want my expense data saved automatically so that my transactions are still there the next time I open the app.

#### Acceptance Criteria

2.1 WHEN the user adds a transaction, THE App SHALL serialize the full transaction list to Local Storage immediately.

2.2 WHEN the page loads, THE App SHALL deserialize the transaction list from Local Storage and restore all previously saved transactions.

2.3 WHEN the user deletes a transaction, THE App SHALL update Local Storage to reflect the removal immediately.

2.4 IF Local Storage is empty or contains malformed data, THEN THE App SHALL initialize with an empty transaction list without throwing an error.

---

### Requirement 3: Input Form

**User Story:** As a user, I want a simple form to enter an expense item, its amount, and its category so that I can quickly log what I spent money on.

#### Acceptance Criteria

3.1 THE App SHALL display a form with three fields: a text field for Item Name, a numeric field for Amount, and a dropdown for Category containing the options Food, Transport, and Fun.

3.2 WHEN the user submits the form with all fields correctly filled, THE App SHALL create a new transaction and add it to the top of the Transaction List.

3.3 WHEN the user submits the form with one or more fields empty or invalid, THE App SHALL display an inline validation error message adjacent to each offending field and SHALL NOT create a transaction.

3.4 WHEN a transaction is successfully submitted, THE App SHALL clear all form fields and return focus to the Item Name field.

3.5 THE App SHALL validate that the Amount field contains a positive numeric value greater than zero.

---

### Requirement 4: Transaction List

**User Story:** As a user, I want to see all my recorded expenses in a scrollable list and be able to remove any entry so that I can review and correct my spending history.

#### Acceptance Criteria

4.1 THE App SHALL render all stored transactions in a scrollable list ordered from newest to oldest.

4.2 WHEN the transaction list contains more items than the visible area can show, THE App SHALL allow the list to scroll vertically without affecting the rest of the page layout.

4.3 THE App SHALL display the item name, amount (formatted as `Rp` currency), and category for each transaction.

4.4 THE App SHALL display a visual category indicator (icon or color) alongside each transaction to distinguish Food, Transport, and Fun at a glance.

4.5 WHEN the user clicks the delete button on a transaction, THE App SHALL remove that transaction from the list and update Local Storage.

4.6 WHEN the transaction list is empty, THE App SHALL display a descriptive empty-state message in place of the list.

---

### Requirement 5: Total Balance

**User Story:** As a user, I want to see my total amount spent update instantly whenever I add or delete a transaction so that I always know my current total at a glance.

#### Acceptance Criteria

5.1 THE App SHALL display the Total Balance — the sum of all transaction amounts — in a prominent position at the top of the page.

5.2 WHEN a transaction is added, THE App SHALL update the Total Balance display immediately without requiring a page reload.

5.3 WHEN a transaction is deleted, THE App SHALL update the Total Balance display immediately without requiring a page reload.

5.4 THE App SHALL format the Total Balance as Indonesian Rupiah (e.g. `Rp 150.000`).

---

### Requirement 6: Pie Chart

**User Story:** As a user, I want a pie chart that shows how my spending is split across categories so that I can quickly understand where most of my money goes.

#### Acceptance Criteria

6.1 THE App SHALL render a pie chart that shows each category's share of the Total Balance as a proportional slice.

6.2 WHEN a transaction is added, THE App SHALL update the pie chart immediately to reflect the new category totals.

6.3 WHEN a transaction is deleted, THE App SHALL update the pie chart immediately to reflect the revised category totals.

6.4 WHEN no transactions are stored, THE App SHALL hide the pie chart and display a placeholder message in its place.

6.5 THE App SHALL label each slice with the category name and SHALL display the amount and percentage when the user hovers over a slice.

6.6 THE App SHALL use a distinct color for each category (Food, Transport, Fun) that is consistent across the chart and the transaction list indicators.

---

### Requirement 7: Browser Compatibility and Responsiveness

**User Story:** As a user, I want the app to work in my preferred modern browser and look good on any screen size so that I can use it on desktop or mobile without issues.

#### Acceptance Criteria

7.1 THE App SHALL function correctly in the latest stable versions of Chrome, Firefox, Edge, and Safari.

7.2 THE App SHALL adapt its layout for screens narrower than 820 px so that all sections remain fully usable on a mobile or tablet viewport.

7.3 THE App SHALL NOT require any browser extension or plugin beyond what ships with the listed browsers.

---

### Requirement 8: Visual Design and Performance

**User Story:** As a user, I want the app to load fast and respond instantly to my actions so that tracking expenses feels effortless and uninterrupted.

#### Acceptance Criteria

8.1 THE App SHALL load and become fully interactive in under three seconds on a standard broadband connection.

8.2 THE App SHALL reflect any user action — adding, deleting, or the chart updating — with no perceptible lag (response within 100 ms of the triggering event).

8.3 THE App SHALL use a consistent typographic scale with a minimum body font size of 14 px to ensure readability.

8.4 THE App SHALL present a clear visual hierarchy with the Total Balance most prominent, followed by the form and chart, followed by the transaction list.
