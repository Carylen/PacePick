import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pacepick",
  description: "Sepatu lari yang cocok dengan medan, ritme, dan budget kamu.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  );
}
