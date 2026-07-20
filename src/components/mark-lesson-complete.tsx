"use client";

import { useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

type Quiz = { questions: { question: string; options: string[]; correctOption: number; explanation: string; topic: string }[] };

export function MarkLessonComplete({ courseId, lessonIndex, completed, requiresQuiz }: { courseId: string; lessonIndex: number; completed: boolean; requiresQuiz: boolean }) {
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(completed);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const allAnswered = quiz?.questions.every((_, index) => answers[index] !== undefined) ?? false;

  async function requestQuiz() {
    setSaving(true);
    setError(null);
    try {
      const response = await fetch(`/api/course/${courseId}/lesson/${lessonIndex}/quiz`, { method: "POST" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not prepare your quiz.");
      setQuiz(data);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not prepare your quiz.");
    } finally { setSaving(false); }
  }

  async function markComplete() {
    setSaving(true);
    setError(null);
    try {
      const response = await fetch(`/api/course/${courseId}/progress`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lessonIndex }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save lesson progress.");
      setDone(true);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save lesson progress.");
    } finally { setSaving(false); }
  }

  async function submitQuiz() {
    if (!quiz || !allAnswered) return;
    setSaving(true);
    setError(null);
    try {
      const response = await fetch(`/api/course/${courseId}/lesson/${lessonIndex}/quiz/submit`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ answers: quiz.questions.map((_, index) => answers[index]) }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save your quiz.");
      setDone(true);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save your quiz.");
    } finally { setSaving(false); }
  }

  if (done) return <div className="mt-10 border-t border-zinc-800 pt-8"><div className="flex justify-end"><Button disabled><Check className="h-4 w-4" />Lesson completed</Button></div></div>;
  return <div className="mt-10 border-t border-zinc-800 pt-8">
    {!quiz && <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-zinc-400">{saving && requiresQuiz ? "Generating a quiz based on this lesson to check your understanding…" : ""}</p><Button onClick={requiresQuiz ? requestQuiz : markComplete} disabled={saving}>{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}Mark as completed</Button></div>}
    {quiz && <div><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-sm font-medium text-emerald-400">Quick knowledge check</p><p className="mt-1 text-sm text-zinc-400">Answer all the questions to mark this lesson as completed. Your score does not affect completion.</p></div><Button disabled={!allAnswered || saving} onClick={submitQuiz}>{saving && <Loader2 className="h-4 w-4 animate-spin" />}Mark as completed</Button></div>{quiz.questions.map((question, questionIndex) => <fieldset key={question.question} className="mt-6"><legend className="text-sm text-zinc-200">{questionIndex + 1}. {question.question}</legend><div className="mt-3 grid gap-2 sm:grid-cols-2">{question.options.map((option, optionIndex) => { const selected = answers[questionIndex] === optionIndex; const answered = answers[questionIndex] !== undefined; const isCorrect = optionIndex === question.correctOption; const style = answered && isCorrect ? "border-emerald-400 bg-emerald-400/10 text-emerald-200" : selected ? "border-red-400 bg-red-400/10 text-red-200" : "border-zinc-700 text-zinc-400 hover:border-zinc-500"; return <label key={`${optionIndex}-${option}`} className={`cursor-pointer rounded border px-3 py-2 text-sm transition ${style}`}><input className="sr-only" type="radio" name={`question-${questionIndex}`} checked={selected} onChange={() => setAnswers((current) => ({ ...current, [questionIndex]: optionIndex }))} />{option}</label>; })}</div>{answers[questionIndex] !== undefined && <p className={`mt-2 text-xs ${answers[questionIndex] === question.correctOption ? "text-emerald-300" : "text-red-300"}`}>{answers[questionIndex] === question.correctOption ? "Correct. " : "Not quite. "}{question.explanation}</p>}</fieldset>)}</div>}
    {error && <p role="alert" className="mt-3 text-right text-sm text-red-300">{error}</p>}
  </div>;
}
