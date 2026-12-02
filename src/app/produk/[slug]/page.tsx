import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatRupiah, formatUmur } from "@/lib/format";
import { resolvePrices, manualSource } from "@/lib/prices/resolver";

export const dynamic = "force-dynamic";

type Params = Promise<{ slug: string }>;

const terrainLabel: Record<string, string> = {
  ROAD: "Jalan raya",
  TRAIL: "Trail",
  TRACK: "Trek",
  MIXED: "Campuran",
};

export default async function DetailProduk({ params }: { params: Params }) {
  const { slug } = await params;

  const product = await prisma.product.findUnique({ where: { slug }, include: { brand: true } });
  if (!product || !product.isPublished) notFound();

  // Selalu lewat rantai provider, tidak pernah langsung ke scraper.
  const { quotes, failures } = await resolvePrices(product.id, [manualSource]);
  const termurah = quotes.length > 0 ? Math.min(...quotes.map((q) => q.price)) : null;

  return (
    <main className="shell pt-5 pb-10 sm:pt-10">
      <nav className="text-caption text-ink-3">
        <Link href="/produk" className="hover:text-ink">
          ← Katalog
        </Link>
      </nav>

      {/* Mobile: kartu utama berbingkai, mengikuti pola PDP mockup. */}
      <div className="mt-4 grid gap-6 sm:mt-6 sm:gap-10 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-lg border border-line bg-surface p-5 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0">
          <p className="text-caption uppercase tracking-widest text-ink-3">{product.brand.name}</p>
          <h1 className="mt-2 text-[30px] leading-tight sm:text-[38px]">{product.name}</h1>
          {termurah !== null ? (
            <p className="numeral mt-3 text-[20px] sm:hidden">{formatRupiah(termurah)}</p>
          ) : null}
          <p className="mt-3 text-[14px] text-ink-2 sm:mt-4 sm:text-[15px]">{product.description}</p>

          <dl className="mt-6 grid grid-cols-2 gap-y-3 border-t border-line pt-4 text-small sm:mt-8 sm:gap-y-4 sm:pt-5">
            <dt className="text-ink-3">Medan</dt>
            <dd>{product.terrain.map((t) => terrainLabel[t] ?? t).join(", ")}</dd>
            <dt className="text-ink-3">Berat</dt>
            <dd className="numeral">{product.weightGram} g</dd>
            <dt className="text-ink-3">Drop</dt>
            <dd className="numeral">{product.dropMm} mm</dd>
            <dt className="text-ink-3">Bantalan</dt>
            <dd className="numeral">{product.cushionScore}/10</dd>
            <dt className="text-ink-3">Dukungan</dt>
            <dd className="numeral">{product.supportScore}/10</dd>
          </dl>
        </div>

        <aside>
          <div className="overflow-hidden rounded-lg border border-line bg-surface">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <p className="text-caption uppercase tracking-widest text-ink-3">Perbandingan harga</p>
              {quotes.length > 0 ? (
                <span className="rounded-pill bg-sunk px-2 py-0.5 text-caption text-ink-2">
                  {quotes.length} toko
                </span>
              ) : null}
            </div>

            {quotes.length === 0 ? (
              <div className="px-4 py-5">
                <p className="text-small text-ink-2">
                  Harga belum tersedia. Acuan katalog {formatRupiah(product.priceReference)}.
                </p>
                {failures.length > 0 ? (
                  <p className="mt-2 text-caption text-ink-3">
                    Tier dicoba: {failures.map((f) => f.tier.toLowerCase()).join(", ")} — semuanya gagal.
                  </p>
                ) : null}
              </div>
            ) : (
              <ul className="divide-y divide-line">
                {quotes.map((quote) => (
                  <li key={quote.storeId} className="px-4 py-4">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="text-small">{quote.storeName}</p>
                      <p className="numeral text-small">{formatRupiah(quote.price)}</p>
                    </div>
                    <div className="mt-1 flex items-center justify-between gap-3">
                      <p className="text-caption text-ink-3">
                        {quote.tier === "MANUAL" ? "harga admin" : quote.tier.toLowerCase()} ·{" "}
                        {formatUmur(quote.fetchedAt)}
                      </p>
                      <a
                        href={quote.url}
                        rel="noopener noreferrer nofollow sponsored"
                        target="_blank"
                        className="rounded-pill border border-line-strong px-3 py-1.5 text-caption"
                      >
                        ke toko
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <p className="mt-3 text-caption text-ink-3">
            Harga final mengikuti toko. Umur data ditampilkan supaya kamu tahu kesegarannya.
          </p>
        </aside>
      </div>
    </main>
  );
}
