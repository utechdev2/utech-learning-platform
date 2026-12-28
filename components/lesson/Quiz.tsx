"use client";

import { useState } from "react";

export default function Quiz({
  courseSlug, lessonSlug, question, options, onPassed,
}: {
  courseSlug: string; lessonSlug: string; question: string; options: string[]; onPassed?: () => void;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [revealedAnswer, setRevealedAnswer] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const correct = submitted && selected === revealedAnswer;

  async function submitAnswer() {
    if (selected === null || saving) return;
    setSaving(true);
    try {
      const response = await fetch("/api/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseSlug, lessonSlug, selectedAnswer: selected }),
      });
      const data = await response.json();
      if (response.ok) {
        setSubmitted(true);
        setRevealedAnswer(typeof data.correctAnswer === "number" ? data.correctAnswer : null);
        if (data.score === 100) onPassed?.();
      }
    } catch {} finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-3">
      <div className="grid gap-1.5 sm:gap-2">
        {options.map((option, index) => {
          const chosen = selected === index;
          const isCorrect = submitted && index === revealedAnswer;
          const isWrong = submitted && chosen && index !== revealedAnswer;
          return (
            <button key={option} onClick={() => { setSelected(index); setSubmitted(false); setRevealedAnswer(null); }} className={`rounded-lg border px-3 py-2.5 text-left text-xs font-semibold sm:rounded-xl sm:px-4 sm:py-3 sm:text-sm transition ${isCorrect ? "border-green-300 bg-green-50 text-green-800" : isWrong ? "border-red-200 bg-red-50 text-red-700" : chosen ? "border-blue-300 bg-blue-50 text-[#155eef]" : "border-slate-200 text-slate-600 hover:border-blue-200 hover:bg-blue-50/40"}`}>
              {String.fromCharCode(65 + index)}. {option}
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2.5">
        <button disabled={selected === null || saving} onClick={submitAnswer} className="rounded-lg bg-[#0b1f3a] px-4 py-2 text-xs sm:rounded-xl sm:px-5 sm:py-2.5 sm:text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-40">
          {saving ? "Checking…" : "Check answer"}
        </button>
        {submitted && <p className={`text-sm font-bold ${correct ? "text-green-700" : "text-red-700"}`}>{correct ? "Correct — mastery unlocked." : "Not quite. Review the key concepts and try again."}</p>}
      </div>
    </div>
  );
}
