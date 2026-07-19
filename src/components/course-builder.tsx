"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronDown, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { branchNames, courseRequestSchema, engineeringBranches, learningFormats, learningLevels, type GeneratedCourse } from "@/lib/course-schema";

const demoCourse: GeneratedCourse = { title: "Master graph algorithms", overview: "A focused study plan that builds graph fundamentals before moving into traversal and problem solving.", estimatedHours: 20, lessons: [
  { title: "Graph representations", topic: "Graph algorithms", type: "theory", durationMinutes: 50, objectives: ["Model graphs using lists and matrices"] },
  { title: "Breadth-first search", topic: "Graph algorithms", type: "exercise", durationMinutes: 60, objectives: ["Implement BFS and identify applications"] },
  { title: "Depth-first search", topic: "Graph algorithms", type: "theory", durationMinutes: 50, objectives: ["Trace DFS and classify edges"] },
  { title: "Traversal checkpoint", topic: "Graph algorithms", type: "quiz", durationMinutes: 25, objectives: ["Check your understanding"] },
] };

export function CourseBuilder({ isDark }: { isDark: boolean }) {
  const [branch, setBranch] = useState<keyof typeof engineeringBranches>("Computer Science");
  const subjects = engineeringBranches[branch];
  const [subject, setSubject] = useState<string>(subjects[0]);
  const [topicText, setTopicText] = useState("Graph algorithms");
  const [hours, setHours] = useState("20");
  const [level, setLevel] = useState<(typeof learningLevels)[number]>("beginner");
  const [formats, setFormats] = useState<(typeof learningFormats)[number][]>(["theory", "quiz", "exercise"]);
  const [course, setCourse] = useState<GeneratedCourse>(demoCourse);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const topics = useMemo(() => topicText.split(",").map((item) => item.trim()).filter(Boolean), [topicText]);
  const router = useRouter();

  function changeBranch(nextBranch: keyof typeof engineeringBranches) { setBranch(nextBranch); setSubject(engineeringBranches[nextBranch][0]); }
  function toggleFormat(format: (typeof learningFormats)[number]) { setFormats((current) => current.includes(format) ? current.filter((item) => item !== format) : [...current, format]); }
  async function generate() {
    setError(null);
    const request = courseRequestSchema.safeParse({ branch, subject, topics, hours: Number(hours), level, formats });
    if (!request.success) { setError(request.error.issues[0]?.message ?? "Check your course details."); return; }
    setLoading(true);
    try {
      const response = await fetch("/api/course", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(request.data) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not generate your course.");
      setCourse(data);
      if (data.id) router.push("/dashboard");
    } catch (err) { setError(err instanceof Error ? err.message : "Could not generate your course."); } finally { setLoading(false); }
  }
  const fieldClass = `h-11 w-full appearance-none rounded-lg border px-3 text-sm outline-none transition ${isDark ? "border-zinc-700 bg-[#171918] text-zinc-100 focus:border-emerald-400" : "border-zinc-200 bg-white text-zinc-900 focus:border-emerald-500"}`;
  return <section id="builder" className="mx-auto max-w-6xl px-5 pb-24 lg:px-0"><div className={`overflow-hidden rounded-xl border shadow-2xl ${isDark ? "border-zinc-700 bg-[#151716] shadow-black/30" : "border-zinc-200 bg-white shadow-zinc-200/60"}`}>
    <div className={`flex items-center justify-between border-b px-5 py-4 ${isDark ? "border-zinc-800/80" : "border-zinc-200"}`}><div className="flex items-center gap-3"><span className="grid h-7 w-7 place-items-center rounded bg-emerald-400/15 text-emerald-500"><Sparkles className="h-4 w-4" /></span><div><p className="text-sm font-medium">Create your next path</p><p className="text-xs text-zinc-500">A course tailored to your study time</p></div></div><span className="hidden rounded-full bg-emerald-400/10 px-2.5 py-1 text-[11px] text-emerald-500 sm:block">Personalized by AI</span></div>
    <div className="grid lg:grid-cols-[1.1fr_.9fr]"><div className="p-5 sm:p-7"><div className="grid grid-cols-2 gap-3">
      <Field label="Branch of study"><select value={branch} onChange={(event) => changeBranch(event.target.value as keyof typeof engineeringBranches)} className={fieldClass}>{branchNames.map((name) => <option key={name}>{name}</option>)}</select></Field>
      <Field label="Subject"><select value={subject} onChange={(event) => setSubject(event.target.value)} className={fieldClass}>{subjects.map((item) => <option key={item}>{item}</option>)}</select></Field>
      <Field label="Topic" wide><input value={topicText} onChange={(event) => setTopicText(event.target.value)} placeholder="e.g. graph algorithms" className={fieldClass} /><p className="mt-1.5 text-[11px] text-zinc-500">One topic per course for now.</p></Field>
      <Field label="Available time (hours)"><input value={hours} onChange={(event) => setHours(event.target.value)} type="number" min="1" max="300" placeholder="20" className={fieldClass} /></Field>
      <Field label="Current level"><select value={level} onChange={(event) => setLevel(event.target.value as (typeof learningLevels)[number])} className={fieldClass}>{learningLevels.map((item) => <option key={item} value={item}>{item[0].toUpperCase() + item.slice(1)}</option>)}</select></Field>
      <Field label="Learning format"><div className="flex h-11 items-center gap-1 rounded-lg border border-zinc-700/70 px-1.5"><span className="sr-only">Learning format</span>{learningFormats.map((format) => <button type="button" onClick={() => toggleFormat(format)} key={format} className={`flex-1 rounded-md px-1 py-1.5 text-xs capitalize transition ${formats.includes(format) ? "bg-emerald-400/15 text-emerald-500" : "text-zinc-500 hover:text-zinc-300"}`}>{format}</button>)}</div></Field>
    </div><div className="mt-5 flex flex-wrap gap-2">{learningFormats.map((format) => <button type="button" key={format} onClick={() => toggleFormat(format)} className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs capitalize ${formats.includes(format) ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-500" : isDark ? "border-zinc-700 text-zinc-400" : "border-zinc-300 text-zinc-500"}`}><Check className={`h-3 w-3 ${formats.includes(format) ? "opacity-100" : "opacity-0"}`} />{format}</button>)}</div>{error && <p role="alert" className="mt-4 rounded-md border border-red-400/25 bg-red-400/10 px-3 py-2 text-sm text-red-400">{error}</p>}<Button onClick={generate} disabled={loading} className="mt-6 w-full sm:w-auto">{loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Generating your course</> : <>Generate my course <Sparkles className="h-4 w-4" /></>}</Button></div>
      <CoursePreview course={course} isDark={isDark} />
    </div></div></section>;
}

function Field({ label, children, wide = false }: { label: string; children: React.ReactNode; wide?: boolean }) { return <label className={wide ? "col-span-2" : ""}><span className="mb-1.5 block text-[10px] font-medium uppercase tracking-[.13em] text-zinc-500">{label}</span>{children}</label>; }
function CoursePreview({ course, isDark }: { course: GeneratedCourse; isDark: boolean }) { return <div className={`border-t p-5 lg:border-l lg:border-t-0 sm:p-7 ${isDark ? "border-zinc-800 bg-[#111312]" : "border-zinc-200 bg-emerald-50/40"}`}><div className="flex items-center justify-between"><span className="text-xs font-medium uppercase tracking-[.13em] text-zinc-500">Your generated preview</span><span className="text-xs text-emerald-500">{course.lessons.length} lessons</span></div><h3 className="mt-4 text-lg font-medium">{course.title}</h3><p className="mt-1 text-sm leading-6 text-zinc-500">{course.overview}</p><p className="mt-3 text-xs text-zinc-500">Estimated {course.estimatedHours} hours</p><div className="mt-5 space-y-2">{course.lessons.slice(0, 4).map((lesson, index) => <div key={`${lesson.title}-${index}`} className={`rounded-md border px-3 py-2.5 ${isDark ? "border-zinc-800 bg-zinc-900/40" : "border-zinc-200 bg-white"}`}><div className="flex items-center gap-3"><span className="grid h-5 w-5 place-items-center rounded-full border border-zinc-400 text-[10px] text-zinc-500">{index + 1}</span><span className={`flex-1 text-sm ${isDark ? "text-zinc-300" : "text-zinc-700"}`}>{lesson.title}</span><span className="text-[11px] capitalize text-zinc-500">{lesson.type}</span></div></div>)}</div></div>; }
