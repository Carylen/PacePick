import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatRupiah, formatAge } from "@/lib/format";
import { getLang } from "@/lib/lang-server";
import { pick } from "@/lib/lang";
import { t } from "@/lib/dict";
import { resolvePrices, manualSource } from "@/lib/prices/resolver";

export const dynamic = "force-dynamic";

const SPECS = ["Medan", "Berat", "Drop", "Bantalan", "Dukungan"];

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lang = await getLang();

  const product = await prisma.product.findUnique({ where: { slug }, include: { brand: true } });
  if (!product?.isPublished) notFound();

  // Always through the provider chain, never straight to the scraper.
  const { quotes, failures } = await resolvePrices(product.id, [manualSource]);
  const cheapest = quotes.length > 0 ? Math.min(...quotes.map((q) => q.price)) : null;

  const specs = [
    product.terrain.map((terrain) => t.terrain[terrain]).map((pair) => pick(lang, pair)).join(", "),
    `${product.weightGram} g`,
    `${product.dropMm} mm`,
    `${product.cushionScore}/10`,
    `${product.supportScore}/10`,
  ];

  return (
    <main className="shell pt-5 pb-10 sm:pt-10">
      <nav className="text-caption text-ink-3">
        <Link href="/produk" className="hover:text-ink">
          {pick(lang, t.detail.back)}
        </Link>
      </nav>

      <div className="mt-4 grid gap-6 sm:mt-6 sm:gap-10 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-lg border border-line bg-surface p-5 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0">
          <p className="text-caption uppercase tracking-widest text-ink-3">{product.brand.name}</p>
          <h1 className="mt-2 text-[30px] leading-tight sm:text-[38px]">{product.name}</h1>
          {cheapest !== null ? <p className="numeral mt-3 text-[20px] sm:hidden">{formatRupiah(cheapest)}</p> : null}
          <p className="mt-3 text-[14px] text-ink-2 sm:text-[15px]">{product.description}</p>

          <dl className="mt-6 grid grid-cols-2 gap-y-3 border-t border-line pt-4 text-small sm:mt-8 sm:gap-y-4 sm:pt-5">
            {SPECS.map((label, index) => (
              <div key={label} className="contents">
                <dt className="text-ink-3">{label}</dt>
                <dd className="numeral">{specs[index]}</dd>
              </div>
            ))}
          </dl>
        </div>

        <aside>
          <div className="overflow-hidden rounded-lg border border-line bg-surface">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <p className="text-caption uppercase tracking-widest text-ink-3">{pick(lang, t.detail.compare)}</p>
              {quotes.length > 0 ? (
                <span className="rounded-pill bg-sunk px-2 py-0.5 text-caption text-ink-2">
                  {quotes.length} {pick(lang, t.detail.stores)}
                </span>
              ) : null}
            </div>

            {quotes.length === 0 ? (
              <div className="px-4 py-5">
                <p className="text-small text-ink-2">
                  {pick(lang, t.detail.noPrice)} {formatRupiah(product.priceReference)}.
                </p>
                {failures.length > 0 ? (
                  <p className="mt-2 text-caption text-ink-3">
                    {pick(lang, t.detail.tiers)}: {failures.map((f) => f.tier.toLowerCase()).join(", ")} —{" "}
                    {pick(lang, t.detail.allFailed)}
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
                        {quote.tier === "MANUAL" ? pick(lang, t.detail.adminPrice) : quote.tier.toLowerCase()} ·{" "}
                        {formatAge(quote.fetchedAt, lang)}
                      </p>
                      <a
                        href={quote.url}
                        target="_blank"
                        rel="noopener noreferrer nofollow sponsored"
                        className="rounded-pill border border-line-strong px-3 py-1.5 text-caption"
                      >
                        {pick(lang, t.detail.toStore)}
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <p className="mt-3 text-caption text-ink-3">{pick(lang, t.detail.note)}</p>
        </aside>
      </div>
    </main>
  );
}
