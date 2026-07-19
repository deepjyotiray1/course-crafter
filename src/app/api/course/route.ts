import OpenAI from "openai";
import { NextResponse } from "next/server";
import { courseRequestSchema, generatedCourseSchema } from "@/lib/course-schema";
import { createClient as createSupabaseClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const maxDuration = 60;

function llm() {
  if (!process.env.GROQ_API_KEY) throw new Error("Course generation is not configured. Add GROQ_API_KEY to .env.local.");
  return new OpenAI({ apiKey: process.env.GROQ_API_KEY, baseURL: "https://api.groq.com/openai/v1" });
}

export async function POST(request: Request) {
  const payload = courseRequestSchema.safeParse(await request.json());
  if (!payload.success) return NextResponse.json({ error: "Invalid course request", issues: payload.error.flatten() }, { status: 422 });

  try {
    const input = payload.data;
    const completion = await llm().chat.completions.create({
      model: process.env.GROQ_COURSE_MODEL || process.env.GROQ_MODEL || "openai/gpt-oss-20b",
      response_format: { type: "json_object" },
      max_completion_tokens: 3000,
      messages: [
        { role: "system", content: "Create a practical course outline. Return JSON only with {title, overview, estimatedHours, lessons}. title must be 3-100 characters; overview 20-500 characters; estimatedHours a positive number no greater than 300. Return 3-24 ordered lessons. Each lesson must have title (3-120 characters), topic (2-120 characters), type exactly theory, quiz, or exercise, durationMinutes an integer from 10-180, and objectives containing 1-3 items of 3-160 characters each. Cover every requested topic, match the learner level and total duration, and use only the requested learning formats." },
        { role: "user", content: JSON.stringify(input) },
      ],
    });
    const raw = JSON.parse(completion.choices[0]?.message.content || "{}");
    const course = generatedCourseSchema.safeParse(raw);
    if (!course.success) {
      console.log(course);
      console.error("Invalid course outline from LLM", course.error.flatten());
      return NextResponse.json({ error: "The generated outline was invalid. Please generate it again." }, { status: 502 });
    }
    const allowedFormats = new Set(input.formats);
    if (course.data.lessons.some((lesson) => !allowedFormats.has(lesson.type))) return NextResponse.json({ error: "The generated outline did not respect your learning format selection. Please try again." }, { status: 502 });

    const supabase = await createSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Sign in to save and start your generated course." }, { status: 401 });
    const { data, error } = await supabase.from("courses").insert({ user_id: user.id, request: input, course: course.data }).select("id").single();
    if (error) throw new Error("Course save failed");
    return NextResponse.json({ ...course.data, id: data.id });
  } catch (error) {
    console.error("Course generation failed", error);
    const message = error instanceof Error && error.message.includes("configured") ? error.message : "Unable to generate a valid course outline right now. Please try again.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
