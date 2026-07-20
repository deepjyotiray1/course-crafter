import Link from "next/link";
import { redirect } from "next/navigation";
import { Compass, LogOut, UserRound } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { generatedCourseSchema, type GeneratedCourse } from "@/lib/course-schema";
import { signOut } from "@/app/auth/actions";
import { CourseLibrary } from "@/components/course-library";

export default async function Dashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data } = await supabase.from("courses").select("id, created_at, archived_at, is_favorite, course").eq("user_id", user.id).order("created_at", { ascending: false });
  const courses = (data ?? []).flatMap((row) => { const course = generatedCourseSchema.safeParse(row.course); return course.success ? [{ id: row.id, created_at: row.created_at, archived_at: row.archived_at, is_favorite: row.is_favorite, course: course.data as GeneratedCourse }] : []; });
  return <main className="min-h-screen bg-[#101211]"><header className="border-b border-zinc-800"><div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5"><Link href="/" className="flex items-center gap-2 font-semibold"><span className="grid h-7 w-7 place-items-center rounded-md bg-emerald-400 text-[#0b2115]"><Compass className="h-4 w-4" /></span>Course Crafter</Link><div className="flex items-center gap-4"><Link href={`/profile/${user.id}`} className="flex items-center gap-2 text-sm text-zinc-400 hover:text-emerald-400"><UserRound className="h-4 w-4" />Profile</Link><form action={signOut}><button className="flex items-center gap-2 text-sm text-zinc-400 hover:text-zinc-100"><LogOut className="h-4 w-4" />Sign out</button></form></div></div></header><section className="mx-auto max-w-6xl px-5 py-14"><p className="text-sm text-emerald-400">Your learning library</p><h1 className="mt-2 text-4xl font-medium tracking-[-.04em]">Courses and curated<br />learning resources.</h1><CourseLibrary courses={courses} /></section></main>;
}
