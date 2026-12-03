
const API_URL = "http://localhost:3001";

async function request(path, options = {}) {
    try {
        const response = await fetch(`${API_URL}${path}`, {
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
    } catch (error) {
        if (error instanceof TypeError) {
            throw new Error("Не удалось подключиться к серверу");
        }

        throw error;
    }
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
