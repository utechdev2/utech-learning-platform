import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) return NextResponse.json({ authenticated: false, attempts: [] });

  const { data, error } = await supabase
    .from("quiz_attempts")
    .select("course_slug, lesson_slug, score, attempted_at")
    .eq("user_id", userId)
    .order("attempted_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ authenticated: true, attempts: data ?? [] });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();

  if (!claims?.claims?.sub) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  let body: { courseSlug?: string; lessonSlug?: string; selectedAnswer?: number };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "A valid JSON request is required." }, { status: 400 });
  }

  if (
    typeof body.courseSlug !== "string" || !body.courseSlug.trim() ||
    typeof body.lessonSlug !== "string" || !body.lessonSlug.trim() ||
    typeof body.selectedAnswer !== "number" ||
    !Number.isSafeInteger(body.selectedAnswer) || body.selectedAnswer < 0
  ) {
    return NextResponse.json(
      { error: "courseSlug, lessonSlug and a selected answer are required." },
      { status: 400 }
    );
  }

  const { data, error } = await supabase.rpc("submit_quiz_attempt", {
    p_course_slug: body.courseSlug,
    p_lesson_slug: body.lessonSlug,
    p_selected_answer: body.selectedAnswer,
  });

  if (error) {
    const notFound = error.message.includes("Published lesson not found");
    const invalid = error.message.includes("Invalid answer");
    return NextResponse.json(
      { error: notFound ? "Published lesson not found." : invalid ? "Choose a valid answer." : "Unable to submit this quiz right now." },
      { status: notFound || invalid ? 400 : 500 }
    );
  }

  const result = Array.isArray(data) ? data[0] : null;
  if (!result) {
    return NextResponse.json({ error: "The quiz could not be evaluated." }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    score: result.score,
    correctAnswer: result.correct_answer,
  });
}
