import LoginForm from "./LoginForm";
import { getLang } from "@/lib/lang-server";
import { pick } from "@/lib/lang";
import { t } from "@/lib/dict";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string }> }) {
  const lang = await getLang();
  const { callbackUrl } = await searchParams;
  const target = callbackUrl?.startsWith("/") ? callbackUrl : "/";

  return (
    <main className="shell max-w-md pt-16 pb-10">
      <p className="text-caption uppercase tracking-widest text-ink-3">{pick(lang, t.login.eyebrow)}</p>
      <h1 className="mt-3 text-[32px] leading-tight">{pick(lang, t.login.title)}</h1>
      <p className="mt-3 text-small text-ink-2">{pick(lang, t.login.lead)}</p>
      <LoginForm callbackUrl={target} lang={lang} />
    </main>
  );
}
