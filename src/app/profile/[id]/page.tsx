import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookCheck, CalendarDays, Flame, Trophy, UserRound, Zap } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { DeleteAccount } from "@/components/delete-account";

type Context = { params: Promise<{ id: string }> };
type ActivityDay = { key: string; count: number };

const dateKey = (date: Date | string) => new Date(date).toISOString().slice(0, 10);

function buildActivity(completedAt: string[]): { days: ActivityDay[]; streak: number } {
  const completedDays = new Set(completedAt.map(dateKey));
  const counts = completedAt.reduce<Record<string, number>>((result, value) => {
    const key = dateKey(value);
    result[key] = (result[key] || 0) + 1;
    return result;
  }, {});
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  let streak = 0;
  const cursor = new Date(today);
  while (completedDays.has(dateKey(cursor))) {
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  const days = Array.from({ length: 91 }, (_, index) => {
    const day = new Date(today);
    day.setUTCDate(day.getUTCDate() - 90 + index);
    const key = dateKey(day);
    return { key, count: counts[key] || 0 };
  });
  return { days, streak };
}

export default async function ProfilePage({ params }: Context) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from("profiles").select("id, full_name, completed_courses, created_at").eq("id", id).maybeSingle();
  if (!profile) notFound();
  const isOwner = user?.id === profile.id;
  const { data: progress } = isOwner ? await supabase.from("lesson_progress").select("completed_at").eq("user_id", profile.id).order("completed_at", { ascending: true }) : { data: [] as { completed_at: string }[] };
  const completedAt = (progress || []).map((item) => item.completed_at);
  const { days, streak } = buildActivity(completedAt);
  const lessonsCompleted = completedAt.length;
  const xp = lessonsCompleted * 100;
  const initials = profile.full_name.split(/\s+/).filter(Boolean).slice(0, 2).map((part: string) => part[0]).join("").toUpperCase() || "CC";

  return <main className="min-h-screen bg-[#101211] text-zinc-100"><div className="mx-auto max-w-5xl px-5 py-10"><Link href={isOwner ? "/dashboard" : "/"} className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-emerald-400"><ArrowLeft className="h-4 w-4" />{isOwner ? "Back to dashboard" : "Back"}</Link><section className="mt-10 rounded-xl border border-zinc-800 bg-[#151716] p-6 sm:p-8"><div className="flex flex-wrap items-center gap-4"><span className="grid h-16 w-16 place-items-center rounded-full bg-emerald-400/15 text-lg font-medium text-emerald-300">{initials}</span><div><p className="flex items-center gap-2 text-xs uppercase tracking-wide text-emerald-400"><UserRound className="h-3.5 w-3.5" />Learner profile</p><h1 className="mt-1 text-3xl font-medium">{profile.full_name}</h1><p className="mt-1 text-sm text-zinc-500">Member since {new Date(profile.created_at).toLocaleDateString(undefined, { month: "long", year: "numeric" })}</p></div></div>{isOwner ? <><div className="mt-8 grid gap-3 sm:grid-cols-3"><Metric icon={<Zap className="h-5 w-5" />} label="Total XP" value={xp.toLocaleString()} accent="text-amber-300" /><Metric icon={<Flame className="h-5 w-5" />} label="Current streak" value={`${streak} ${streak === 1 ? "day" : "days"}`} accent="text-orange-300" /><Metric icon={<BookCheck className="h-5 w-5" />} label="Lessons completed" value={lessonsCompleted.toLocaleString()} accent="text-emerald-300" /></div><section className="mt-6 rounded-xl border border-zinc-800 bg-[#101211] p-5 sm:p-6"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="flex items-center gap-2 font-medium"><CalendarDays className="h-4 w-4 text-emerald-400" />Learning activity</p><p className="mt-1 text-sm text-zinc-500">Every completed lesson earns 100 XP. Keep your streak burning.</p></div><span className="rounded-full border border-orange-400/25 bg-orange-400/10 px-3 py-1 text-xs font-medium text-orange-300">{streak > 0 ? `${streak}-day streak` : "Start a streak today"}</span></div><div className="mt-6 grid grid-flow-col grid-rows-7 gap-1.5 overflow-x-auto pb-1">{days.map((day) => <span key={day.key} title={`${day.key}: ${day.count} ${day.count === 1 ? "lesson" : "lessons"}`} className={`h-4 w-4 rounded-[4px] ${day.count === 0 ? "bg-zinc-800" : day.count === 1 ? "bg-emerald-900" : day.count === 2 ? "bg-emerald-700" : "bg-emerald-400"}`} />)}</div><div className="mt-4 flex items-center justify-end gap-2 text-[11px] text-zinc-500">Less <i className="h-3 w-3 rounded-[3px] bg-zinc-800" /><i className="h-3 w-3 rounded-[3px] bg-emerald-900" /><i className="h-3 w-3 rounded-[3px] bg-emerald-700" /><i className="h-3 w-3 rounded-[3px] bg-emerald-400" /> More</div></section><section className="mt-6 rounded-xl border border-amber-400/20 bg-gradient-to-r from-amber-400/10 to-transparent p-5"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-full bg-amber-400/15 text-amber-300"><Trophy className="h-5 w-5" /></span><div><p className="font-medium">{xp >= 1000 ? "Momentum builder" : "Your first milestone awaits"}</p><p className="mt-1 text-sm text-zinc-400">{xp >= 1000 ? "You are building a consistent learning habit. Keep going." : `${1000 - xp} XP until your first 1,000 XP milestone.`}</p></div></div></section><DeleteAccount /></> : <div className="mt-8 rounded-lg border border-zinc-800 bg-[#101211] p-5"><BookCheck className="h-5 w-5 text-emerald-400" /><p className="mt-3 text-3xl font-medium">{profile.completed_courses}</p><p className="mt-1 text-sm text-zinc-400">Completed {profile.completed_courses === 1 ? "course" : "courses"}</p></div>}</section></div></main>;
}

function Metric({ icon, label, value, accent }: { icon: React.ReactNode; label: string; value: string; accent: string }) {
  return <div className="rounded-xl border border-zinc-800 bg-[#101211] p-5"><span className={accent}>{icon}</span><p className="mt-3 text-2xl font-medium">{value}</p><p className="mt-1 text-sm text-zinc-500">{label}</p></div>;
}
