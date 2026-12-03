
# Zen Money — Backend

Лабораторная работа №10.

Сервер на Node.js, Express и SQLite.

## Установка и запуск

npm install
npm start

Адрес сервера: http://localhost:3001

База данных database.sqlite создаётся автоматически
при первом запуске сервера.

## API

- GET /categories — получение категорий.
- POST /categories — создание категории.
- GET /transactions — получение операций.
- POST /transactions — создание операции.
- PUT /transactions/:id — редактирование операции.
- DELETE /transactions/:id — удаление операции.

Реализованы серверная валидация, обработка ошибок
и фильтрация операций через SQL.
