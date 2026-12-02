"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "./actions";
import { t } from "@/lib/dict";
import { pick, type Lang } from "@/lib/lang";

const initial: LoginState = {};

export default function LoginForm({ callbackUrl, lang }: { callbackUrl: string; lang: Lang }) {
  const [state, action, pending] = useActionState(loginAction, initial);
  const field = "mt-1.5 w-full border-b border-line-strong bg-transparent py-2 text-[15px] outline-none focus:border-ink";

  return (
    <form action={action} className="mt-8 space-y-5">
      <input type="hidden" name="callbackUrl" value={state.callbackUrl ?? callbackUrl} />
      <input type="hidden" name="lang" value={lang} />
      <label className="block">
        <span className="text-caption uppercase tracking-widest text-ink-3">{pick(lang, t.login.email)}</span>
        <input name="email" type="email" required autoComplete="email" className={field} />
      </label>
      <label className="block">
        <span className="text-caption uppercase tracking-widest text-ink-3">{pick(lang, t.login.password)}</span>
        <input name="password" type="password" required minLength={8} autoComplete="current-password" className={field} />
      </label>
      {state.error ? (
        <p role="alert" className="text-small text-danger">
          {state.error}
        </p>
      ) : null}
      <button type="submit" disabled={pending} className="rounded-pill bg-ink px-5 py-2.5 text-small text-surface disabled:opacity-60">
        {pending ? pick(lang, t.login.checking) : pick(lang, t.login.submit)}
      </button>
    </form>
  );
}
