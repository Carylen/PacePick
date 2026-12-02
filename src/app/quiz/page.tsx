import QuizForm from "./QuizForm";
import { getLang } from "@/lib/lang-server";
import { pick } from "@/lib/lang";
import { t } from "@/lib/dict";

export default async function QuizPage() {
  const lang = await getLang();
  return (
    <main className="shell max-w-2xl pt-6 pb-10 sm:pt-12">
      <p className="text-caption uppercase tracking-widest text-ink-3">{pick(lang, t.quiz.eyebrow)}</p>
      <h1 className="mt-3 text-[30px] leading-tight sm:text-[34px]">{pick(lang, t.quiz.title)}</h1>
      <div className="mt-7 rounded-lg border border-line bg-surface p-5 sm:mt-9 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0">
        <QuizForm lang={lang} />
      </div>
    </main>
  );
}
