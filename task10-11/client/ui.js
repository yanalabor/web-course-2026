
const $ = (id) => document.getElementById(id);

function formatAmount(amount) {
    return Number(amount).toFixed(2);
}

export function showError(message = "") {
    $("error").textContent = message;
}

export function renderCategories(
    categories,
    type,
    selectedId = ""
) {
    const select = $("category");

    select.replaceChildren();

    categories
        .filter((category) => category.type === type)
        .forEach((category) => {
            const option = new Option(
                category.name,
                category.id
            );

            select.add(option);
        });

    if (selectedId) {
        select.value = String(selectedId);
    }
}

export function renderFilterCategories(categories) {
    const select = $("filter-category");
    const previous = select.value;

    select.replaceChildren(
        new Option("Все категории", "")
    );

    categories.forEach((category) => {
        select.add(
            new Option(category.name, category.id)
        );
    });

    select.value = previous;

    if (select.selectedIndex === -1) {
        select.value = "";
    }
}

export function renderSummary(transactions) {
    const income = transactions
        .filter((item) => item.type === "income")
        .reduce((sum, item) => sum + item.amount, 0);

    const expense = transactions
        .filter((item) => item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0);

    $("income").textContent = formatAmount(income);
    $("expense").textContent = formatAmount(expense);

    $("balance").textContent = formatAmount(
        income - expense
    );
}

export function renderTransactions(
    transactions,
    onEdit,
    onDelete
) {
    const container = $("transactions");

    container.replaceChildren();

    if (!transactions.length) {
        container.textContent = "Операций пока нет";
        return;
    }

    transactions.forEach((transaction) => {
        const card = document.createElement("article");
        card.className = "transaction";

        const info = document.createElement("div");

        const title = document.createElement("strong");
        title.textContent = transaction.category;

        const amount = document.createElement("p");
        amount.className = transaction.type;

        const sign = transaction.type === "income"
            ? "+"
            : "-";

        amount.textContent =
            `${sign}${formatAmount(transaction.amount)}`;

        const date = document.createElement("p");
        date.textContent = transaction.date;

        const comment = document.createElement("p");
        comment.textContent = transaction.comment || "";

        info.append(title, amount, date, comment);

        const actions = document.createElement("div");
        actions.className = "actions";

        const edit = document.createElement("button");
        edit.textContent = "Редактировать";

        edit.addEventListener("click", () => {
            onEdit(transaction);
        });

        const remove = document.createElement("button");
        remove.textContent = "Удалить";
        remove.className = "delete-btn";

        remove.addEventListener("click", () => {
            onDelete(transaction.id);
        });

        actions.append(edit, remove);
        card.append(info, actions);
        container.append(card);
    });
}
