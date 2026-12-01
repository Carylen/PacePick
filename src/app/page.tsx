import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatRupiah } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function Beranda() {
  // Query ringan dulu: kerangka terbukti bicara ke DB sejak awal.
  const products = await prisma.product
    .findMany({
      where: { isPublished: true },
      orderBy: { updatedAt: "desc" },
      take: 6,
      select: { slug: true, name: true, priceReference: true },
    })
    .catch(() => []);

  return (
    <main className="mx-auto max-w-5xl px-5 py-16">
      <p className="text-xs font-semibold uppercase tracking-widest text-ink-400">
        Pacepick
      </p>
      <h1 className="mt-4 max-w-2xl text-4xl font-bold leading-tight text-ink-950">
        Cari sepatu lari yang cocok, bukan yang paling ramai dibeli.
      </h1>
      <p className="mt-4 max-w-xl text-ink-700">
        Lima pertanyaan soal medan, jarak, ritme, pronasi, dan budget. Hasilnya
        sepatu terurut skor kecocokan, lengkap dengan perbandingan harga antar toko
        dan umur datanya.
      </p>

      <div className="mt-8 flex gap-3">
        <Link
          href="/quiz"
          className="rounded-full bg-accent-500 px-6 py-3 text-sm font-semibold text-white hover:bg-accent-600"
        >
          Mulai quiz
        </Link>
        <Link
          href="/produk"
          className="rounded-full border border-ink-200 px-6 py-3 text-sm font-semibold text-ink-900"
        >
          Lihat katalog
        </Link>
      </div>

      <section className="mt-16">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-ink-400">
          Terbaru
        </h2>
        {products.length === 0 ? (
          <p className="mt-3 text-sm text-ink-400">
            Belum ada produk terbit. Tambahkan lewat panel admin.
          </p>
        ) : (
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <li key={product.slug} className="rounded-card border border-ink-200 bg-white p-4">
                <Link href={`/produk/${product.slug}`} className="font-semibold text-ink-950">
                  {product.name}
                </Link>
                <p className="mt-1 text-sm text-ink-400">{formatRupiah(product.priceReference)}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
