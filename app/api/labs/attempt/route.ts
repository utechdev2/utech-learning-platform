import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Lab checks currently execute in the learner's browser. A browser can be
 * modified, so its passed/score payload must never become an official record.
 * Keep this endpoint closed until assessments can be verified server-side.
 */
export async function POST() {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();

  if (!claims?.claims?.sub) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  return NextResponse.json(
    {
      error:
        "Lab results are not being recorded yet because assessment verification is browser-based. Your result has not been saved.",
    },
    { status: 501 },
  );
}
