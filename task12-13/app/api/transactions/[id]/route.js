
import { NextResponse } from "next/server";
import db from "@/lib/db";

import {
    validate,
    findTransaction
} from "@/lib/transactions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request, { params }) {
    try {
        const { id } = await params;
        const transaction = findTransaction(id);

        if (!transaction) {
            return NextResponse.json(
                { error: "Операция не найдена" },
                { status: 404 }
            );
        }

        return NextResponse.json(transaction);
    } catch {
        return NextResponse.json(
            { error: "Ошибка получения операции" },
            { status: 500 }
        );
    }
}

export async function PUT(request, { params }) {
    try {
        const { id } = await params;

        if (!findTransaction(id)) {
            return NextResponse.json(
                { error: "Операция не найдена" },
                { status: 404 }
            );
        }

        const data = await request.json() || {};
        const error = validate(data);

        if (error) {
            return NextResponse.json(
                { error },
                { status: 400 }
            );
        }

        const { amount, category_id, date, comment } = data;

        db.prepare(`
      UPDATE transactions
      SET amount = ?, category_id = ?,
          date = ?, comment = ?
      WHERE id = ?
    `).run(amount, category_id, date, comment ?? "", id);

        return NextResponse.json(findTransaction(id));
    } catch (error) {
        return NextResponse.json(
            { error: "Ошибка обновления операции" },
            { status: error instanceof SyntaxError ? 400 : 500 }
        );
    }
}

export async function DELETE(request, { params }) {
    try {
        const { id } = await params;

        const result = db.prepare(
            "DELETE FROM transactions WHERE id = ?"
        ).run(id);

        if (!result.changes) {
            return NextResponse.json(
                { error: "Операция не найдена" },
                { status: 404 }
            );
        }

        return NextResponse.json({
            message: "Операция удалена"
        });
    } catch {
        return NextResponse.json(
            { error: "Ошибка удаления операции" },
            { status: 500 }
        );
    }
}
