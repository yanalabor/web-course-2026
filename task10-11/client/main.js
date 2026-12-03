
import {
    getCategories,
    createCategory,
    getTransactions,
    createTransaction,
    updateTransaction,
    deleteTransaction
} from "./api.js";

import {
    showError,
    renderCategories,
    renderFilterCategories,
    renderSummary,
    renderTransactions
} from "./ui.js";

const $ = (id) => document.getElementById(id);

let categories = [];
let editingId = null;
let requestId = 0;

const filterFields = {
    type: "filter-type",
    category_id: "filter-category",
    from: "filter-from",
    to: "filter-to"
};

function today() {
    const date = new Date();

    return new Date(
        date.getTime() - date.getTimezoneOffset() * 60000
    ).toISOString().slice(0, 10);
}

function getFilters() {
    return Object.fromEntries(
        Object.entries(filterFields).map(([key, id]) => [
            key,
            $(id).value
        ])
    );
}

function saveFilters() {
    localStorage.setItem(
        "zen-filters",
        JSON.stringify(getFilters())
    );
}

function restoreFilters() {
    try {
        const saved = JSON.parse(
            localStorage.getItem("zen-filters") || "{}"
        );

        Object.entries(filterFields).forEach(([key, id]) => {
            $(id).value = saved[key] || "";

            if (
                $(id).tagName === "SELECT" &&
                $(id).selectedIndex === -1
            ) {
                $(id).value = "";
            }
        });
    } catch {
        localStorage.removeItem("zen-filters");
    }
}

async function loadCategories() {
    categories = await getCategories();

    renderCategories(
        categories,
        $("type").value,
        $("category").value
    );

    renderFilterCategories(categories);
}

async function loadTransactions() {
    const currentRequest = ++requestId;

    try {
        const transactions = await getTransactions(
            getFilters()
        );

        if (currentRequest !== requestId) return;

        renderTransactions(
            transactions,
            startEditing,
            removeTransaction
        );

        renderSummary(transactions);
        showError();
    } catch (error) {
        if (currentRequest === requestId) {
            showError(error.message);
        }
    }
}

function resetForm() {
    editingId = null;

    $("transaction-form").reset();
    $("date").value = today();

    $("form-title").textContent = "Добавить операцию";
    $("submit-btn").textContent = "Добавить";
    $("cancel-btn").hidden = true;

    renderCategories(categories, $("type").value);
}

function startEditing(transaction) {
    editingId = transaction.id;

    $("amount").value = transaction.amount;
    $("type").value = transaction.type;
    $("date").value = transaction.date;
    $("comment").value = transaction.comment || "";

    renderCategories(
        categories,
        transaction.type,
        transaction.category_id
    );

    $("form-title").textContent = "Редактировать операцию";
    $("submit-btn").textContent = "Сохранить";
    $("cancel-btn").hidden = false;

    $("transaction-form").scrollIntoView({
        behavior: "smooth"
    });
}

async function removeTransaction(id) {
    try {
        await deleteTransaction(id);

        if (editingId === id) {
            resetForm();
        }

        await loadTransactions();
    } catch (error) {
        showError(error.message);
    }
}

$("type").addEventListener("change", () => {
    renderCategories(categories, $("type").value);
});

$("cancel-btn").addEventListener("click", resetForm);

$("transaction-form").addEventListener(
    "submit",
    async (event) => {
        event.preventDefault();

        const data = {
            amount: Number($("amount").value),
            category_id: Number($("category").value),
            date: $("date").value,
            comment: $("comment").value.trim()
        };

        if (
            !Number.isFinite(data.amount) ||
            data.amount <= 0 ||
            !data.category_id ||
            !data.date
        ) {
            showError("Заполните обязательные поля");
            return;
        }

        $("submit-btn").disabled = true;

        try {
            if (editingId !== null) {
                await updateTransaction(editingId, data);
            } else {
                await createTransaction(data);
            }

            resetForm();
            await loadTransactions();
        } catch (error) {
            showError(error.message);
        } finally {
            $("submit-btn").disabled = false;
        }
    }
);

$("category-form").addEventListener(
    "submit",
    async (event) => {
        event.preventDefault();

        const name = $("category-name").value.trim();
        const type = $("category-type").value;

        if (!name) {
            showError("Введите название категории");
            return;
        }

        try {
            await createCategory({ name, type });

            $("category-form").reset();

            await loadCategories();
            showError();
        } catch (error) {
            showError(error.message);
        }
    }
);

Object.values(filterFields).forEach((id) => {
    $(id).addEventListener("change", () => {
        saveFilters();
        loadTransactions();
    });
});

$("reset-filters").addEventListener("click", () => {
    Object.values(filterFields).forEach((id) => {
        $(id).value = "";
    });

    saveFilters();
    loadTransactions();
});

async function init() {
    try {
        $("date").value = today();

        await loadCategories();

        restoreFilters();

        await loadTransactions();
    } catch (error) {
        showError(error.message);
    }
}

init();
