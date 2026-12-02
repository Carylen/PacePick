const rupiah = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });

export const formatRupiah = (value: number) => rupiah.format(Math.round(value));

// Data age is shown instead of a "fresh" claim.
export function formatAge(fetchedAt: Date, lang: "id" | "en" = "id") {
  const minutes = Math.floor((Date.now() - fetchedAt.getTime()) / 60_000);
  if (minutes < 1) return lang === "id" ? "baru saja" : "just now";
  if (minutes < 60) return lang === "id" ? `${minutes} menit lalu` : `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return lang === "id" ? `${hours} jam lalu` : `${hours} h ago`;
  return lang === "id" ? `${Math.floor(hours / 24)} hari lalu` : `${Math.floor(hours / 24)} d ago`;
}
