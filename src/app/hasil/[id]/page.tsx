import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatRupiah } from "@/lib/format";
import { getLang } from "@/lib/lang-server";
import { pick } from "@/lib/lang";
import { t } from "@/lib/dict";

export const dynamic = "force-dynamic";

export default async function ResultPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lang = await getLang();

  const result = await prisma.quizResult.findUnique({
    where: { publicId: id },
    include: {
      scores: {
        orderBy: { score: "desc" },
        take: 5,
        include: {
          product: { select: { slug: true, name: true, priceReference: true, brand: { select: { name: true } } } },
        },
      },
    },
  });
  if (!result) notFound();

  const top = result.scores[0];

  return (
    <main className="shell pt-6 pb-10 sm:pt-10">
      <p className="text-caption uppercase tracking-widest text-ink-3">{pick(lang, t.result.eyebrow)}</p>
      <h1 className="mt-3 max-w-2xl text-[28px] leading-tight sm:text-[34px]">
        {top ? `${pick(lang, t.result.top)} ${top.product.name}.` : pick(lang, t.result.none)}
      </h1>
      <p className="mt-3 text-small text-ink-2">{pick(lang, t.result.lead)}</p>

      {result.scores.length === 0 ? (
        <p className="mt-8 text-small text-ink-3">{pick(lang, t.result.empty)}</p>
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
          {pick(lang, t.result.retry)}
        </Link>
        <Link href="/produk" className="text-ink-2 underline underline-offset-4">
          {pick(lang, t.result.catalog)}
        </Link>
      </div>
    </main>
  );
}
