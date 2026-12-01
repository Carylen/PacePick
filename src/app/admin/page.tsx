import { requireAdmin, isApiError } from "@/lib/auth-guard";

// Halaman admin pertama: hanya membuktikan guard berlapis bekerja.
export default async function AdminPage() {
  const admin = await requireAdmin();
  if (isApiError(admin)) {
    // Middleware seharusnya sudah menangkap; ini jaring kedua.
    return <main className="p-10 text-sm">Tidak berhak membuka halaman ini.</main>;
  }

  return (
    <main className="mx-auto max-w-3xl px-5 py-16">
      <h1 className="text-2xl font-bold text-ink-950">Panel admin</h1>
      <p className="mt-2 text-sm text-ink-700">
        Masuk sebagai {admin.email}. CRUD produk, stok, harga, dan monitor job scraper
        menyusul di milestone berikutnya.
      </p>
    </main>
  );
}
