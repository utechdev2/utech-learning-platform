"use client";

import { useState } from "react";
import Quiz from "@/components/lesson/Quiz";
import LessonProgress from "@/components/lesson/LessonProgress";

export default function LessonCheckpoint({
  courseSlug,
  lessonSlug,
  question,
  options,
  nextHref,
}: {
  courseSlug: string;
  lessonSlug: string;
  question: string;
  options: string[];
  nextHref: string;
}) {
  const [passed, setPassed] = useState(false);

  return (
    <>
      <section className="mt-6 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:mt-8 sm:rounded-2xl sm:p-5">
        <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-slate-400">Checkpoint quiz</p>
        <h2 className="mt-1.5 text-base font-black sm:text-lg text-[#0b1f3a]">{question}</h2>
        <Quiz
          courseSlug={courseSlug}
          lessonSlug={lessonSlug}
          question={question}
          options={options}
          onPassed={() => setPassed(true)}
        />
      </section>
      <div className="mt-8">
        <LessonProgress course={courseSlug} lesson={lessonSlug} nextHref={nextHref} canComplete={passed} />
      </div>
    </>
  );
}
