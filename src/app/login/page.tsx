import LoginForm from "./LoginForm";

type SearchParams = Promise<{ callbackUrl?: string }>;

export default async function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  const { callbackUrl } = await searchParams;
  const target = callbackUrl?.startsWith("/") ? callbackUrl : "/";

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-5">
      <h1 className="text-2xl font-bold text-ink-950">Masuk ke Pacepick</h1>
      <p className="mt-2 text-sm text-ink-700">
        Dibutuhkan untuk pantauan harga, sepatuku, dan panel admin.
      </p>
      <LoginForm callbackUrl={target} />
    </main>
  );
}
