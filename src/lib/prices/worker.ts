import { z } from "zod";

const quoteSchema = z.object({
  storeSlug: z.string(),
  url: z.string().url(),
  price: z.number().int().nonnegative(),
  inStock: z.boolean(),
  fetchedAt: z.string().datetime(),
});

const replySchema = z.object({ quote: quoteSchema.nullable() });

export type ScrapeReply = z.infer<typeof quoteSchema>;

export class ScrapeError extends Error {
  constructor(readonly code: string) {
    super(code);
    this.name = "ScrapeError";
  }
}

/**
 * Calls the worker for one store. Mirrors docs/SCRAPER_CONTRACT.md.
 * Returns null when the store simply has nothing, throws ScrapeError otherwise.
 */
export async function scrapeStore(input: {
  baseUrl: string;
  token: string;
  productId: string;
  storeSlug: string;
  url: string;
  signal?: AbortSignal;
}): Promise<ScrapeReply | null> {
  const controller = new AbortController();
  input.signal?.addEventListener("abort", () => controller.abort(), { once: true });

  const response = await fetch(new URL("/scrape", input.baseUrl), {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${input.token}` },
    body: JSON.stringify({ productId: input.productId, storeSlug: input.storeSlug, url: input.url }),
    signal: controller.signal,
  });

  if (response.status === 403) throw new ScrapeError("SCRAPE_BAD_TOKEN");
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: { code?: string } } | null;
    throw new ScrapeError(body?.error?.code ?? "SCRAPE_FAILED");
  }

  // A body can stall too, so the read races the abort.
  const body = await Promise.race([
    response.json().catch(() => null),
    new Promise<null>((resolve) => controller.signal.addEventListener("abort", () => resolve(null), { once: true })),
  ]);
  const parsed = replySchema.safeParse(body);
  if (!parsed.success) throw new ScrapeError("SCRAPE_PARSE_FAILED");
  return parsed.data.quote;
}
