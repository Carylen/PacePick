import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatRupiah } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function Katalog() {
  const products = await prisma.product
    .findMany({
      where: { isPublished: true },
      orderBy: [{ priceReference: "asc" }],
      select: { slug: true, name: true, priceReference: true, brand: { select: { name: true } } },
    })
    .catch(() => []);

  return (
    <main className="shell pt-6 pb-10 sm:pt-10">
      <div className="rule flex items-baseline justify-between pt-3">
        <h1 className="text-[30px] sm:text-[32px]">Katalog</h1>
        <span className="numeral text-caption text-ink-3">{String(products.length).padStart(2, "0")}</span>
      </div>
      <p className="mt-3 max-w-xl text-small text-ink-2">
        Diurutkan dari harga acuan terendah. Harga acuan bukan janji — bandingkan di halaman detail.
      </p>

      {products.length === 0 ? (
        <p className="mt-8 text-small text-ink-3">Belum ada produk terbit.</p>
      ) : (
        <ul className="mt-5 grid gap-3 sm:mt-6 sm:gap-0 sm:divide-y sm:divide-line sm:border-b sm:border-line">
          {products.map((product) => (
            <li
              key={product.slug}
              className="rounded-md border border-line bg-surface p-4 sm:flex sm:items-baseline sm:justify-between sm:gap-4 sm:rounded-none sm:border-0 sm:border-b-0 sm:py-4"
            >
              <div>
                <p className="text-caption uppercase tracking-widest text-ink-3">{product.brand.name}</p>
                <Link href={`/produk/${product.slug}`} className="text-[16px] sm:text-[17px]">
                  {product.name}
                </Link>
              </div>
              <span className="numeral mt-1 block text-caption text-ink-2 sm:mt-0 sm:shrink-0 sm:text-small">
                {formatRupiah(product.priceReference)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
