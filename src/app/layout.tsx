import type { Metadata } from "next";
import Link from "next/link";
import { Instrument_Sans, Instrument_Serif } from "next/font/google";
import { getLang } from "@/lib/lang-server";
import { pick } from "@/lib/lang";
import { t } from "@/lib/dict";
import LangToggle from "@/components/LangToggle";
import "./globals.css";

const sans = Instrument_Sans({ subsets: ["latin"], variable: "--font-instrument", display: "swap" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", variable: "--font-instrument-serif", display: "swap" });

export const metadata: Metadata = {
  title: "Pacepick — sepatu lari, dipilih dengan data",
  description: "Quiz lima pertanyaan, bandingkan harga lintas toko, dan lihat umur data harga.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  const nav = [
    { href: "/quiz", label: pick(lang, t.nav.quiz) },
    { href: "/produk", label: pick(lang, t.nav.catalog) },
    { href: "/pantauan", label: pick(lang, t.nav.watch) },
  ];

  return (
    <html lang={lang} className={`${sans.variable} ${serif.variable}`}>
      <body>
        <header className="sticky top-0 z-20 border-b border-line bg-surface/95 backdrop-blur">
          <div className="shell flex h-14 items-center justify-between">
            <Link href="/" className="text-[15px] font-semibold tracking-tight">
              pacepick
            </Link>
            <nav className="hidden items-center gap-5 text-small text-ink-2 sm:flex">
              {nav.map((item) => (
                <Link key={item.href} href={item.href} className="hover:text-ink">
                  {item.label}
                </Link>
              ))}
              <LangToggle lang={lang} />
              <Link href="/login" className="rounded-pill border border-line-strong px-3 py-1.5 text-caption text-ink">
                {pick(lang, t.nav.login)}
              </Link>
            </nav>
            <div className="flex items-center gap-3 sm:hidden">
              <LangToggle lang={lang} />
              <Link href="/login" className="rounded-pill border border-line-strong px-3 py-1.5 text-caption">
                {pick(lang, t.nav.login)}
              </Link>
            </div>
          </div>
        </header>

        <div>{children}</div>

        {/* Bottom padding keeps the mobile tab bar off the footer. */}
        <footer className="mt-20 border-t border-line bg-surface pb-24 sm:pb-8">
          <div className="shell pt-8 text-caption text-ink-3">{pick(lang, t.footer)}</div>
        </footer>

        <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface/95 backdrop-blur sm:hidden">
          <ul className="grid grid-cols-4">
            {[{ href: "/", label: pick(lang, t.nav.home) }, ...nav].map((tab) => (
              <li key={tab.href}>
                <Link
                  href={tab.href}
                  className="flex min-h-14 items-center justify-center text-caption text-ink-2"
                >
                  {tab.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </body>
    </html>
  );
}
