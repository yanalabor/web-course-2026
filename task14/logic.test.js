const {
    generateSecretNumber,
    isValidInput,
    countBullsAndCows
} = require("./logic");

// Тестирование подсчёта быков и коров

describe("Подсчёт быков и коров", () => {

    test("Полное совпадение: 4 быка", () => {
        expect(countBullsAndCows("1234", "1234")).toEqual({
            bulls: 4,
            cows: 0,
            digitStatus: ["bull", "bull", "bull", "bull"]
        });
    });

    test("Все цифры на неправильных местах", () => {
        expect(countBullsAndCows("1234", "4321")).toEqual({
            bulls: 0,
            cows: 4,
            digitStatus: ["cow", "cow", "cow", "cow"]
        });
    });

    test("Два быка и две коровы", () => {
        expect(countBullsAndCows("1234", "1243")).toEqual({
            bulls: 2,
            cows: 2,
            digitStatus: ["bull", "bull", "cow", "cow"]
        });
    });

    test("Нет совпадений", () => {
        expect(countBullsAndCows("1234", "5678")).toEqual({
            bulls: 0,
            cows: 0,
            digitStatus: ["miss", "miss", "miss", "miss"]
        });
    });

    test("Частичное совпадение", () => {
        expect(countBullsAndCows("1234", "1256")).toEqual({
            bulls: 2,
            cows: 0,
            digitStatus: ["bull", "bull", "miss", "miss"]
        });
    });

});

// Тестирование проверки ввода

describe("Проверка ввода", () => {

    test("Четыре разные цифры", () => {
        expect(isValidInput("1234")).toBe(true);
    });

    test("Повторяющиеся цифры", () => {
        expect(isValidInput("1123")).toBe(false);
    });

    test("Недостаточно цифр", () => {
        expect(isValidInput("123")).toBe(false);
    });

    test("Ввод содержит буквы", () => {
        expect(isValidInput("12ab")).toBe(false);
    });

});

// Тестирование генерации числа

describe("Генерация числа", () => {

    test("Генерируются четыре разные цифры", () => {
        const secret = generateSecretNumber();

        expect(secret).toMatch(/^\d{4}$/);
        expect(new Set(secret).size).toBe(4);
    });

});