# HomeLedger — Household Budget Site

An original, fully offline household budget website. No build step, no server, no network calls, no external fonts/CDN/libraries.

## Run it
Open `index.html` in any modern desktop or mobile browser. That's it.

## Features
- Add / edit / delete income & expense transactions (date, category, note, amount)
- Monthly budget targets per category with progress bars, 80% warnings and overspend flags
- Dashboard: total income, total expenses, balance, savings rate for the selected month
- Charts with no library: SVG donut (spending by category) + canvas bars (last 6 months income vs expenses)
- Category breakdown chips, live search, type & category filters
- Sample seed data on first load; one click to clear all data or reload samples
- Export all transactions as CSV; print-friendly monthly report view
- Currency selector: USD, CNY, EUR, GBP, JPY
- Responsive, accessible (skip link, labels, ARIA progress bars, focus rings, dark-mode support)
- All data persists in browser `localStorage` only — nothing leaves the device

## Files
- `index.html` — structure
- `style.css` — styling (system font stack only)
- `app.js` — all logic, vanilla JS
