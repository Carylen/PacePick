"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "./actions";

const initial: LoginState = {};

export default function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  const [state, action, pending] = useActionState(loginAction, initial);

  return (
    <form action={action} className="mt-8 space-y-5">
      <input type="hidden" name="callbackUrl" value={state.callbackUrl ?? callbackUrl} />
      <label className="block">
        <span className="text-caption uppercase tracking-widest text-ink-3">Email</span>
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          className="mt-1.5 w-full border-b border-line-strong bg-transparent py-2 text-[15px] outline-none focus:border-ink"
        />
      </label>
      <label className="block">
        <span className="text-caption uppercase tracking-widest text-ink-3">Kata sandi</span>
        <input
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="current-password"
          className="mt-1.5 w-full border-b border-line-strong bg-transparent py-2 text-[15px] outline-none focus:border-ink"
        />
      </label>
      {state.error ? (
        <p role="alert" className="text-small text-danger">
          {state.error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="rounded-pill bg-ink px-5 py-2.5 text-small text-surface disabled:opacity-60"
      >
        {pending ? "Memeriksa…" : "Masuk"}
      </button>
    </form>
  );
}
