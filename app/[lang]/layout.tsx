import type { Metadata, Viewport } from "next";
import { Noto_Sans_Bengali, Tiro_Bangla } from "next/font/google";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale, locales } from "@/i18n";
import "katex/dist/katex.min.css";
import "../globals.css";
import { ToastProvider } from "@/components/ui/toast";
import { OfflineSupport } from "@/components/shell/offline-support";

// UI font → Tailwind `font-sans` (the default).
const notoSansBengali = Noto_Sans_Bengali({
  variable: "--font-noto-sans-bengali",
  subsets: ["bengali", "latin"],
});

// Exam titles and question text → Tailwind `font-exam`.
const tiroBangla = Tiro_Bangla({
  variable: "--font-tiro-bangla",
  subsets: ["bengali", "latin"],
  weight: "400",
  style: ["normal", "italic"],
});

// viewport-fit=cover lets the student tab bar sit above the iPhone home indicator.
export const viewport: Viewport = { viewportFit: "cover", themeColor: "#0f5e63" };

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDictionary(lang);
  return {
    title: t.app.name,
    description: t.app.tagline,
    applicationName: t.app.name,
    appleWebApp: { capable: true, title: t.app.name, statusBarStyle: "default" },
  };
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);

  return (
    <html
      lang={lang}
      className={`${notoSansBengali.variable} ${tiroBangla.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        <a
          href="#main"
          className="sr-only z-50 bg-primary px-4 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
        >
          {t.common.skipToMain}
        </a>
        <OfflineSupport title={t.common.offlineTitle} message={t.common.offlineMessage} />
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
