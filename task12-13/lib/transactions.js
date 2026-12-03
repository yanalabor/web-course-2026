
import db from "./db";

export const selectSql = `
  SELECT transactions.*,
         categories.name AS category,
         categories.type AS type
  FROM transactions
  JOIN categories
    ON transactions.category_id = categories.id
`;

export function validDate(date) {
    if (
        typeof date !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date)
    ) {
        return false;
    }

    const parsed = new Date(date);

    return !Number.isNaN(parsed.getTime()) &&
        parsed.toISOString().slice(0, 10) === date;
}

export function validate(data = {}) {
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

export function findTransaction(id) {
    return db.prepare(
        selectSql + " WHERE transactions.id = ?"
    ).get(id);
}
