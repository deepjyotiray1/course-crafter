import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { dynamicLessonSchema, generatedCourseSchema } from "@/lib/course-schema";
import { MarkLessonComplete } from "@/components/mark-lesson-complete";

type Context = { params: Promise<{ id: string; lessonIndex: string }> };

export default async function LessonPage({ params }: Context) {
  const { id, lessonIndex } = await params;
  const index = Number(lessonIndex);
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || !Number.isInteger(index) || index < 0) redirect("/login");
  const { data: courseRow } = await supabase.from("courses").select("course").eq("id", id).eq("user_id", user.id).maybeSingle();
  const course = generatedCourseSchema.safeParse(courseRow?.course);
  const outline = course.success ? course.data.lessons[index] : null;
  const { data: saved } = await supabase.from("lesson_materials").select("material").eq("course_id", id).eq("lesson_index", index).eq("user_id", user.id).maybeSingle();
  const lesson = dynamicLessonSchema.safeParse(saved?.material);
  const { data: progress } = await supabase.from("lesson_progress").select("lesson_index").eq("course_id", id).eq("lesson_index", index).eq("user_id", user.id).maybeSingle();
  if (!course.success || !outline || !lesson.success) notFound();
  return <main className="min-h-screen bg-[#101211] text-zinc-100"><div className="mx-auto max-w-4xl px-5 py-10"><Link href="/dashboard" className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-emerald-400"><ArrowLeft className="h-4 w-4" />Back to courses</Link><p className="mt-10 text-sm text-emerald-400">Lesson {index + 1} · {outline.topic}</p><h1 className="mt-2 text-4xl font-medium tracking-tight">{outline.title}</h1><p className="mt-6 text-lg leading-8 text-zinc-300">{lesson.data.introduction}</p><a href={lesson.data.resource.url} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 text-sm text-emerald-400">Source: {lesson.data.resource.title}<ExternalLink className="h-4 w-4" /></a><section className="mt-10 space-y-8">{lesson.data.sections.map((section) => <article key={section.title}><h2 className="text-xl font-medium">{section.title}</h2><p className="mt-2 leading-7 text-zinc-400">{section.summary}</p></article>)}</section><section className="mt-10 border-t border-zinc-800 pt-8"><h2 className="text-sm font-medium uppercase tracking-wide text-emerald-400">Key takeaways</h2><ul className="mt-4 list-disc space-y-2 pl-5 text-zinc-300">{lesson.data.keyTakeaways.map((item) => <li key={item}>{item}</li>)}</ul></section><MarkLessonComplete courseId={id} lessonIndex={index} completed={Boolean(progress)} requiresQuiz={outline.type === "theory"} /></div></main>;
}
