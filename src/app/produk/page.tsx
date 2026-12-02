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
    <main className="shell pt-10 pb-10">
      <div className="rule flex items-baseline justify-between pt-3">
        <h1 className="text-[32px]">Katalog</h1>
        <span className="numeral text-caption text-ink-3">{String(products.length).padStart(2, "0")}</span>
      </div>
      <p className="mt-3 max-w-xl text-small text-ink-2">
        Diurutkan dari harga acuan terendah. Harga acuan bukan janji — bandingkan di halaman detail.
      </p>

      {products.length === 0 ? (
        <p className="mt-8 text-small text-ink-3">Belum ada produk terbit.</p>
      ) : (
        <ul className="mt-6 divide-y divide-line border-b border-line">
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
    </main>
  );
}
