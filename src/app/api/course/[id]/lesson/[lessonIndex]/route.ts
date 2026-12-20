import OpenAI from "openai";
import { NextResponse } from "next/server";
import { dynamicLessonSchema, generatedCourseSchema } from "@/lib/course-schema";
import { createClient } from "@/lib/supabase/server";

type Context = { params: Promise<{ id: string; lessonIndex: string }> };
type SearchResult = { title?: string; url?: string; text?: string; highlights?: string[] };
type ScrapeResponse = { success?: boolean; data?: { markdown?: string; metadata?: { title?: string; sourceURL?: string } }; error?: string };

function resourceFor(result: SearchResult, url: string, title?: string, markdown?: string) {
  return {
    kind: "article" as const,
    title: title || result.title || "Learning resource",
    url,
    publisher: new URL(url).hostname.replace(/^www\./, ""),
    summary: (result.highlights?.join(" ") || result.text || markdown || "Learning material selected for this lesson.").replace(/\s+/g, " ").slice(0, 550),
  };
}

async function findArticle(query: string) {
  if (!process.env.EXA_API_KEY || !process.env.FIRECRAWL_API_KEY) throw new Error("Lesson research is not configured. Add EXA_API_KEY and FIRECRAWL_API_KEY to .env.local.");
  const search = await fetch("https://api.exa.ai/search", { method: "POST", headers: { "Content-Type": "application/json", "x-api-key": process.env.EXA_API_KEY }, body: JSON.stringify({ query: `${query} tutorial`, numResults: 5, contents: { text: { maxCharacters: 1500 }, highlights: { maxCharacters: 500 } } }) });
  const data = await search.json() as { results?: SearchResult[] };
  const results = data.results?.filter((item): item is SearchResult & { url: string } => Boolean(item.url?.startsWith("http"))) ?? [];
  if (!search.ok || !results.length) throw new Error("Could not find a suitable learning resource.");

  const scrapeFailures: Array<{ status: number; url: string; error?: string }> = [];
  for (const result of results) {
    try {
      const scrape = await fetch("https://api.firecrawl.dev/v1/scrape", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.FIRECRAWL_API_KEY}` }, body: JSON.stringify({ url: result.url, formats: ["markdown"], onlyMainContent: true }) });
      const scraped = await scrape.json() as ScrapeResponse;
      const scrapedData = scraped.data;
      const markdown = scrapedData?.markdown?.trim();
      if (scrape.ok && scraped.success && scrapedData && markdown) {
        const url = scrapedData.metadata?.sourceURL || result.url;
        return { resource: resourceFor(result, url, scrapedData.metadata?.title, markdown), markdown };
      }
      scrapeFailures.push({ status: scrape.status, url: result.url, error: scraped.error });
    } catch (error) {
      scrapeFailures.push({ status: 0, url: result.url, error: error instanceof Error ? error.message : "Invalid scrape response" });
    }
  }

  const fallback = results.find((result) => result.text?.trim() || result.highlights?.length);
  if (fallback) {
    const markdown = (fallback.text || fallback.highlights?.join(" ") || "").trim();
    console.warn("Falling back to Exa source text after Firecrawl extraction failed", { scrapeFailures });
    return { resource: resourceFor(fallback, fallback.url, undefined, markdown), markdown };
  }
  console.error("Could not extract any learning resource", { scrapeFailures });
  throw new Error("Could not read a suitable learning resource.");
}

export async function POST(_: Request, { params }: Context) {
  const { id, lessonIndex } = await params;
  const index = Number(lessonIndex);
  if (!Number.isInteger(index) || index < 0) return NextResponse.json({ error: "Invalid lesson." }, { status: 422 });
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data: row } = await supabase.from("courses").select("request, course").eq("id", id).eq("user_id", user.id).maybeSingle();
  const { data: savedLesson } = await supabase.from("lesson_materials").select("material").eq("course_id", id).eq("lesson_index", index).maybeSingle();
  if (savedLesson?.material) {
    const cached = dynamicLessonSchema.safeParse(savedLesson.material);
    if (cached.success) return NextResponse.json(cached.data);
  }
  const course = generatedCourseSchema.safeParse(row?.course);
  if (!row || !course.success || !course.data.lessons[index]) return NextResponse.json({ error: "Course or lesson not found." }, { status: 404 });
  try {
    const lesson = course.data.lessons[index];
    const source = await findArticle(`${row.request?.subject || ""} ${lesson.topic} ${lesson.title}`);
    if (!process.env.GROQ_API_KEY) throw new Error("Lesson generation is not configured. Add GROQ_API_KEY to .env.local.");
    const client = new OpenAI({ apiKey: process.env.GROQ_API_KEY, baseURL: "https://api.groq.com/openai/v1" });
    const response = await client.chat.completions.create({ model: process.env.GROQ_LESSON_MODEL || process.env.GROQ_MODEL || "openai/gpt-oss-20b", response_format: { type: "json_object" }, max_completion_tokens: 2600, messages: [
      { role: "system", content: "Turn the supplied source into a concise study guide. Return JSON only with {resource,introduction,sections,keyTakeaways}. resource.kind must be article or video; resource.title 3-200 characters; resource.url a valid URL; resource.publisher 2-120 characters; resource.summary 20-600 characters. introduction must be 30-800 characters. Return 2-5 sections, each with title 3-120 characters and summary 30-1200 characters. Return 3-6 keyTakeaways, each 8-200 characters. Preserve the exact resource object. Explain only ideas grounded in the source." },
      { role: "user", content: `Lesson: ${JSON.stringify(lesson)}\nResource: ${JSON.stringify(source.resource)}\nSource text:\n${source.markdown.slice(0, 12000)}` },
    ] });
    const rawLessonResponse = response.choices[0]?.message.content || "{}";
    console.log("Lesson generation LLM response:", rawLessonResponse);
    const result = dynamicLessonSchema.safeParse(JSON.parse(rawLessonResponse));
    if (!result.success) return NextResponse.json({ error: "The lesson material was invalid. Please try again." }, { status: 502 });
    const { error: saveError } = await supabase.from("lesson_materials").upsert({ course_id: id, user_id: user.id, lesson_index: index, material: result.data }, { onConflict: "course_id,lesson_index" });
    if (saveError) throw new Error("Lesson save failed");
    return NextResponse.json(result.data);
  } catch (error) {
    console.error("Lesson generation failed", error);
    const status = error && typeof error === "object" && "status" in error ? error.status : undefined;
    const message = status === 429 ? "Lesson generation is busy right now. Please try again in a few minutes." : "We couldn't prepare this lesson just now. Please try again.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}

export async function GET(_: Request, { params }: Context) {
  const { id, lessonIndex } = await params;
  const index = Number(lessonIndex);
  if (!Number.isInteger(index) || index < 0) return NextResponse.json({ error: "Invalid lesson." }, { status: 422 });
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data } = await supabase.from("lesson_materials").select("material").eq("course_id", id).eq("lesson_index", index).eq("user_id", user.id).maybeSingle();
  const lesson = dynamicLessonSchema.safeParse(data?.material);
  return NextResponse.json({ generated: lesson.success });
}
