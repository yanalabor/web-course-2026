
import { NextResponse } from "next/server";
import db from "@/lib/db";

import {
    selectSql,
    validDate,
    validate,
    findTransaction
} from "@/lib/transactions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request) {
    try {
        const params = request.nextUrl.searchParams;

        const categoryId = params.get("category_id");
        const type = params.get("type");
        const from = params.get("from");
        const to = params.get("to");

        const conditions = [];
        const values = [];

        if (categoryId !== null) {
            if (!/^[1-9]\d*$/.test(categoryId)) {
                return NextResponse.json(
                    { error: "Некорректная категория" },
                    { status: 400 }
                );
            }

            conditions.push("transactions.category_id = ?");
            values.push(Number(categoryId));
        }

        if (type !== null) {
            if (!["income", "expense"].includes(type)) {
                return NextResponse.json(
                    { error: "Некорректный тип" },
                    { status: 400 }
                );
            }

            conditions.push("categories.type = ?");
            values.push(type);
        }

        if (
            (from !== null && !validDate(from)) ||
            (to !== null && !validDate(to)) ||
            (from && to && from > to)
        ) {
            return NextResponse.json(
                { error: "Некорректный диапазон дат" },
                { status: 400 }
            );
        }

        if (from) {
            conditions.push("transactions.date >= ?");
            values.push(from);
        }

        if (to) {
            conditions.push("transactions.date <= ?");
            values.push(to);
        }

        const where = conditions.length
            ? ` WHERE ${conditions.join(" AND ")}`
            : "";

        const transactions = db.prepare(
            selectSql + where +
            " ORDER BY date DESC, transactions.id DESC"
        ).all(...values);

        return NextResponse.json(transactions);
    } catch {
        return NextResponse.json(
            { error: "Ошибка получения операций" },
            { status: 500 }
        );
    }
}

export async function POST(request) {
    try {
        const data = await request.json() || {};
        const error = validate(data);

        if (error) {
            return NextResponse.json(
                { error },
                { status: 400 }
            );
        }

        const { amount, category_id, date, comment } = data;

        const result = db.prepare(`
      INSERT INTO transactions
        (amount, category_id, date, comment)
      VALUES (?, ?, ?, ?)
    `).run(amount, category_id, date, comment ?? "");

        return NextResponse.json(
            findTransaction(result.lastInsertRowid),
            { status: 201 }
        );
    } catch (error) {
        return NextResponse.json(
            { error: "Ошибка создания операции" },
            { status: error instanceof SyntaxError ? 400 : 500 }
        );
    }
}
