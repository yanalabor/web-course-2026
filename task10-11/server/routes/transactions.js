
const express = require("express");
const db = require("../db");

const router = express.Router();

const selectSql = `
  SELECT transactions.*,
         categories.name AS category,
         categories.type AS type
  FROM transactions
  JOIN categories
    ON transactions.category_id = categories.id
`;

function validDate(date) {
  if (
    typeof date !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date)
  ) return false;

  const parsed = new Date(date);

  return !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === date;
}

function validate(data = {}) {
  const { amount, category_id, date, comment } = data;

  if (
    typeof amount !== "number" ||
    !Number.isFinite(amount) ||
    amount <= 0
  ) {
    return "Сумма должна быть больше нуля";
  }

  if (
    !Number.isInteger(category_id) ||
    !db.prepare(
      "SELECT id FROM categories WHERE id = ?"
    ).get(category_id)
  ) {
    return "Категория не существует";
  }

  if (!validDate(date)) {
    return "Некорректная дата";
  }

  if (comment != null && typeof comment !== "string") {
    return "Некорректный комментарий";
  }

  return null;
}

router.get("/", (req, res) => {
  try {
    const { category_id, type, from, to } = req.query;

    const conditions = [];
    const params = [];

    if (category_id !== undefined) {
      if (!/^[1-9]\d*$/.test(String(category_id))) {
        return res.status(400).json({
          error: "Некорректная категория"
        });
      }

      conditions.push("transactions.category_id = ?");
      params.push(Number(category_id));
    }

    if (type !== undefined) {
      if (!["income", "expense"].includes(type)) {
        return res.status(400).json({
          error: "Некорректный тип"
        });
      }

      conditions.push("categories.type = ?");
      params.push(type);
    }

    if (
      (from !== undefined && !validDate(from)) ||
      (to !== undefined && !validDate(to)) ||
      (from && to && from > to)
    ) {
      return res.status(400).json({
        error: "Некорректный диапазон дат"
      });
    }

    if (from) {
      conditions.push("transactions.date >= ?");
      params.push(from);
    }

    if (to) {
      conditions.push("transactions.date <= ?");
      params.push(to);
    }

    const where = conditions.length
      ? ` WHERE ${conditions.join(" AND ")}`
      : "";

    const transactions = db.prepare(
      selectSql + where +
      " ORDER BY date DESC, transactions.id DESC"
    ).all(...params);

    res.json(transactions);
  } catch (error) {
    res.status(500).json({
      error: "Ошибка получения операций"
    });
  }
});

router.post("/", (req, res) => {
  try {
    const error = validate(req.body || {});

    if (error) {
      return res.status(400).json({ error });
    }

    const { amount, category_id, date, comment } = req.body;

    const result = db.prepare(`
      INSERT INTO transactions
        (amount, category_id, date, comment)
      VALUES (?, ?, ?, ?)
    `).run(amount, category_id, date, comment ?? "");

    const transaction = db.prepare(
      selectSql + " WHERE transactions.id = ?"
    ).get(result.lastInsertRowid);

    res.status(201).json(transaction);
  } catch (error) {
    res.status(500).json({
      error: "Ошибка создания операции"
    });
  }
});

router.put("/:id", (req, res) => {
  try {
    const { id } = req.params;

    const existing = db.prepare(
      "SELECT id FROM transactions WHERE id = ?"
    ).get(id);

    if (!existing) {
      return res.status(404).json({
        error: "Операция не найдена"
      });
    }

    const error = validate(req.body || {});

    if (error) {
      return res.status(400).json({ error });
    }

    const { amount, category_id, date, comment } = req.body;

    db.prepare(`
      UPDATE transactions
      SET amount = ?, category_id = ?,
          date = ?, comment = ?
      WHERE id = ?
    `).run(amount, category_id, date, comment ?? "", id);

    res.json(db.prepare(
      selectSql + " WHERE transactions.id = ?"
    ).get(id));
  } catch (error) {
    res.status(500).json({
      error: "Ошибка обновления операции"
    });
  }
});

router.delete("/:id", (req, res) => {
  try {
    const result = db.prepare(
      "DELETE FROM transactions WHERE id = ?"
    ).run(req.params.id);

    if (!result.changes) {
      return res.status(404).json({
        error: "Операция не найдена"
      });
    }

    res.json({
      message: "Операция удалена"
    });
  } catch (error) {
    res.status(500).json({
      error: "Ошибка удаления операции"
    });
  }
});

module.exports = router;
