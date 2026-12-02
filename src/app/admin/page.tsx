import Link from "next/link";
import { requireAdmin, isApiError } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { formatRupiah, formatUmur } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const admin = await requireAdmin();
  if (isApiError(admin)) {
    return <main className="shell pt-16 text-small">Tidak berhak membuka halaman ini.</main>;
  }

  const [products, offers] = await Promise.all([
    prisma.product.findMany({
      orderBy: { updatedAt: "desc" },
      take: 20,
      select: { slug: true, name: true, isPublished: true, priceReference: true },
    }),
    prisma.offer.findMany({
      orderBy: { fetchedAt: "desc" },
      take: 10,
      select: { price: true, tier: true, fetchedAt: true, product: { select: { name: true } }, store: { select: { name: true } } },
    }),
  ]);

  return (
    <main className="shell pt-10 pb-10">
      <p className="text-caption uppercase tracking-widest text-ink-3">Admin</p>
      <h1 className="mt-3 text-[32px] leading-tight">Panel</h1>
      <p className="mt-2 text-small text-ink-2">Masuk sebagai {admin.email}</p>

      <section className="mt-10">
        <div className="rule flex items-baseline justify-between pt-3">
          <h2 className="text-[20px]">Produk</h2>
          <span className="numeral text-caption text-ink-3">{String(products.length).padStart(2, "0")}</span>
        </div>
        {products.length === 0 ? (
          <p className="mt-3 text-small text-ink-3">Belum ada produk.</p>
        ) : (
          <ul className="mt-3 divide-y divide-line border-b border-line text-small">
            {products.map((product) => (
              <li key={product.slug} className="flex items-baseline justify-between gap-4 py-3">
                <Link href={`/produk/${product.slug}`} className="hover:underline">
                  {product.name}
                </Link>
                <span className="flex shrink-0 items-center gap-3 text-caption text-ink-3">
                  <span className="numeral">{formatRupiah(product.priceReference)}</span>
                  <span className={product.isPublished ? "text-accent" : "text-warning"}>
                    {product.isPublished ? "terbit" : "draf"}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-10">
        <div className="rule flex items-baseline justify-between pt-3">
          <h2 className="text-[20px]">Harga terakhir tersimpan</h2>
          <span className="text-caption text-ink-3">tier manual</span>
        </div>
        {offers.length === 0 ? (
          <p className="mt-3 text-small text-ink-3">Belum ada harga.</p>
        ) : (
          <ul className="mt-3 divide-y divide-line border-b border-line text-small">
            {offers.map((offer, index) => (
              <li key={`${offer.product.name}-${index}`} className="flex items-baseline justify-between gap-4 py-3">
                <span>
                  {offer.product.name} <span className="text-caption text-ink-3">· {offer.store.name}</span>
                </span>
                <span className="flex shrink-0 items-center gap-3 text-caption text-ink-3">
                  <span className="numeral text-ink-2">{formatRupiah(offer.price)}</span>
                  {formatUmur(offer.fetchedAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="mt-10 text-caption text-ink-3">
        CRUD produk, edit harga, bobot quiz, dan monitor job scraper menyusul lewat /api/admin.
      </p>
    </main>
  );
}
