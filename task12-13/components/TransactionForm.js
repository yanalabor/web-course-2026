
"use client";

import { useState } from "react";

function today() {
    const date = new Date();

    return new Date(
        date.getTime() - date.getTimezoneOffset() * 60000
    ).toISOString().slice(0, 10);
}

export default function TransactionForm({
    categories,
    initialData,
    onSubmit
}) {
    const [amount, setAmount] = useState(
        initialData?.amount ?? ""
    );

    const [type, setType] = useState(
        initialData?.type || "expense"
    );

    const [categoryId, setCategoryId] = useState(
        String(initialData?.category_id || "")
    );

    const [date, setDate] = useState(
        initialData?.date || today()
    );

    const [comment, setComment] = useState(
        initialData?.comment || ""
    );

    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    const visibleCategories = categories.filter(
        (category) => category.type === type
    );

    async function handleSubmit(event) {
        event.preventDefault();

        const data = {
            amount: Number(amount),
            category_id: Number(categoryId),
            date,
            comment: comment.trim()
        };

        if (
            !Number.isFinite(data.amount) ||
            data.amount <= 0 ||
            !data.category_id ||
            !data.date
        ) {
            setError("Заполните обязательные поля");
            return;
        }

        setSaving(true);
        setError("");

        try {
            await onSubmit(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    }

    return (
        <form
            className="transaction-form"
            onSubmit={handleSubmit}
        >
            <label>
                Сумма

                <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                />
            </label>

            <label>
                Тип операции

                <select
                    value={type}
                    onChange={(e) => {
                        setType(e.target.value);
                        setCategoryId("");
                    }}
                >
                    <option value="expense">Расход</option>
                    <option value="income">Доход</option>
                </select>
            </label>

            <label>
                Категория

                <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    required
                >
                    <option value="">Выберите категорию</option>

                    {visibleCategories.map((category) => (
                        <option key={category.id} value={category.id}>
                            {category.name}
                        </option>
                    ))}
                </select>
            </label>

            <label>
                Дата

                <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                />
            </label>

            <label>
                Комментарий

                <input
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                />
            </label>

            {error && <p className="error">{error}</p>}

            <button type="submit" disabled={saving}>
                {saving
                    ? "Сохранение..."
                    : initialData
                        ? "Сохранить изменения"
                        : "Добавить операцию"}
            </button>
        </form>
    );
}
