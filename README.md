# Finance Dashboard

A minimal **frontend-only** Finance Dashboard built with **React** (JavaScript), **Vite**, **Tailwind CSS**, and **Recharts**. Data is static/mock — there is no backend or API.

## Project layout

```
src/
├── App.jsx
├── main.jsx
├── index.css
├── components/
│   ├── Dashboard.jsx
│   ├── Cards.jsx
│   ├── Charts.jsx
│   ├── TransactionsTable.jsx
│   ├── RoleToggle.jsx
│   └── Insights.jsx
└── data/
    └── data.js
```

## Prerequisites

- [Node.js](https://nodejs.org/) (LTS recommended) with npm

## How to run

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the dev server:

   ```bash
   npm run dev
   ```

3. Open the URL shown in the terminal (usually `http://localhost:5173`).

## Build for production

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Features (short)

- **Viewer / Admin** role toggle; **Admin** can open **Add Transaction** (updates local state only).
- Summary cards, Recharts line + pie charts, searchable/filterable transactions table, insights.

Edit mock transactions in `src/data/data.js` to change the default dataset.
