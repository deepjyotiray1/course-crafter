"use client";

import { useEffect, useState } from "react";
import {
  ArrowRight, BookOpen, BrainCircuit, Code2, Compass, GraduationCap, Menu,
  Moon, Play, Sparkles, Sun, Target,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { CourseBuilder } from "@/components/course-builder";

export default function Home() {
  const [dark, setDark] = useState(true);
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<{ name: string } | null>(null);
  useEffect(() => { fetch("/api/auth/user").then((response) => response.json()).then((data) => setUser(data.user)).catch(() => undefined); }, []);

  return (
    <main className={dark ? "dark min-h-screen bg-[#101211]" : "min-h-screen bg-[#fafaf9] text-zinc-950"}>
      <div className={`min-h-screen transition-colors ${dark ? "text-zinc-100" : "text-zinc-900"}`}>
        <header className={`sticky top-0 z-30 border-b backdrop-blur-xl ${dark ? "border-zinc-800/80 bg-[#101211]/85" : "border-zinc-200 bg-[#fafaf9]/85"}`}>
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 lg:px-0">
            <a href="#" className="flex items-center gap-2 font-semibold tracking-tight"><span className="grid h-7 w-7 place-items-center rounded-md bg-emerald-400 text-[#0b2115]"><Compass className="h-4 w-4" /></span><span className="text-lg">Course Crafter</span></a>
            <nav className="hidden items-center gap-7 text-sm text-zinc-400 md:flex"><a href="#how" className="hover:text-zinc-100">How it works</a><a href="#paths" className="hover:text-zinc-100">Explore paths</a><a href="#progress" className="hover:text-zinc-100">Progress</a></nav>
            <div className="flex items-center gap-2"><button onClick={() => setDark(!dark)} className={`grid h-9 w-9 place-items-center rounded-md border ${dark ? "border-zinc-700 bg-zinc-900 text-zinc-300" : "border-zinc-300 bg-white"}`} aria-label="Toggle theme">{dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</button>{user ? <><Button size="sm" onClick={() => { window.location.href = "/dashboard"; }}>Dashboard</Button><span title={user.name} className="hidden h-8 w-8 place-items-center rounded-full border border-zinc-600 bg-zinc-800 text-xs font-medium text-zinc-100 sm:grid">{user.name.slice(0, 1).toUpperCase()}</span></> : <><Button size="sm" className="inline-flex" onClick={() => { window.location.href = "/signup"; }}>Sign up <ArrowRight className="h-3.5 w-3.5" /></Button></>}<button onClick={() => setOpen(!open)} className="md:hidden"><Menu className="h-5 w-5" /></button></div>
          </div>
          {open && <div className="border-t border-zinc-800 px-5 py-4 md:hidden"><nav className="grid gap-3 text-sm text-zinc-400"><a href="#how">How it works</a><a href="#paths">Explore paths</a><a href="#progress">Progress</a></nav></div>}
        </header>

        <section className="relative overflow-hidden">
          <div className="grid-fade absolute inset-0 h-[610px] opacity-70" />
          <div className="orb absolute left-1/2 top-16 h-52 w-80 -translate-x-1/2 rounded-full bg-emerald-500/20" />
          <div className="relative mx-auto max-w-6xl px-5 pb-20 pt-20 lg:px-0 lg:pt-28">
            <div className="mx-auto max-w-3xl text-center">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs text-emerald-300"><Sparkles className="h-3 w-3" /> AI-generated study plans for engineering topics</div>
              <h1 className="text-4xl font-medium tracking-[-.045em] sm:text-6xl lg:text-7xl">Plan what to learn.<br /><span className="text-emerald-400">Then get started.</span></h1>
              <p className="mx-auto mt-6 max-w-xl text-base leading-7 text-zinc-400 sm:text-lg">Choose an engineering subject, topic, study time, level, and learning formats. Get an ordered course outline, source-based lesson guides, and progress tracking.</p>
              <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center"><Button size="lg" onClick={() => document.getElementById("builder")?.scrollIntoView()}>Build my learning path <ArrowRight className="h-4 w-4" /></Button><Button variant="outline" size="lg" className={!dark ? "border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-100" : ""} onClick={() => document.getElementById("how")?.scrollIntoView()}><Play className="h-4 w-4" /> See how it works</Button></div>
              <p className="mt-5 text-xs text-zinc-500">Built for university courses, exams, and pure curiosity.</p>
            </div>
          </div>
        </section>

        <CourseBuilder isDark={dark} />

        <section id="how" className={`border-y ${dark ? "border-zinc-800 bg-[#141615]" : "border-zinc-200 bg-zinc-100"}`}><div className="mx-auto grid max-w-6xl gap-7 px-5 py-20 md:grid-cols-3 lg:px-0"><Feature icon={<Target />} number="01" title="Set your study preferences" text="Choose an engineering branch, subject, topics, available hours, current level, and learning formats." /><Feature icon={<BrainCircuit />} number="02" title="Get a course outline" text="AI creates an ordered outline with lesson objectives and estimated durations based on your inputs." /><Feature icon={<BookOpen />} number="03" title="Study and track progress" text="Open lessons built from online articles. Theory lessons can have source-based quizzes; completion and results are saved." /></div></section>

        <section id="progress" className="mx-auto grid max-w-6xl gap-12 px-5 py-24 lg:grid-cols-[.85fr_1.15fr] lg:px-0"><div><p className="text-sm text-emerald-500">Your learning library</p><h2 className="mt-3 text-3xl font-medium tracking-[-.035em] sm:text-4xl">Keep your courses<br />and progress together.</h2><p className="mt-5 max-w-md leading-7 text-zinc-500">Your dashboard shows lesson completion and saved quiz results. Your profile summarizes completed lessons, activity, streak, and XP based on your recorded progress.</p></div><div className={`rounded-xl border p-5 sm:p-7 ${dark ? "border-zinc-800 bg-[#151716]" : "border-zinc-200 bg-white shadow-sm shadow-zinc-200/60"}`}><p className="font-medium">In your learning library</p><ul className="mt-5 space-y-4 text-sm text-zinc-400"><li><span className="font-medium text-zinc-200">Course progress</span><br />See how many lessons you have completed in each course.</li><li><span className="font-medium text-zinc-200">Quiz results</span><br />Review saved scores and topic summaries for theory lessons.</li><li><span className="font-medium text-zinc-200">Activity profile</span><br />View a completion activity calendar, current streak, and XP calculated from completed lessons.</li></ul></div></section>

        <section id="paths" className="mx-auto max-w-6xl px-5 pb-24 lg:px-0"><div className="mb-8 flex items-end justify-between"><div><p className="text-sm text-emerald-500">Example subjects</p><h2 className="mt-2 text-3xl font-medium tracking-[-.035em]">Choose what you want to study.</h2></div><a href="#builder" className="hidden items-center gap-2 text-sm text-zinc-500 hover:text-emerald-500 sm:inline-flex">Choose a subject <ArrowRight className="h-4 w-4" /></a></div><div className="grid gap-4 md:grid-cols-3"><PathCard isDark={dark} icon={<Code2 />} title="Computer Science" subjects="Data Structures & Algorithms · Computer Networks · Operating Systems" tint="text-sky-400" /><PathCard isDark={dark} icon={<GraduationCap />} title="Mechanical Engineering" subjects="Fluid Mechanics · Thermodynamics · Machine Design" tint="text-amber-400" /><PathCard isDark={dark} icon={<Compass />} title="Civil Engineering" subjects="Soil Mechanics · Structural Analysis · Transportation Engineering" tint="text-violet-400" /></div></section>

        <footer className="border-t border-zinc-800"><div className="mx-auto flex max-w-6xl flex-col gap-5 px-5 py-9 text-sm sm:flex-row sm:items-center sm:justify-between lg:px-0"><a href="#" className="flex items-center gap-2 font-semibold"><span className="grid h-6 w-6 place-items-center rounded bg-emerald-400 text-[#0b2115]"><Compass className="h-3.5 w-3.5" /></span>Course Crafter</a><p className="text-xs text-zinc-500">AI-guided study plans for engineering topics.</p></div></footer>
      </div>
    </main>
  );
}

function Feature({ icon, number, title, text }: { icon: React.ReactNode; number: string; title: string; text: string }) { return <div className="relative"><span className="absolute right-0 text-xs text-zinc-600">{number}</span><span className="grid h-10 w-10 place-items-center rounded-lg border border-emerald-400/20 bg-emerald-400/10 text-emerald-400">{icon}</span><h3 className="mt-5 font-medium">{title}</h3><p className="mt-2 max-w-xs text-sm leading-6 text-zinc-400">{text}</p></div>; }
function PathCard({ icon, title, subjects, tint, isDark }: { icon: React.ReactNode; title: string; subjects: string; tint: string; isDark: boolean }) { return <a href="#builder" className={`group block rounded-xl border p-5 text-left transition hover:-translate-y-1 ${isDark ? "border-zinc-800 bg-[#161817] hover:border-zinc-600" : "border-zinc-200 bg-white shadow-sm shadow-zinc-200/40 hover:border-zinc-400"}`}><span className={`grid h-10 w-10 place-items-center rounded-lg ${isDark ? "bg-zinc-800" : "bg-zinc-100"} ${tint}`}>{icon}</span><h3 className="mt-8 font-medium">{title}</h3><p className="mt-2 text-sm leading-6 text-zinc-500">{subjects}</p><span className="mt-5 inline-flex items-center gap-1 text-sm text-zinc-500 group-hover:text-emerald-500">Create a course <ArrowRight className="h-3.5 w-3.5" /></span></a>; }
