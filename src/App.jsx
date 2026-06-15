import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [darkMode, setDarkMode] = useState(false);

  const [expenses, setExpenses] = useState(() => {
    const saved = localStorage.getItem("expenses");
    return saved ? JSON.parse(saved) : [];
  });

  const [budget, setBudget] = useState(() => {
    const savedBudget = localStorage.getItem("budget");
    return savedBudget ? Number(savedBudget) : 1000;
  });

  const [expense, setExpense] = useState({
    title: "",
    amount: "",
    category: "Food",
    date: ""
  });

  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("Newest");

  const categories = [
    "Food",
    "Transport",
    "Shopping",
    "Bills",
    "Education",
    "Other"
  ];

  useEffect(() => {
    localStorage.setItem("expenses", JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem("budget", budget);
  }, [budget]);

  const addExpense = () => {
    if (!expense.title || !expense.amount || !expense.date) {
      alert("Please fill all fields");
      return;
    }

    setExpenses([...expenses, { ...expense, id: Date.now() }]);

    setExpense({
      title: "",
      amount: "",
      category: "Food",
      date: ""
    });
  };

  const deleteExpense = (id) => {
    setExpenses(expenses.filter((item) => item.id !== id));
  };

  let filteredExpenses = expenses.filter((item) => {
    const matchesCategory =
      filter === "All" || item.category === filter;

    const matchesSearch = item.title
      .toLowerCase()
      .includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  if (sort === "Newest") {
    filteredExpenses.sort((a, b) => new Date(b.date) - new Date(a.date));
  } else if (sort === "Oldest") {
    filteredExpenses.sort((a, b) => new Date(a.date) - new Date(b.date));
  } else if (sort === "Highest") {
    filteredExpenses.sort((a, b) => Number(b.amount) - Number(a.amount));
  } else if (sort === "Lowest") {
    filteredExpenses.sort((a, b) => Number(a.amount) - Number(b.amount));
  }

  const total = expenses.reduce(
    (sum, item) => sum + Number(item.amount),
    0
  );

  const transactionCount = expenses.length;

  const highestExpense =
    expenses.length === 0
      ? 0
      : Math.max(...expenses.map((item) => Number(item.amount)));

  const averageExpense =
    expenses.length === 0 ? 0 : total / expenses.length;

  const remainingBudget = budget - total;

  const budgetUsedPercent =
    budget === 0 ? 0 : Math.min((total / budget) * 100, 100);

  const categoryTotals = categories.map((category) => {
    const total = expenses
      .filter((item) => item.category === category)
      .reduce((sum, item) => sum + Number(item.amount), 0);

    return { category, total };
  });

  return (
    <div className={darkMode ? "app dark" : "app"}>
      <main className="container">
        <div className="top-bar">
          <h1>Expense Tracker</h1>
          <button onClick={() => setDarkMode(!darkMode)}>
            {darkMode ? "Light Mode" : "Dark Mode"}
          </button>
        </div>

        <div className="dashboard">
          <div className="summary-card">
            <h3>Total Spent</h3>
            <h2>${total.toFixed(2)}</h2>
          </div>

          <div className="summary-card">
            <h3>Transactions</h3>
            <h2>{transactionCount}</h2>
          </div>

          <div className="summary-card">
            <h3>Highest Expense</h3>
            <h2>${highestExpense.toFixed(2)}</h2>
          </div>

          <div className="summary-card">
            <h3>Average Expense</h3>
            <h2>${averageExpense.toFixed(2)}</h2>
          </div>
        </div>

        <div className="budget-card">
          <div className="budget-header">
            <div>
              <h3>Monthly Budget</h3>
              <p>
                Remaining:{" "}
                <span className={remainingBudget < 0 ? "danger" : "success"}>
                  ${remainingBudget.toFixed(2)}
                </span>
              </p>
            </div>

            <input
              type="number"
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
            />
          </div>

          <div className="progress-bar">
            <div
              className="progress"
              style={{ width: `${budgetUsedPercent}%` }}
            ></div>
          </div>

          <p>{budgetUsedPercent.toFixed(1)}% of budget used</p>
        </div>

        <div className="form-card">
          <input
            type="text"
            placeholder="Expense title"
            value={expense.title}
            onChange={(e) =>
              setExpense({ ...expense, title: e.target.value })
            }
          />

          <input
            type="number"
            placeholder="Amount"
            value={expense.amount}
            onChange={(e) =>
              setExpense({ ...expense, amount: e.target.value })
            }
          />

          <select
            value={expense.category}
            onChange={(e) =>
              setExpense({ ...expense, category: e.target.value })
            }
          >
            {categories.map((cat) => (
              <option key={cat}>{cat}</option>
            ))}
          </select>

          <input
            type="date"
            value={expense.date}
            onChange={(e) =>
              setExpense({ ...expense, date: e.target.value })
            }
          />

          <button onClick={addExpense}>Add Expense</button>
        </div>

        <div className="controls-card">
          <input
            type="text"
            placeholder="Search expenses..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option>All</option>
            {categories.map((cat) => (
              <option key={cat}>{cat}</option>
            ))}
          </select>

          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option>Newest</option>
            <option>Oldest</option>
            <option>Highest</option>
            <option>Lowest</option>
          </select>
        </div>

        <div className="category-card">
          <h3>Category Spending</h3>

          <div className="category-grid">
            {categoryTotals.map((item) => (
              <div className="category-item" key={item.category}>
                <span>{item.category}</span>
                <strong>${item.total.toFixed(2)}</strong>
              </div>
            ))}
          </div>
        </div>

        <div className="expense-list">
          {filteredExpenses.length === 0 ? (
            <p className="empty">No expenses found.</p>
          ) : (
            filteredExpenses.map((item) => (
              <div className="expense-item" key={item.id}>
                <div>
                  <h3>{item.title}</h3>
                  <p>
                    {item.category} • {item.date}
                  </p>
                </div>

                <div className="right">
                  <h3>${Number(item.amount).toFixed(2)}</h3>
                  <button onClick={() => deleteExpense(item.id)}>
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}

export default App;