
import { NextResponse } from "next/server";
import db from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
    try {
        const categories = db.prepare(
            "SELECT * FROM categories"
        ).all();

        return NextResponse.json(categories);
    } catch {
        return NextResponse.json(
            { error: "Ошибка получения категорий" },
            { status: 500 }
        );
    }
}

export async function POST(request) {
    try {
        const { name, type } = await request.json() || {};

        if (
            typeof name !== "string" ||
            !name.trim() ||
            !["income", "expense"].includes(type)
        ) {
            return NextResponse.json(
                { error: "Некорректная категория" },
                { status: 400 }
            );
        }

        const result = db.prepare(`
      INSERT INTO categories (name, type)
      VALUES (?, ?)
    `).run(name.trim(), type);

        return NextResponse.json(
            {
                id: Number(result.lastInsertRowid),
                name: name.trim(),
                type
            },
            { status: 201 }
        );
    } catch (error) {
        return NextResponse.json(
            { error: "Ошибка создания категории" },
            { status: error instanceof SyntaxError ? 400 : 500 }
        );
    }
}
