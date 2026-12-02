import type { Metadata } from "next";
import Link from "next/link";
import { Instrument_Sans, Instrument_Serif } from "next/font/google";
import "./globals.css";

const sans = Instrument_Sans({ subsets: ["latin"], variable: "--font-instrument", display: "swap" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", variable: "--font-instrument-serif", display: "swap" });

export const metadata: Metadata = {
  title: "Pacepick — sepatu lari, dipilih dengan data",
  description: "Quiz lima pertanyaan, bandingkan harga lintas toko, dan lihat umur data harga.",
};

const TABS = [
  { href: "/", label: "Beranda" },
  { href: "/produk", label: "Katalog" },
  { href: "/quiz", label: "Quiz" },
  { href: "/pantauan", label: "Pantauan" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${sans.variable} ${serif.variable}`}>
      <body>
        <header className="sticky top-0 z-20 border-b border-line bg-surface/95 backdrop-blur">
          <div className="shell flex h-14 items-center justify-between">
            <Link href="/" className="text-[15px] font-semibold tracking-tight">
              pacepick
            </Link>
            <nav className="hidden items-center gap-5 text-small text-ink-2 sm:flex">
              <Link href="/quiz" className="hover:text-ink">
                Quiz
              </Link>
              <Link href="/produk" className="hover:text-ink">
                Katalog
              </Link>
              <Link
                href="/login"
                className="rounded-pill border border-line-strong px-3 py-1.5 text-caption text-ink"
              >
                Masuk
              </Link>
            </nav>
            <Link
              href="/login"
              className="rounded-pill border border-line-strong px-3 py-1.5 text-caption sm:hidden"
            >
              Masuk
            </Link>
          </div>
        </header>

        {/* Padding bawah di mobile supaya tab bar tidak menimpa konten. */}
        <div className="sm:pb-0">{children}</div>

        <footer className="mt-20 border-t border-line bg-surface pb-24 sm:pb-8">
          <div className="shell pt-8 text-caption text-ink-3">
            Link affiliate. Kami dapat komisi tanpa biaya tambahan buatmu. Harga final mengikuti toko.
          </div>
        </footer>

        <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface/95 backdrop-blur sm:hidden">
          <ul className="grid grid-cols-4">
            {TABS.map((tab) => (
              <li key={tab.href}>
                <Link
                  href={tab.href}
                  className="flex min-h-14 flex-col items-center justify-center gap-1 text-caption text-ink-2"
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
