import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatRupiah, formatAge } from "@/lib/format";
import { getLang } from "@/lib/lang-server";
import { pick } from "@/lib/lang";
import { t } from "@/lib/dict";

export const dynamic = "force-dynamic";

export default async function Watch() {
  const lang = await getLang();
  const offers = await prisma.offer.findMany({
    where: { inStock: true },
    orderBy: { price: "asc" },
    take: 20,
    select: {
      price: true,
      tier: true,
      fetchedAt: true,
      url: true,
      product: { select: { slug: true, name: true, priceReference: true } },
      store: { select: { name: true } },
    },
  });

  const cheapest = offers[0];
  const gap = cheapest ? cheapest.product.priceReference - cheapest.price : 0;

  return (
    <main className="shell pt-6 pb-10 sm:pt-10">
      <h1 className="text-[30px] sm:text-[32px]">{pick(lang, t.watch.title)}</h1>
      <p className="mt-3 max-w-xl text-small text-ink-2">{pick(lang, t.watch.lead)}</p>

      {cheapest ? (
        <div className="mt-6 rounded-lg bg-tile-sage p-5">
          <p className="text-caption uppercase tracking-widest text-accent-ink/70">
            {pick(lang, t.watch.cheapest)} {offers.length} {pick(lang, t.watch.saved)}
          </p>
          <p className="numeral mt-2 text-[26px] leading-none text-accent-ink">{formatRupiah(cheapest.price)}</p>
          <p className="mt-2 text-small text-accent-ink">
            {cheapest.product.name} · {cheapest.store.name} ·{" "}
            {gap > 0 ? `${formatRupiah(gap)} ${pick(lang, t.watch.below)}` : pick(lang, t.watch.above)}
          </p>
          <p className="mt-1 text-caption text-accent-ink/70">
            {pick(lang, t.watch.updated)} {formatAge(cheapest.fetchedAt, lang)}
          </p>
        </div>
      ) : null}

      {offers.length === 0 ? (
        <p className="mt-8 text-small text-ink-3">{pick(lang, t.watch.empty)}</p>
      ) : (
        <ul className="mt-6 divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface sm:rounded-none sm:border-x-0 sm:border-b sm:border-t-0">
          {offers.map((offer, index) => (
            <li key={`${offer.product.slug}-${index}`} className="px-4 py-4">
              <div className="flex items-baseline justify-between gap-3">
                <Link href={`/produk/${offer.product.slug}`} className="text-[16px]">
                  {offer.product.name}
                </Link>
                <p className="numeral shrink-0 text-small">{formatRupiah(offer.price)}</p>
              </div>
              <div className="mt-1 flex items-center justify-between gap-3">
                <p className="text-caption text-ink-3">
                  {offer.store.name} · {offer.tier.toLowerCase()} · {formatAge(offer.fetchedAt, lang)}
                </p>
                <a
                  href={offer.url}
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
    </main>
  );
}
