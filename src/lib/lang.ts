export const LANG_COOKIE = "pacepick_lang";
export type Lang = "id" | "en";

/** Picks a translation from an `[id, en]` pair. Safe in client components. */
export function pick<T>(lang: Lang, pair: readonly [T, T]): T {
  return lang === "en" ? pair[1] : pair[0];
}
