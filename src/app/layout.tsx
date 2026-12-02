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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${sans.variable} ${serif.variable}`}>
      <body>
        <header className="rule border-t-0 border-b border-line bg-surface">
          <div className="shell flex h-14 items-center justify-between">
            <Link href="/" className="text-[15px] font-semibold tracking-tight">
              pacepick
            </Link>
            <nav className="flex items-center gap-5 text-small text-ink-2">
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
          </div>
        </header>
        {children}
        <footer className="mt-20 border-t border-line bg-surface">
          <div className="shell py-8 text-caption text-ink-3">
            Link affiliate. Kami dapat komisi tanpa biaya tambahan buatmu. Harga final mengikuti toko.
          </div>
        </footer>
      </body>
    </html>
  );
}
