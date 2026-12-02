import { cookies } from "next/headers";
import { LANG_COOKIE, type Lang } from "@/lib/lang";

// Server-only: reads the language cookie. Client components receive `lang` as a prop.
export async function getLang(): Promise<Lang> {
  const store = await cookies();
  return store.get(LANG_COOKIE)?.value === "en" ? "en" : "id";
}
