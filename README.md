# Finance Dashboard

A web-based Finance Dashboard built using React. This project demonstrates dynamic data handling, role-based UI, and basic financial analytics in a single-page application.

---

## Features

### Dashboard Overview

* Displays total balance, income, and expenses
* Values are calculated dynamically from transaction data

### Data Visualization

* Line chart showing transaction trends over time
* Pie chart showing expense distribution by category

### Transactions

* View transaction details (date, amount, category, type)
* Search and filter functionality
* Sorted by latest entries

### Role-Based UI

* Viewer: read-only access
* Admin: can add transactions

### Date Handling

* Displays transactions up to the current date
* Automatically updates as new dates are reached

### Insights

* Highest spending category
* Monthly expense comparison

---

## Tech Stack

* React (Vite)
* Tailwind CSS
* Recharts
* JavaScript (ES6)

---

## Running the Project

```bash
npm install
npm run dev
```

---

## Project Structure

```text
src/
 ├── components/
 ├── context/
 ├── utils/
 ├── data/
 ├── App.jsx
 └── main.jsx
```

---

## Notes

* Uses sample transaction data for demonstration
* Focused on frontend logic and UI

---

## Author

Ruchitha C
