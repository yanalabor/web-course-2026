
import Link from "next/link";
import "./globals.css";

export const metadata = {
  title: "Zen Money",
  description: "Учёт личных финансов"
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body>
        <header>
          <h1>Zen Money</h1>
          <p>Учёт личных финансов</p>

          <nav>
            <Link href="/">Главная</Link>
            <Link href="/add">Добавить операцию</Link>
          </nav>
        </header>

        <main>{children}</main>
      </body>
    </html>
  );
}
