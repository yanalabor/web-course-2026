
import Database from "better-sqlite3";
import path from "node:path";

const dbPath = process.env.VERCEL
    ? "/tmp/zen-money.sqlite"
    : path.join(process.cwd(), "database.sqlite");

const db = globalThis.zenMoneyDb || new Database(dbPath);

db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT NOT NULL CHECK(type IN ('income', 'expense'))
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    amount REAL NOT NULL,
    category_id INTEGER NOT NULL,
    date TEXT NOT NULL,
    comment TEXT,
    FOREIGN KEY (category_id) REFERENCES categories(id)
  );
`);

const { count } = db.prepare(
    "SELECT COUNT(*) AS count FROM categories"
).get();

if (count === 0) {
    const insert = db.prepare(
        "INSERT INTO categories (name, type) VALUES (?, ?)"
    );

    insert.run("Еда", "expense");
    insert.run("Транспорт", "expense");
    insert.run("Зарплата", "income");
}

globalThis.zenMoneyDb = db;

export default db;
