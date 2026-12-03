
"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

import TransactionForm from "@/components/TransactionForm";

import {
    getTransaction,
    getCategories,
    updateTransaction,
    deleteTransaction
} from "@/lib/api";

export default function TransactionPage() {
    const { id } = useParams();
    const router = useRouter();

    const [transaction, setTransaction] = useState(null);
    const [categories, setCategories] = useState([]);
    const [editing, setEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        Promise.all([
            getTransaction(id),
            getCategories()
        ])
            .then(([transactionData, categoryData]) => {
                if (active) {
                    setTransaction(transactionData);
                    setCategories(categoryData);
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
    }, [id]);

    async function handleUpdate(data) {
        const updated = await updateTransaction(id, data);

        setTransaction(updated);
        setEditing(false);
    }

    async function handleDelete() {
        if (!window.confirm("Удалить операцию?")) return;

        try {
            await deleteTransaction(id);
            router.push("/");
        } catch (err) {
            setError(err.message);
        }
    }

    if (loading) {
        return <p>Загрузка...</p>;
    }

    if (!transaction) {
        return (
            <section>
                <p className="error">
                    {error || "Операция не найдена"}
                </p>

                <Link href="/">Вернуться на главную</Link>
            </section>
        );
    }

    return (
        <section>
            <h2>Операция №{id}</h2>

            {error && <p className="error">{error}</p>}

            {editing ? (
                <>
                    <TransactionForm
                        categories={categories}
                        initialData={transaction}
                        onSubmit={handleUpdate}
                    />

                    <p>
                        <button onClick={() => setEditing(false)}>
                            Отменить
                        </button>
                    </p>
                </>
            ) : (
                <>
                    <h2 className={transaction.type}>
                        {transaction.type === "income" ? "+" : "-"}
                        {transaction.amount.toFixed(2)}
                    </h2>

                    <p>
                        <strong>Категория:</strong>{" "}
                        {transaction.category}
                    </p>

                    <p>
                        <strong>Тип:</strong>{" "}
                        {transaction.type === "income"
                            ? "Доход"
                            : "Расход"}
                    </p>

                    <p>
                        <strong>Дата:</strong> {transaction.date}
                    </p>

                    <p>
                        <strong>Комментарий:</strong>{" "}
                        {transaction.comment || "Нет комментария"}
                    </p>

                    <div className="actions">
                        <button onClick={() => setEditing(true)}>
                            Редактировать
                        </button>

                        <button
                            className="delete-btn"
                            onClick={handleDelete}
                        >
                            Удалить
                        </button>
                    </div>
                </>
            )}

            <p>
                <Link href="/">← Вернуться на главную</Link>
            </p>
        </section>
    );
}
