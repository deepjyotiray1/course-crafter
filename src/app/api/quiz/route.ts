import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({ courseId: z.string().uuid(), lessonIndex: z.number().int().min(0), correctAnswers: z.number().int().min(0), totalQuestions: z.number().int().min(1) }).refine((data) => data.correctAnswers <= data.totalQuestions);
export async function POST(request: Request) { const parsed = schema.safeParse(await request.json()); if (!parsed.success) return NextResponse.json({ error: "Invalid quiz result." }, { status: 422 }); const supabase = await createClient(); const { data: { user } } = await supabase.auth.getUser(); if (!user) return NextResponse.json({ error: "Sign in to save quiz results." }, { status: 401 }); const { error } = await supabase.from("lesson_quiz_results").upsert({ course_id: parsed.data.courseId, user_id: user.id, lesson_index: parsed.data.lessonIndex, correct_answers: parsed.data.correctAnswers, total_questions: parsed.data.totalQuestions, submitted_at: new Date().toISOString() }); return error ? NextResponse.json({ error: "Could not save quiz result." }, { status: 500 }) : NextResponse.json({ ok: true }); }
