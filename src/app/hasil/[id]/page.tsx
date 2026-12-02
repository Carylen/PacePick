import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatRupiah } from "@/lib/format";

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;

export default async function Hasil({ params }: { params: Params }) {
  const { id } = await params;

  const result = await prisma.quizResult.findUnique({
    where: { publicId: id },
    include: {
      scores: {
        orderBy: { score: "desc" },
        take: 5,
        include: {
          product: {
            select: { slug: true, name: true, priceReference: true, brand: { select: { name: true } } },
          },
        },
      },
    },
  });
  if (!result) notFound();

  const teratas = result.scores[0];

  return (
    <main className="shell pt-6 pb-10 sm:pt-10">
      <p className="text-caption uppercase tracking-widest text-ink-3">Hasil quiz</p>
      <h1 className="mt-3 max-w-2xl text-[28px] leading-tight sm:text-[34px]">
        {teratas ? `Kecocokan tertinggi: ${teratas.product.name}.` : "Belum ada produk yang cocok."}
      </h1>
      <p className="mt-3 text-small text-ink-2">
        Diurutkan dari skor kecocokan jawabanmu. Skor bukan iklan — tidak ada slot yang dibayar toko.
      </p>

      {result.scores.length === 0 ? (
        <p className="mt-8 text-small text-ink-3">Katalog masih kosong. Coba lagi setelah produk ditambahkan.</p>
      ) : (
        <ol className="mt-6 divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface sm:mt-9 sm:rounded-none sm:border-x-0 sm:border-b sm:border-t-0">
          {result.scores.map((row, index) => (
            <li key={row.id} className="flex items-baseline justify-between gap-3 px-4 py-4">
              <div className="flex items-baseline gap-3">
                <span className="numeral w-5 text-caption text-ink-3">{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <p className="text-caption uppercase tracking-widest text-ink-3">{row.product.brand.name}</p>
                  <Link href={`/produk/${row.product.slug}`} className="text-[16px] sm:text-[17px]">
                    {row.product.name}
                  </Link>
                </div>
              </div>
              <div className="shrink-0 text-right">
                <p className="numeral text-small">{row.score}</p>
                <p className="numeral text-caption text-ink-3">{formatRupiah(row.product.priceReference)}</p>
              </div>
            </li>
          ))}
        </ol>
      )}

      <div className="mt-7 flex gap-5 text-small">
        <Link href="/quiz" className="text-accent underline underline-offset-4">
          Ulangi quiz
        </Link>
        <Link href="/produk" className="text-ink-2 underline underline-offset-4">
          Buka katalog
        </Link>
      </div>
    </main>
  );
}
