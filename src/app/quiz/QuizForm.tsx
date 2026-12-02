"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { QUESTIONS, isComplete, type Answers, type QuestionKey } from "@/lib/questions";

export default function QuizForm() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const question = QUESTIONS[step]!;
  const total = QUESTIONS.length;

  function choose(key: QuestionKey, value: string | number) {
    setError(null);
    setAnswers((prev) => ({ ...prev, [key]: value }));
  }

  async function kirim(filled: Answers) {
    if (!isComplete(filled)) {
      setError("Masih ada pertanyaan yang belum dijawab.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/quiz", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(filled),
      });
      const data = (await response.json()) as { resultId?: string; error?: { message: string } };
      if (!response.ok || !data.resultId) {
        setError(data.error?.message ?? "Gagal menyimpan jawaban.");
        return;
      }
      router.push(`/hasil/${data.resultId}`);
    } catch {
      setError("Jaringan bermasalah. Coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  function maju() {
    const filled = answers[question.key];
    if (filled === undefined) {
      setError("Pilih satu jawaban dulu.");
      return;
    }
    if (step + 1 < total) {
      setStep(step + 1);
      return;
    }
    void kirim(answers);
  }

  return (
    <div>
      <div className="flex items-center justify-between text-caption text-ink-3">
        <span>
          Pertanyaan {step + 1} dari {total}
        </span>
        <span className="numeral">{String(step + 1).padStart(2, "0")}</span>
      </div>
      <div className="mt-2 h-px w-full bg-line">
        <div className="h-px bg-ink transition-all" style={{ width: `${((step + 1) / total) * 100}%` }} />
      </div>

      <fieldset className="mt-8">
        <legend className="text-[26px] leading-snug">{question.label}</legend>
        <div className="mt-5 divide-y divide-line border-y border-line">
          {question.options.map((option) => {
            const active = answers[question.key] === option.value;
            return (
              <label
                key={String(option.value)}
                className={`flex cursor-pointer items-center gap-3 px-1 py-4 text-[15px] ${
                  active ? "text-ink" : "text-ink-2 hover:text-ink"
                }`}
              >
                <input
                  type="radio"
                  name={question.key}
                  value={String(option.value)}
                  checked={active}
                  onChange={() => choose(question.key, option.value)}
                  className="size-3.5 accent-[var(--color-ink)]"
                />
                {option.label}
              </label>
            );
          })}
        </div>
      </fieldset>

      {error ? (
        <p role="alert" className="mt-4 text-small text-danger">
          {error}
        </p>
      ) : null}

      <div className="mt-7 flex items-center gap-6">
        {step > 0 ? (
          <button
            type="button"
            onClick={() => setStep(step - 1)}
            className="text-small text-ink-2 underline underline-offset-4"
          >
            Kembali
          </button>
        ) : null}
        <button
          type="button"
          onClick={maju}
          disabled={busy}
          className="rounded-pill bg-ink px-5 py-2.5 text-small text-surface disabled:opacity-60"
        >
          {busy ? "Menghitung…" : step + 1 === total ? "Lihat hasil" : "Lanjut"}
        </button>
      </div>
    </div>
  );
}
