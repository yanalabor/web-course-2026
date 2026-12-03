
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import TransactionForm from "@/components/TransactionForm";

import {
    getCategories,
    createTransaction
} from "@/lib/api";

export default function AddPage() {
    const router = useRouter();

    const [categories, setCategories] = useState([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getCategories()
            .then(setCategories)
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, []);

    async function handleSubmit(data) {
        await createTransaction(data);
        router.push("/");
    }

    return (
        <section>
            <h2>Добавить операцию</h2>

            {loading && <p>Загрузка...</p>}

            {error && <p className="error">{error}</p>}

            {!loading && !error && (
                <TransactionForm
                    categories={categories}
                    onSubmit={handleSubmit}
                />
            )}

            <p>
                <Link href="/">← Вернуться на главную</Link>
            </p>
        </section>
    );
}
