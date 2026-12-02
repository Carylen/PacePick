import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatRupiah, formatAge } from "@/lib/format";
import { getLang } from "@/lib/lang-server";
import { pick } from "@/lib/lang";
import { t } from "@/lib/dict";

export const dynamic = "force-dynamic";

export default async function Home() {
  const lang = await getLang();

  const [products, offers] = await Promise.all([
    prisma.product.findMany({
      where: { isPublished: true },
      orderBy: { updatedAt: "desc" },
      take: 5,
      select: { slug: true, name: true, priceReference: true, brand: { select: { name: true } } },
    }),
    prisma.offer.findMany({
      where: { inStock: true },
      orderBy: { fetchedAt: "desc" },
      take: 3,
      select: { price: true, fetchedAt: true, product: { select: { name: true } } },
    }),
  ]);

  const newest = products[0];
  const spread = offers.length > 1 ? Math.max(...offers.map((o) => o.price)) - Math.min(...offers.map((o) => o.price)) : 0;

  return (
    <main className="shell pt-8 pb-10 sm:pt-14">
      <section className="max-w-3xl">
        <p className="text-caption text-ink-3 sm:hidden">
          {products.length} {pick(lang, t.home.count)}
        </p>
        <h1 className="mt-2 text-[34px] leading-[1.08] tracking-tight sm:mt-0 sm:text-[56px]">
          {pick(lang, t.home.title)}
        </h1>
        <p className="mt-4 max-w-xl text-[14px] text-ink-2 sm:text-[15px]">{pick(lang, t.home.lead)}</p>

        <div className="mt-6 rounded-lg bg-tile-sage p-5 sm:hidden">
          <p className="text-[15px] text-accent-ink">{pick(lang, t.home.quizCard)}</p>
          <p className="mt-1 text-caption text-accent-ink/80">{pick(lang, t.home.quizMeta)}</p>
          <Link href="/quiz" className="mt-4 inline-flex rounded-pill bg-accent-ink px-4 py-2 text-caption text-tile-sage">
            {pick(lang, t.home.startQuiz)}
          </Link>
        </div>

        <div className="mt-7 hidden flex-wrap items-center gap-6 sm:flex">
          <Link href="/quiz" className="text-[15px] font-medium text-accent underline underline-offset-4">
            {pick(lang, t.home.startQuiz)}
          </Link>
          <Link href="/produk" className="text-[15px] text-ink-2 underline underline-offset-4 hover:text-ink">
            {pick(lang, t.home.seeCatalog)}
          </Link>
        </div>
      </section>

      {spread > 0 ? (
        <section className="mt-8 rounded-md border border-line bg-surface p-5 sm:mt-14 sm:p-6">
          <p className="text-caption uppercase tracking-widest text-ink-3">{pick(lang, t.home.spread)}</p>
          <p className="mt-2 text-[28px] leading-none sm:text-[32px]">
            <span className="numeral">{formatRupiah(spread)}</span>
          </p>
          <p className="mt-2 text-small text-ink-2">
            {pick(lang, t.home.on)} {newest?.name}
          </p>
        </section>
      ) : null}

      <section className="mt-10 sm:mt-14">
        <div className="rule flex items-baseline justify-between pt-3">
          <h2 className="text-[22px]">{pick(lang, t.home.newest)}</h2>
          <span className="numeral text-caption text-ink-3">{String(products.length).padStart(2, "0")}</span>
        </div>

        {products.length === 0 ? (
          <p className="mt-4 text-small text-ink-3">{pick(lang, t.home.empty)}</p>
        ) : (
          <ul className="mt-4 grid gap-3 sm:gap-0 sm:divide-y sm:divide-line sm:border-b sm:border-line">
            {products.map((product) => (
              <li key={product.slug} className="rounded-md border border-line bg-surface p-4 sm:flex sm:items-baseline sm:justify-between sm:gap-4 sm:rounded-none sm:border-0 sm:py-4">
                <div>
                  <p className="text-caption uppercase tracking-widest text-ink-3">{product.brand.name}</p>
                  <Link href={`/produk/${product.slug}`} className="text-[16px] sm:text-[17px]">
                    {product.name}
                  </Link>
                </div>
                <span className="numeral mt-1 block text-caption text-ink-2 sm:mt-0 sm:text-small">
                  {formatRupiah(product.priceReference)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-10 grid grid-cols-2 gap-4 border-t border-line pt-5 sm:mt-14 sm:gap-8 sm:pt-6">
        <div>
          <p className="numeral text-[28px] leading-none sm:text-[32px]">0</p>
          <p className="mt-2 text-caption text-ink-2">{pick(lang, t.home.slotFree)}</p>
        </div>
        <div className="border-l border-line pl-4 sm:pl-8">
          <p className="numeral text-[28px] leading-none sm:text-[32px]">
            {offers[0] ? formatAge(offers[0].fetchedAt, lang) : "—"}
          </p>
          <p className="mt-2 text-caption text-ink-2">{pick(lang, t.home.dataAge)}</p>
        </div>
      </section>
    </main>
  );
}
