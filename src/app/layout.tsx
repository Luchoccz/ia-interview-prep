import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "AI Interview Prep SaaS",
  description: "Micro-SaaS de entrevistas con IA, streaming y analitica.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body className="font-sans">
        <Providers>
          <div className="min-h-screen bg-hero-gradient text-slate-950">
            <header className="page-shell flex items-center justify-between py-6">
              <Link href="/" className="text-sm font-semibold tracking-[0.2em] uppercase text-slate-700">
                Interview AI
              </Link>
              <nav className="flex items-center gap-4 text-sm text-slate-600">
                <Link href="/interview">Entrevista</Link>
                <Link href="/dashboard">Dashboard</Link>
              </nav>
            </header>
            <main>{children}</main>
          </div>
        </Providers>
      </body>
    </html>
  );
}