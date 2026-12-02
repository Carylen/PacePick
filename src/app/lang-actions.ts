"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { LANG_COOKIE, type Lang } from "@/lib/lang";
import { getLang } from "@/lib/lang-server";

export async function switchLang() {
  const next: Lang = (await getLang()) === "id" ? "en" : "id";
  const store = await cookies();
  store.set(LANG_COOKIE, next, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  // The layout is dynamic, so revalidate is not enough on its own.
  revalidatePath("/", "layout");
}
