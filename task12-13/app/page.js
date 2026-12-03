
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

import {
  getCategories,
  createCategory,
  getTransactions,
  deleteTransaction
} from "@/lib/api";

const emptyFilters = {
  type: "",
  category_id: "",
  from: "",
  to: ""
};

export default function Home() {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState(emptyFilters);
  const [categoryName, setCategoryName] = useState("");
  const [categoryType, setCategoryType] = useState("expense");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("zen-next-filters");

      if (saved) {
        setFilters({
          ...emptyFilters,
          ...JSON.parse(saved)
        });
      }
    } catch {
      localStorage.removeItem("zen-next-filters");
    }

    setReady(true);

    getCategories()
      .then(setCategories)
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    if (!ready) return;

    let active = true;

    localStorage.setItem(
      "zen-next-filters",
      JSON.stringify(filters)
    );

    getTransactions(filters)
      .then((data) => {
        if (active) {
          setTransactions(data);
          setError("");
        }
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [filters, ready, revision]);

  function changeFilter(event) {
    const { name, value } = event.target;

    setFilters((previous) => ({
      ...previous,
      [name]: value
    }));
  }

  async function handleDelete(id) {
    if (!window.confirm("Удалить операцию?")) return;

    try {
      await deleteTransaction(id);
      setRevision((value) => value + 1);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleCategory(event) {
    event.preventDefault();

    try {
      await createCategory({
        name: categoryName.trim(),
        type: categoryType
      });

      setCategories(await getCategories());
      setCategoryName("");
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  const income = transactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);

  const expense = transactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + item.amount, 0);

  return (
    <>
      <div className="summary">
        <article>
          <span>Доходы</span>
          <h2 className="income">{income.toFixed(2)}</h2>
        </article>

        <article>
          <span>Расходы</span>
          <h2 className="expense">{expense.toFixed(2)}</h2>
        </article>

        <article>
          <span>Баланс</span>
          <h2>{(income - expense).toFixed(2)}</h2>
        </article>
      </div>

      <section>
        <Link href="/add" className="button">
          + Добавить операцию
        </Link>
      </section>

      <section>
        <h2>Новая категория</h2>

        <form onSubmit={handleCategory}>
          <input
            placeholder="Название категории"
            value={categoryName}
            onChange={(e) => setCategoryName(e.target.value)}
            required
          />

          <select
            value={categoryType}
            onChange={(e) => setCategoryType(e.target.value)}
          >
            <option value="expense">Расход</option>
            <option value="income">Доход</option>
          </select>

          <button type="submit">Создать</button>
        </form>
      </section>

      <section>
        <h2>Фильтры</h2>

        <div className="filters">
          <select
            name="type"
            value={filters.type}
            onChange={changeFilter}
          >
            <option value="">Все типы</option>
            <option value="income">Доходы</option>
            <option value="expense">Расходы</option>
          </select>

          <select
            name="category_id"
            value={filters.category_id}
            onChange={changeFilter}
          >
            <option value="">Все категории</option>

            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          <label>
            От{" "}
            <input
              type="date"
              name="from"
              value={filters.from}
              onChange={changeFilter}
            />
          </label>

          <label>
            До{" "}
            <input
              type="date"
              name="to"
              value={filters.to}
              onChange={changeFilter}
            />
          </label>

          <button onClick={() => setFilters(emptyFilters)}>
            Сбросить
          </button>
        </div>
      </section>

      {error && <p className="error">{error}</p>}

      <section>
        <h2>История операций</h2>

        {loading && <p>Загрузка...</p>}

        {!loading && transactions.length === 0 && (
          <p>Операций пока нет</p>
        )}

        {transactions.map((item) => (
          <article className="transaction" key={item.id}>
            <div>
              <strong>{item.category}</strong>

              <p className={item.type}>
                {item.type === "income" ? "+" : "-"}
                {item.amount.toFixed(2)}
              </p>

              <p>{item.date}</p>
              <p>{item.comment}</p>
            </div>

            <div className="actions">
              <Link
                href={`/transaction/${item.id}`}
                className="button"
              >
                Подробнее
              </Link>

              <button
                className="delete-btn"
                onClick={() => handleDelete(item.id)}
              >
                Удалить
              </button>
            </div>
          </article>
        ))}
      </section>
    </>
  );
}
