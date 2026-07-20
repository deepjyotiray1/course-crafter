import OpenAI from "openai";
import { NextResponse } from "next/server";
import { quizSchema } from "@/lib/course-schema";
import { createClient } from "@/lib/supabase/server";

type Context = { params: Promise<{ id: string; lessonIndex: string }> };

export async function POST(request: Request, { params }: Context) {
  const { id, lessonIndex } = await params;
  const index = Number(lessonIndex);
  const body = await request.json() as { resourceUrl?: unknown; topic?: unknown };
  if (!Number.isInteger(index) || index < 0 || typeof body.resourceUrl !== "string" || !body.resourceUrl.startsWith("http") || typeof body.topic !== "string") return NextResponse.json({ error: "Invalid quiz request." }, { status: 422 });
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data: course } = await supabase.from("courses").select("id").eq("id", id).eq("user_id", user.id).maybeSingle();
  if (!course) return NextResponse.json({ error: "Course not found." }, { status: 404 });
  try {
    if (!process.env.FIRECRAWL_API_KEY || !process.env.GROQ_API_KEY) throw new Error("Quiz generation is not configured. Add FIRECRAWL_API_KEY and GROQ_API_KEY to .env.local.");
    const scrape = await fetch("https://api.firecrawl.dev/v1/scrape", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.FIRECRAWL_API_KEY}` }, body: JSON.stringify({ url: body.resourceUrl, formats: ["markdown"], onlyMainContent: true }) });
    const data = await scrape.json() as { success?: boolean; data?: { markdown?: string } };
    if (!scrape.ok || !data.success || !data.data?.markdown) throw new Error("Could not read the lesson resource for quiz generation.");
    const client = new OpenAI({ apiKey: process.env.GROQ_API_KEY, baseURL: "https://api.groq.com/openai/v1" });
    const completion = await client.chat.completions.create({ model: process.env.GROQ_QUIZ_MODEL || process.env.GROQ_MODEL || "openai/gpt-oss-20b", response_format: { type: "json_object" }, max_completion_tokens: 1800, messages: [
      { role: "system", content: "Create a factual multiple-choice quiz ONLY from the supplied resource text. Return JSON only as {questions:[{question,options,correctOption,explanation,topic}]}. Return 3-8 questions. Each question must be 8-300 characters, options must contain exactly 4 items of 1-200 characters, correctOption must be an integer from 0-3, explanation 10-400 characters, and topic 2-120 characters. Do not add knowledge absent from the source." },
      { role: "user", content: `Topic: ${body.topic}\nResource text:\n${data.data.markdown.slice(0, 14000)}` },
    ] });
    const quiz = quizSchema.safeParse(JSON.parse(completion.choices[0]?.message.content || "{}"));
    if (!quiz.success) return NextResponse.json({ error: "The generated quiz was invalid. Please try again." }, { status: 502 });
    return NextResponse.json(quiz.data);
  } catch (error) {
    console.error("Quiz generation failed", error);
    const status = error && typeof error === "object" && "status" in error ? error.status : undefined;
    const message = status === 429 ? "Quiz generation is busy right now. Please try again in a few minutes." : "We couldn't prepare this quiz just now. Please try again.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
