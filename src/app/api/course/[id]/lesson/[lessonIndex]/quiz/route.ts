import OpenAI from "openai";
import { NextResponse } from "next/server";
import { dynamicLessonSchema, generatedCourseSchema, quizSchema } from "@/lib/course-schema";
import { createClient } from "@/lib/supabase/server";

type Context = { params: Promise<{ id: string; lessonIndex: string }> };

export async function POST(_: Request, { params }: Context) {
  const { id, lessonIndex } = await params;
  const index = Number(lessonIndex);
  if (!Number.isInteger(index) || index < 0) return NextResponse.json({ error: "Invalid quiz request." }, { status: 422 });
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data: courseRow } = await supabase.from("courses").select("course").eq("id", id).eq("user_id", user.id).maybeSingle();
  const course = generatedCourseSchema.safeParse(courseRow?.course);
  if (!course.success || course.data.lessons[index]?.type !== "theory") return NextResponse.json({ error: "Theory lesson not found." }, { status: 404 });
  const { data: cachedRow } = await supabase.from("lesson_quizzes").select("quiz").eq("course_id", id).eq("lesson_index", index).eq("user_id", user.id).maybeSingle();
  const cached = quizSchema.safeParse(cachedRow?.quiz);
  if (cached.success) return NextResponse.json(cached.data);
  const { data: lessonRow } = await supabase.from("lesson_materials").select("material").eq("course_id", id).eq("lesson_index", index).eq("user_id", user.id).maybeSingle();
  const lesson = dynamicLessonSchema.safeParse(lessonRow?.material);
  if (!lesson.success) return NextResponse.json({ error: "Generate the lesson before starting its quiz." }, { status: 409 });
  try {
    if (!process.env.GROQ_API_KEY) throw new Error("Quiz generation is not configured. Add GROQ_API_KEY to .env.local.");
    const studyGuideText = [
      lesson.data.introduction,
      ...lesson.data.sections.flatMap((section) => [section.title, section.summary]),
      ...lesson.data.keyTakeaways,
    ].join("\n\n");
    let resourceText = studyGuideText;

    if (process.env.FIRECRAWL_API_KEY) {
      try {
        const scrape = await fetch("https://api.firecrawl.dev/v1/scrape", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.FIRECRAWL_API_KEY}` }, body: JSON.stringify({ url: lesson.data.resource.url, formats: ["markdown"], onlyMainContent: true }) });
        const data = await scrape.json() as { success?: boolean; data?: { markdown?: string }; error?: string };
        const markdown = data.data?.markdown?.trim();
        if (scrape.ok && data.success && markdown) resourceText = markdown;
        else console.warn("Using saved lesson material because Firecrawl could not read the quiz resource", { status: scrape.status, error: data.error, url: lesson.data.resource.url });
      } catch (error) {
        console.warn("Using saved lesson material because Firecrawl extraction failed", { error: error instanceof Error ? error.message : "Invalid scrape response", url: lesson.data.resource.url });
      }
    }

    const client = new OpenAI({ apiKey: process.env.GROQ_API_KEY, baseURL: "https://api.groq.com/openai/v1" });
    const completion = await client.chat.completions.create({ model: process.env.GROQ_QUIZ_MODEL || process.env.GROQ_MODEL || "openai/gpt-oss-20b", response_format: { type: "json_object" }, max_completion_tokens: 1800, messages: [
      { role: "system", content: "Create a factual multiple-choice quiz ONLY from the supplied resource text. Return JSON only as {questions:[{question,options,correctOption,explanation,topic}]}. Return 3-8 questions. Each question must be 8-300 characters, options must contain exactly 4 items of 1-200 characters, correctOption must be an integer from 0-3, explanation 10-400 characters, and topic 2-120 characters. Do not add knowledge absent from the source." },
      { role: "user", content: `Topic: ${course.data.lessons[index].topic}\nResource text:\n${resourceText.slice(0, 14000)}` },
    ] });
    const quiz = quizSchema.safeParse(JSON.parse(completion.choices[0]?.message.content || "{}"));
    if (!quiz.success) return NextResponse.json({ error: "The generated quiz was invalid. Please try again." }, { status: 502 });
    const { error: saveError } = await supabase.from("lesson_quizzes").upsert({ course_id: id, user_id: user.id, lesson_index: index, quiz: quiz.data }, { onConflict: "course_id,lesson_index" });
    if (saveError) throw new Error("Quiz save failed");
    return NextResponse.json(quiz.data);
  } catch (error) {
    console.error("Quiz generation failed", error);
    const status = error && typeof error === "object" && "status" in error ? error.status : undefined;
    const message = status === 429 ? "Quiz generation is busy right now. Please try again in a few minutes." : "We couldn't prepare this quiz just now. Please try again.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
