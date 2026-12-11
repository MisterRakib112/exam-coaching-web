import type { Metadata } from "next";
import { Noto_Sans_Bengali, Tiro_Bangla } from "next/font/google";
import Link from "next/link";
import { bn } from "@/i18n/dictionaries/bn";
import { en } from "@/i18n/dictionaries/en";
import "katex/dist/katex.min.css";
import "./globals.css";

/*
 * 404 for URLs that match no route at all (for example /bn/abc). It skips
 * the normal layouts, so it loads its own fonts and styles, and it cannot
 * know which language was meant, so it shows Bangla and English together.
 */
const notoSansBengali = Noto_Sans_Bengali({ variable: "--font-noto-sans-bengali", subsets: ["bengali", "latin"] });
const tiroBangla = Tiro_Bangla({ variable: "--font-tiro-bangla", subsets: ["bengali", "latin"], weight: "400" });

export const metadata: Metadata = {
  title: `${bn.notFound.title} · ${en.notFound.title}`,
};

export default function GlobalNotFound() {
  return (
    <html lang="bn" className={`${notoSansBengali.variable} ${tiroBangla.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <header className="border-b border-rule">
          <div className="flex h-14 items-center px-4 font-exam text-lg">{bn.app.name}</div>
        </header>
        <main className="mx-auto w-full max-w-xl flex-1 px-4 py-10">
          <p className="text-5xl font-semibold tabular-nums text-ink/40" aria-hidden>
            404
          </p>
          <section className="mt-4 border-t-2 border-ink pt-4" lang="bn">
            <h1 className="text-2xl font-semibold">{bn.notFound.title}</h1>
            <p className="mt-2">{bn.notFound.message}</p>
            <Link href="/bn" className="mt-4 inline-flex min-h-12 items-center bg-primary px-5 font-semibold text-white">
              {bn.common.goHome}
            </Link>
          </section>
          <section className="mt-8 border-t border-rule pt-4" lang="en">
            <h2 className="text-2xl font-semibold">{en.notFound.title}</h2>
            <p className="mt-2">{en.notFound.message}</p>
            <Link
              href="/en"
              className="mt-4 inline-flex min-h-12 items-center border border-primary bg-white px-5 font-semibold text-primary"
            >
              {en.common.goHome}
            </Link>
          </section>
        </main>
      </body>
    </html>
  );
}
