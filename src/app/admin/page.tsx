import Link from "next/link";
import { requireAdmin, isApiError } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { formatRupiah, formatAge } from "@/lib/format";
import { getLang } from "@/lib/lang-server";
import { pick } from "@/lib/lang";
import { t } from "@/lib/dict";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const lang = await getLang();
  const admin = await requireAdmin();
  if (isApiError(admin)) return <main className="shell pt-16 text-small">{pick(lang, t.admin.denied)}</main>;

  const [products, offers] = await Promise.all([
    prisma.product.findMany({
      orderBy: { updatedAt: "desc" },
      take: 20,
      select: { slug: true, name: true, isPublished: true, priceReference: true },
    }),
    prisma.offer.findMany({
      orderBy: { fetchedAt: "desc" },
      take: 10,
      select: { price: true, fetchedAt: true, product: { select: { name: true } }, store: { select: { name: true } } },
    }),
  ]);

  return (
    <main className="shell pt-10 pb-10">
      <p className="text-caption uppercase tracking-widest text-ink-3">{pick(lang, t.admin.eyebrow)}</p>
      <h1 className="mt-3 text-[32px] leading-tight">{pick(lang, t.admin.title)}</h1>
      <p className="mt-2 text-small text-ink-2">
        {pick(lang, t.admin.as)} {admin.email}
      </p>

      <section className="mt-10">
        <div className="rule flex items-baseline justify-between pt-3">
          <h2 className="text-[20px]">{pick(lang, t.admin.products)}</h2>
          <span className="numeral text-caption text-ink-3">{String(products.length).padStart(2, "0")}</span>
        </div>
        <ul className="mt-3 divide-y divide-line border-b border-line text-small">
          {products.map((product) => (
            <li key={product.slug} className="flex items-baseline justify-between gap-4 py-3">
              <Link href={`/produk/${product.slug}`} className="hover:underline">
                {product.name}
              </Link>
              <span className="flex shrink-0 items-center gap-3 text-caption text-ink-3">
                <span className="numeral">{formatRupiah(product.priceReference)}</span>
                <span className={product.isPublished ? "text-accent" : "text-warning"}>
                  {pick(lang, (product.isPublished ? t.admin.published : t.admin.draft))}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10">
        <div className="rule flex items-baseline justify-between pt-3">
          <h2 className="text-[20px]">{pick(lang, t.admin.prices)}</h2>
          <span className="text-caption text-ink-3">{pick(lang, t.admin.manualTier)}</span>
        </div>
        <ul className="mt-3 divide-y divide-line border-b border-line text-small">
          {offers.map((offer, index) => (
            <li key={`${offer.product.name}-${index}`} className="flex items-baseline justify-between gap-4 py-3">
              <span>
                {offer.product.name} <span className="text-caption text-ink-3">· {offer.store.name}</span>
              </span>
              <span className="flex shrink-0 items-center gap-3 text-caption text-ink-3">
                <span className="numeral text-ink-2">{formatRupiah(offer.price)}</span>
                {formatAge(offer.fetchedAt, lang)}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
