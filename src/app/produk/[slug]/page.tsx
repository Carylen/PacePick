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

  const product = await prisma.product.findUnique({
    where: { slug },
    include: { brand: true },
  });
  if (!product || !product.isPublished) notFound();

  // Selalu lewat rantai provider, tidak pernah langsung ke scraper.
  const { quotes, failures } = await resolvePrices(product.id, [manualSource]);

  return (
    <main className="shell pt-10 pb-10">
      <nav className="text-caption text-ink-3">
        <Link href="/produk" className="hover:text-ink">
          Katalog
        </Link>{" "}
        / {product.name}
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="text-caption uppercase tracking-widest text-ink-3">{product.brand.name}</p>
          <h1 className="mt-2 text-[38px] leading-tight">{product.name}</h1>
          <p className="mt-4 text-ink-2">{product.description}</p>

          <dl className="mt-8 grid grid-cols-2 gap-y-4 border-t border-line pt-5 text-small">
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
          <div className="rounded-md border border-line bg-surface">
            <div className="border-b border-line px-5 py-4">
              <p className="text-caption uppercase tracking-widest text-ink-3">Perbandingan harga</p>
            </div>

            {quotes.length === 0 ? (
              <div className="px-5 py-6">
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
                  <li key={quote.storeId} className="flex items-center justify-between px-5 py-4">
                    <div>
                      <p className="text-small">{quote.storeName}</p>
                      <p className="text-caption text-ink-3">
                        {quote.tier === "MANUAL" ? "harga admin" : quote.tier.toLowerCase()} ·{" "}
                        {formatUmur(quote.fetchedAt)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="numeral text-small">{formatRupiah(quote.price)}</p>
                      <a
                        href={quote.url}
                        rel="noopener noreferrer nofollow sponsored"
                        target="_blank"
                        className="text-caption text-accent underline underline-offset-2"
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
            Harga dari toko bisa berubah. Umur data ditampilkan supaya kamu tahu kesegarannya.
          </p>
        </aside>
      </div>
    </main>
  );
}
