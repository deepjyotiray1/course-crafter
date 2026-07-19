import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

type Context = { params: Promise<{ id: string }> };

export async function GET(_: Request, { params }: Context) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data, error } = await supabase.from("lesson_progress").select("lesson_index").eq("course_id", id);
  if (error) return NextResponse.json({ error: "Could not load progress" }, { status: 500 });
  const { data: quizResults } = await supabase.from("lesson_quiz_results").select("lesson_index, correct_answers, total_questions").eq("course_id", id);
  return NextResponse.json({ completed: data.map((row) => row.lesson_index), quizResults: quizResults || [] });
}

export async function POST(request: Request, { params }: Context) {
  const { id } = await params;
  const body = await request.json() as { lessonIndex?: unknown; correctAnswers?: unknown; totalQuestions?: unknown };
  if (!Number.isInteger(body.lessonIndex) || (body.lessonIndex as number) < 0) return NextResponse.json({ error: "Invalid lesson" }, { status: 422 });
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data: course } = await supabase.from("courses").select("id").eq("id", id).maybeSingle();
  if (!course) return NextResponse.json({ error: "Course not found" }, { status: 404 });
  const { error } = await supabase.from("lesson_progress").upsert({ course_id: id, user_id: user.id, lesson_index: body.lessonIndex }, { onConflict: "course_id,lesson_index" });
  if (error) return NextResponse.json({ error: "Could not save progress" }, { status: 500 });
  if (Number.isInteger(body.correctAnswers) && Number.isInteger(body.totalQuestions) && (body.correctAnswers as number) >= 0 && (body.totalQuestions as number) > 0 && (body.correctAnswers as number) <= (body.totalQuestions as number)) {
    const { error: quizError } = await supabase.from("lesson_quiz_results").upsert({ course_id: id, user_id: user.id, lesson_index: body.lessonIndex, correct_answers: body.correctAnswers, total_questions: body.totalQuestions, submitted_at: new Date().toISOString() }, { onConflict: "course_id,lesson_index" });
    if (quizError) return NextResponse.json({ error: "Could not save quiz result" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
