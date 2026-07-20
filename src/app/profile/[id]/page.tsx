import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookCheck, UserRound } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { DeleteAccount } from "@/components/delete-account";

type Context = { params: Promise<{ id: string }> };

export default async function ProfilePage({ params }: Context) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from("profiles").select("id, full_name, completed_courses, created_at").eq("id", id).maybeSingle();
  if (!profile) notFound();
  const isOwner = user?.id === profile.id;
  const initials = profile.full_name.split(/\s+/).filter(Boolean).slice(0, 2).map((part: string) => part[0]).join("").toUpperCase() || "CC";
  return <main className="min-h-screen bg-[#101211] text-zinc-100"><div className="mx-auto max-w-3xl px-5 py-10"><Link href={isOwner ? "/dashboard" : "/"} className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-emerald-400"><ArrowLeft className="h-4 w-4" />{isOwner ? "Back to dashboard" : "Back"}</Link><section className="mt-10 rounded-xl border border-zinc-800 bg-[#151716] p-6 sm:p-8"><div className="flex items-center gap-4"><span className="grid h-16 w-16 place-items-center rounded-full bg-emerald-400/15 text-lg font-medium text-emerald-300">{initials}</span><div><p className="flex items-center gap-2 text-xs uppercase tracking-wide text-emerald-400"><UserRound className="h-3.5 w-3.5" />Learner profile</p><h1 className="mt-1 text-3xl font-medium">{profile.full_name}</h1><p className="mt-1 text-sm text-zinc-500">Member since {new Date(profile.created_at).toLocaleDateString(undefined, { month: "long", year: "numeric" })}</p></div></div><div className="mt-8 rounded-lg border border-zinc-800 bg-[#101211] p-5"><BookCheck className="h-5 w-5 text-emerald-400" /><p className="mt-3 text-3xl font-medium">{profile.completed_courses}</p><p className="mt-1 text-sm text-zinc-400">Completed {profile.completed_courses === 1 ? "course" : "courses"}</p></div>{isOwner && <DeleteAccount />}</section></div></main>;
}
