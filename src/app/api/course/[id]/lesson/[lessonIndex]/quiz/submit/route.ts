import { NextResponse } from "next/server";
import { z } from "zod";
import { generatedCourseSchema, quizSchema } from "@/lib/course-schema";
import { createClient } from "@/lib/supabase/server";

type Context = { params: Promise<{ id: string; lessonIndex: string }> };
const submissionSchema = z.object({ answers: z.array(z.number().int().min(0).max(3)).min(3).max(8) });

export async function POST(request: Request, { params }: Context) {
  const { id, lessonIndex } = await params;
  const index = Number(lessonIndex);
  const submitted = submissionSchema.safeParse(await request.json());
  if (!Number.isInteger(index) || index < 0 || !submitted.success) return NextResponse.json({ error: "Invalid quiz submission." }, { status: 422 });
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data: courseRow } = await supabase.from("courses").select("course").eq("id", id).eq("user_id", user.id).maybeSingle();
  const course = generatedCourseSchema.safeParse(courseRow?.course);
  if (!course.success || course.data.lessons[index]?.type !== "theory") return NextResponse.json({ error: "Theory lesson not found." }, { status: 404 });
  const { data: quizRow } = await supabase.from("lesson_quizzes").select("quiz").eq("course_id", id).eq("lesson_index", index).eq("user_id", user.id).maybeSingle();
  const quiz = quizSchema.safeParse(quizRow?.quiz);
  if (!quiz.success || submitted.data.answers.length !== quiz.data.questions.length) return NextResponse.json({ error: "Quiz has not been generated or is incomplete." }, { status: 409 });
  const correctAnswers = quiz.data.questions.filter((question, questionIndex) => question.correctOption === submitted.data.answers[questionIndex]).length;
  const result = { course_id: id, user_id: user.id, lesson_index: index, correct_answers: correctAnswers, total_questions: quiz.data.questions.length, submitted_at: new Date().toISOString() };
  const { error: resultError } = await supabase.from("lesson_quiz_results").upsert(result, { onConflict: "course_id,lesson_index" });
  if (resultError) return NextResponse.json({ error: "Could not save quiz result." }, { status: 500 });
  const { error: progressError } = await supabase.from("lesson_progress").upsert({ course_id: id, user_id: user.id, lesson_index: index }, { onConflict: "course_id,lesson_index" });
  if (progressError) return NextResponse.json({ error: "Could not complete lesson." }, { status: 500 });
  return NextResponse.json({ correctAnswers, totalQuestions: quiz.data.questions.length });
}
