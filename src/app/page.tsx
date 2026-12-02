import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatRupiah, formatUmur } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function Beranda() {
  const [products, offers] = await Promise.all([
    prisma.product
      .findMany({
        where: { isPublished: true },
        orderBy: { updatedAt: "desc" },
        take: 5,
        select: { slug: true, name: true, priceReference: true, brand: { select: { name: true } } },
      })
      .catch(() => []),
    prisma.offer
      .findMany({
        where: { inStock: true },
        orderBy: { fetchedAt: "desc" },
        take: 3,
        select: { price: true, fetchedAt: true, product: { select: { slug: true, name: true } } },
      })
      .catch(() => []),
  ]);

  const sebaran = offers.length > 1 ? Math.max(...offers.map((o) => o.price)) - Math.min(...offers.map((o) => o.price)) : 0;

  return (
    <main className="shell pt-14 pb-10">
      <section className="max-w-3xl">
        <h1 className="text-[42px] leading-[1.06] tracking-tight sm:text-[56px]">
          Sepatu lari, dipilih dengan data.
        </h1>
        <p className="mt-5 max-w-xl text-ink-2">
          Lima pertanyaan soal medan, jarak, ritme, pronasi, dan budget. Hasilnya sepatu terurut
          skor kecocokan — bukan daftar yang dibayar toko.
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-6">
          <Link href="/quiz" className="text-[15px] font-medium text-accent underline underline-offset-4">
            Mulai quiz
          </Link>
          <Link href="/produk" className="text-[15px] text-ink-2 underline underline-offset-4 hover:text-ink">
            Lihat katalog
          </Link>
        </div>
        <p className="numeral mt-6 text-caption text-ink-3">
          {products.length} produk terbit · {offers.length} harga terpantau · diperbarui berkala
        </p>
      </section>

      {sebaran > 0 ? (
        <section className="mt-14 rounded-md border border-line bg-surface p-6">
          <p className="text-caption uppercase tracking-widest text-ink-3">Selisih harga terbesar</p>
          <p className="mt-2 text-[32px] leading-none">
            <span className="numeral">{formatRupiah(sebaran)}</span>
          </p>
          <p className="mt-2 text-small text-ink-2">
            pada {offers[0]?.product.name} · {formatUmur(offers[0]?.fetchedAt ?? new Date())}
          </p>
        </section>
      ) : null}

      <section className="mt-14">
        <div className="rule flex items-baseline justify-between pt-3">
          <h2 className="text-[22px]">Terbaru</h2>
          <span className="numeral text-caption text-ink-3">{String(products.length).padStart(2, "0")}</span>
        </div>
        {products.length === 0 ? (
          <p className="mt-4 text-small text-ink-3">Belum ada produk terbit. Tambahkan lewat panel admin.</p>
        ) : (
          <ul className="mt-4 divide-y divide-line border-b border-line">
            {products.map((product) => (
              <li key={product.slug} className="flex items-baseline justify-between gap-4 py-4">
                <div>
                  <p className="text-caption uppercase tracking-widest text-ink-3">{product.brand.name}</p>
                  <Link href={`/produk/${product.slug}`} className="text-[17px] hover:underline">
                    {product.name}
                  </Link>
                </div>
                <span className="numeral shrink-0 text-small text-ink-2">{formatRupiah(product.priceReference)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-14 grid gap-8 border-t border-line pt-6 sm:grid-cols-2">
        <div>
          <p className="text-[32px] leading-none numeral">0</p>
          <p className="mt-2 text-small text-ink-2">slot rekomendasi yang dibayar toko</p>
        </div>
        <div className="sm:border-l sm:border-line sm:pl-8">
          <p className="text-[32px] leading-none numeral">
            {offers[0] ? formatUmur(offers[0].fetchedAt) : "—"}
          </p>
          <p className="mt-2 text-small text-ink-2">umur data harga terakhir</p>
        </div>
      </section>
    </main>
  );
}
