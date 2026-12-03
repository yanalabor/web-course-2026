
const express = require("express");
const db = require("../db");

const router = express.Router();

router.get("/", (req, res) => {
    try {
        const categories = db.prepare(
            "SELECT * FROM categories"
        ).all();

        res.json(categories);
    } catch (error) {
        res.status(500).json({
            error: "Ошибка получения категорий"
        });
    }
});

router.post("/", (req, res) => {
    try {
        const { name, type } = req.body || {};

        if (
            typeof name !== "string" ||
            !name.trim() ||
            !["income", "expense"].includes(type)
        ) {
            return res.status(400).json({
                error: "Некорректная категория"
            });
        }

        const result = db.prepare(`
      INSERT INTO categories (name, type)
      VALUES (?, ?)
    `).run(name.trim(), type);

        res.status(201).json({
            id: Number(result.lastInsertRowid),
            name: name.trim(),
            type
        });
    } catch (error) {
        res.status(500).json({
            error: "Ошибка создания категории"
        });
    }
});

module.exports = router;
