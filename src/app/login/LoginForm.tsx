"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "./actions";

const initial: LoginState = {};

export default function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  const [state, action, pending] = useActionState(loginAction, initial);

  return (
    <form action={action} className="mt-6 space-y-4">
      <input type="hidden" name="callbackUrl" value={state.callbackUrl ?? callbackUrl} />
      <label className="block">
        <span className="text-sm font-medium text-ink-700">Email</span>
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          className="mt-1 w-full rounded-lg border border-ink-200 bg-white px-4 py-3 text-sm outline-none focus:border-accent-500"
        />
      </label>
      <label className="block">
        <span className="text-sm font-medium text-ink-700">Kata sandi</span>
        <input
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="current-password"
          className="mt-1 w-full rounded-lg border border-ink-200 bg-white px-4 py-3 text-sm outline-none focus:border-accent-500"
        />
      </label>
      {state.error ? (
        <p role="alert" className="text-sm text-accent-600">
          {state.error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-accent-500 py-3 text-sm font-semibold text-white hover:bg-accent-600 disabled:opacity-60"
      >
        {pending ? "Memeriksa…" : "Masuk"}
      </button>
    </form>
  );
}
