"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { QUESTIONS, HEADINGS, isComplete, type Answers, type QuestionKey } from "@/lib/questions";
import { t } from "@/lib/dict";
import { pick, type Lang } from "@/lib/lang";

export default function QuizForm({ lang }: { lang: Lang }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const question = QUESTIONS[step]!;
  const total = QUESTIONS.length;
  const chosen = answers[question.key];

  async function send(filled: Answers) {
    if (!isComplete(filled)) return setError(pick(lang, t.quiz.missing));

    setBusy(true);
    setError(null);
    const response = await fetch("/api/quiz", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(filled),
    }).catch(() => null);

    if (!response) {
      setBusy(false);
      return setError(pick(lang, t.quiz.network));
    }

    const data = (await response.json()) as { resultId?: string };
    if (!response.ok || !data.resultId) {
      setBusy(false);
      return setError(pick(lang, t.quiz.failed));
    }
    router.push(`/hasil/${data.resultId}`);
  }

  function next() {
    if (chosen === undefined) return setError(pick(lang, t.quiz.pickOne));
    setError(null);
    if (step + 1 < total) return setStep(step + 1);
    void send(answers);
  }

  return (
    <div>
      <div className="flex items-center justify-between text-caption text-ink-3">
        <span>
          {pick(lang, t.quiz.of)} {step + 1} {pick(lang, t.quiz.from)} {total}
        </span>
        <span className="numeral">{String(step + 1).padStart(2, "0")}</span>
      </div>
      <div className="mt-2 h-px w-full bg-line">
        <div className="h-px bg-ink transition-all" style={{ width: `${((step + 1) / total) * 100}%` }} />
      </div>

      <fieldset className="mt-8">
        <legend className="text-[26px] leading-snug">{pick(lang, HEADINGS[step]!)}</legend>
        <div className="mt-5 divide-y divide-line border-y border-line">
          {question.options.map((option) => (
            <label
              key={String(option.value)}
              className={`flex cursor-pointer items-center gap-3 px-1 py-4 text-[15px] ${
                chosen === option.value ? "text-ink" : "text-ink-2 hover:text-ink"
              }`}
            >
              <input
                type="radio"
                name={question.key}
                checked={chosen === option.value}
                onChange={() => {
                  setError(null);
                  setAnswers((prev) => ({ ...prev, [question.key]: option.value }));
                }}
                className="size-3.5 accent-[var(--color-ink)]"
              />
              {option[lang]}
            </label>
          ))}
        </div>
      </fieldset>

      {error ? (
        <p role="alert" className="mt-4 text-small text-danger">
          {error}
        </p>
      ) : null}

      <div className="mt-7 flex items-center gap-6">
        {step > 0 ? (
          <button type="button" onClick={() => setStep(step - 1)} className="text-small text-ink-2 underline underline-offset-4">
            {pick(lang, t.quiz.back)}
          </button>
        ) : null}
        <button
          type="button"
          onClick={next}
          disabled={busy}
          className="rounded-pill bg-ink px-5 py-2.5 text-small text-surface disabled:opacity-60"
        >
          {busy ? pick(lang, t.quiz.calculating) : pick(lang, (step + 1 === total ? t.quiz.seeResult : t.quiz.next))}
        </button>
      </div>
    </div>
  );
}
