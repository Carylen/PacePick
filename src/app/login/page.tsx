import LoginForm from "./LoginForm";

type SearchParams = Promise<{ callbackUrl?: string }>;

export default async function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  const { callbackUrl } = await searchParams;
  const target = callbackUrl?.startsWith("/") ? callbackUrl : "/";

  return (
    <main className="shell max-w-md pt-16 pb-10">
      <p className="text-caption uppercase tracking-widest text-ink-3">Masuk</p>
      <h1 className="mt-3 text-[32px] leading-tight">Panel Pacepick</h1>
      <p className="mt-3 text-small text-ink-2">
        Dibutuhkan untuk pantauan harga, sepatuku, dan panel admin.
      </p>
      <LoginForm callbackUrl={target} />
    </main>
  );
}
