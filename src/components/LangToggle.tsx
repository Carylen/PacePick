"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { switchLang } from "@/app/lang-actions";
import type { Lang } from "@/lib/lang";

export default function LangToggle({ lang }: { lang: Lang }) {
  const router = useRouter();
  const [pending, start] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      className="text-caption text-ink-2 underline underline-offset-4 disabled:opacity-50"
      aria-label={lang === "id" ? "Switch to English" : "Ganti ke bahasa Indonesia"}
      onClick={() => start(async () => {
        await switchLang();
        router.refresh();
      })}
    >
      {lang === "id" ? "EN" : "ID"}
    </button>
  );
}
