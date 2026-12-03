
const express = require("express");
const cors = require("cors");

const categoriesRouter = require("./routes/categories");
const transactionsRouter = require("./routes/transactions");

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.json({ message: "Zen Money API работает" });
});

app.use("/categories", categoriesRouter);
app.use("/transactions", transactionsRouter);

app.use((req, res) => {
    res.status(404).json({
        error: "Маршрут не найден"
    });
});

app.use((err, req, res, next) => {
    res.status(err.status === 400 ? 400 : 500).json({
        error: err.status === 400
            ? "Некорректный JSON"
            : "Ошибка сервера"
    });
});

app.listen(PORT, () => {
    console.log(`Server: http://localhost:${PORT}`);
});
