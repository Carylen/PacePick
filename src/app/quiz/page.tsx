import QuizForm from "./QuizForm";

export default function QuizPage() {
  return (
    <main className="shell max-w-2xl pt-12 pb-10">
      <p className="text-caption uppercase tracking-widest text-ink-3">Quiz · 5 pertanyaan</p>
      <h1 className="mt-3 text-[34px] leading-tight">Biar kami yang pilihkan.</h1>
      <div className="mt-9">
        <QuizForm />
      </div>
    </main>
  );
}
