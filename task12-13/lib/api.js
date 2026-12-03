
async function request(path, options = {}) {
    const response = await fetch(`/api${path}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...options.headers
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Ошибка сервера");
    }

    return data;
}

export function getCategories() {
    return request("/categories");
}

export function createCategory(data) {
    return request("/categories", {
        method: "POST",
        body: JSON.stringify(data)
    });
}

export function getTransactions(filters = {}) {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
        if (value) {
            params.set(key, value);
        }
    });

    const query = params.toString();

    return request(
        `/transactions${query ? `?${query}` : ""}`
    );
}

export function getTransaction(id) {
    return request(`/transactions/${id}`);
}

export function createTransaction(data) {
    return request("/transactions", {
        method: "POST",
        body: JSON.stringify(data)
    });
}

export function updateTransaction(id, data) {
    return request(`/transactions/${id}`, {
        method: "PUT",
        body: JSON.stringify(data)
    });
}

export function deleteTransaction(id) {
    return request(`/transactions/${id}`, {
        method: "DELETE"
    });
}
