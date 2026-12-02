import { chromium, type Browser } from "playwright";

// One browser for the whole process. Launching per request would cost ~300ms and a
// fresh process each time, which is the main leak risk in a worker like this.
let browserPromise: Promise<Browser> | null = null;
let pagesInUse = 0;

const MAX_PAGES = 4;

const getBrowser = () => {
  // Reuse across requests; a crashed browser is relaunched on the next call.
  browserPromise ??= chromium.launch().then((browser) => {
    browser.on("disconnected", () => {
      browserPromise = null;
    });
    return browser;
  });
  return browserPromise;
};

/**
 * Runs `work` in a fresh context so cookies never leak between stores.
 * Contexts are closed in `finally`, which is what keeps memory flat.
 */
export async function withPage<T>(work: (page: import("playwright").Page) => Promise<T>): Promise<T> {
  while (pagesInUse >= MAX_PAGES) await new Promise((resolve) => setTimeout(resolve, 50));

  const browser = await getBrowser();
  const context = await browser.newContext({
    userAgent:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36",
    viewport: { width: 1280, height: 900 },
    locale: "id-ID",
  });

  pagesInUse += 1;
  try {
    const page = await context.newPage();
    return await work(page);
  } finally {
    pagesInUse -= 1;
    await context.close().catch(() => undefined);
  }
}

export async function closeBrowser() {
  const pending = browserPromise;
  browserPromise = null;
  const browser = await pending?.catch(() => null);
  await browser?.close().catch(() => undefined);
}
