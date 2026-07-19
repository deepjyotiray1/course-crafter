"use client";

import { useEffect, useState } from "react";
import {
  ArrowRight, BookOpen, BrainCircuit, Code2, Compass, GraduationCap, Menu,
  Moon, Play, Sparkles, Sun, Target,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { CourseBuilder } from "@/components/course-builder";

const weeks = Array.from({ length: 91 }, (_, index) => (index * 7 + 3) % 5);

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
            <div className="flex items-center gap-2"><button onClick={() => setDark(!dark)} className={`grid h-9 w-9 place-items-center rounded-md border ${dark ? "border-zinc-700 bg-zinc-900 text-zinc-300" : "border-zinc-300 bg-white"}`} aria-label="Toggle theme">{dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</button>{user ? <><Button size="sm" onClick={() => { window.location.href = "/dashboard"; }}>Dashboard</Button><span title={user.name} className="hidden h-8 w-8 place-items-center rounded-full border border-zinc-600 bg-zinc-800 text-xs font-medium sm:grid">{user.name.slice(0, 1).toUpperCase()}</span></> : <><Button variant="outline" size="sm" className={`hidden sm:inline-flex ${!dark ? "border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-100" : ""}`} onClick={() => { window.location.href = "/login"; }}>Sign in</Button><Button size="sm" className="hidden sm:inline-flex" onClick={() => { window.location.href = "/signup"; }}>Create a path <ArrowRight className="h-3.5 w-3.5" /></Button></>}<button onClick={() => setOpen(!open)} className="md:hidden"><Menu className="h-5 w-5" /></button></div>
          </div>
          {open && <div className="border-t border-zinc-800 px-5 py-4 md:hidden"><nav className="grid gap-3 text-sm text-zinc-400"><a href="#how">How it works</a><a href="#paths">Explore paths</a><a href="#progress">Progress</a></nav></div>}
        </header>

        <section className="relative overflow-hidden">
          <div className="grid-fade absolute inset-0 h-[610px] opacity-70" />
          <div className="orb absolute left-1/2 top-16 h-52 w-80 -translate-x-1/2 rounded-full bg-emerald-500/20" />
          <div className="relative mx-auto max-w-6xl px-5 pb-20 pt-20 lg:px-0 lg:pt-28">
            <div className="mx-auto max-w-3xl text-center">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs text-emerald-300"><Sparkles className="h-3 w-3" /> AI-built paths for curious engineers</div>
              <h1 className="text-4xl font-medium tracking-[-.045em] sm:text-6xl lg:text-7xl">Learn the hard stuff.<br /><span className="text-emerald-400">Your way.</span></h1>
              <p className="mx-auto mt-6 max-w-xl text-base leading-7 text-zinc-400 sm:text-lg">Tell Course Crafter what you need to learn and how much time you have. Get an adaptive course that makes every study session count.</p>
              <div className="mt-8 flex justify-center gap-3"><Button size="lg" onClick={() => document.getElementById("builder")?.scrollIntoView()}>Build my learning path <ArrowRight className="h-4 w-4" /></Button><Button variant="outline" size="lg" className={!dark ? "border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-100" : ""}><Play className="h-4 w-4" /> See how it works</Button></div>
              <p className="mt-5 text-xs text-zinc-500">Built for university courses, exams, and pure curiosity.</p>
            </div>
          </div>
        </section>

        <CourseBuilder isDark={dark} />

        <section id="how" className={`border-y ${dark ? "border-zinc-800 bg-[#141615]" : "border-zinc-200 bg-zinc-100"}`}><div className="mx-auto grid max-w-6xl gap-7 px-5 py-20 md:grid-cols-3 lg:px-0"><Feature icon={<Target />} number="01" title="Tell us your goal" text="Choose your branch, subject, topic, deadline, and preferred learning balance." /><Feature icon={<BrainCircuit />} number="02" title="Get your course" text="Our AI turns your syllabus into daily lessons, quizzes, and hands-on exercises." /><Feature icon={<BookOpen />} number="03" title="Learn and adapt" text="Keep momentum with a plan that adjusts to your pace and weak spots." /></div></section>

        <section id="progress" className="mx-auto grid max-w-6xl gap-12 px-5 py-24 lg:grid-cols-[.85fr_1.15fr] lg:px-0"><div><p className="text-sm text-emerald-500">Keep the streak alive</p><h2 className="mt-3 text-3xl font-medium tracking-[-.035em] sm:text-4xl">Progress you can feel.<br />Momentum you can see.</h2><p className="mt-5 max-w-md leading-7 text-zinc-500">Every completed lesson builds a visual record of your effort. Small, consistent sessions become the confidence you bring to an exam.</p><div className="mt-8 flex gap-8"><div><p className="text-2xl font-medium">24</p><p className="mt-1 text-xs text-zinc-500">Lessons completed</p></div><div><p className="text-2xl font-medium">12h</p><p className="mt-1 text-xs text-zinc-500">Focused learning</p></div><div><p className="text-2xl font-medium text-emerald-500">7</p><p className="mt-1 text-xs text-zinc-500">Day streak</p></div></div></div><div className={`rounded-xl border p-5 sm:p-7 ${dark ? "border-zinc-800 bg-[#151716]" : "border-zinc-200 bg-white shadow-sm shadow-zinc-200/60"}`}><div className="flex items-center justify-between"><div><p className="font-medium">Your learning activity</p><p className="mt-1 text-xs text-zinc-500">Last 13 weeks</p></div><span className="rounded-md border border-emerald-400/20 bg-emerald-400/10 px-2 py-1 text-xs text-emerald-500">+18% this month</span></div><div className="mt-8 flex gap-1.5 overflow-hidden">{Array.from({ length: 13 }, (_, col) => <div key={col} className="grid flex-1 gap-1.5">{Array.from({ length: 7 }, (_, row) => { const value = weeks[col * 7 + row]; return <div key={row} className={`aspect-square rounded-[3px] ${value === 0 ? (dark ? "bg-zinc-800" : "bg-zinc-200") : value === 1 ? (dark ? "bg-emerald-900" : "bg-emerald-100") : value === 2 ? (dark ? "bg-emerald-800" : "bg-emerald-300") : value === 3 ? "bg-emerald-600" : "bg-emerald-400"}`} />; })}</div>)}</div><div className="mt-5 flex items-center justify-end gap-2 text-[11px] text-zinc-500">Less <i className={`h-3 w-3 rounded-sm ${dark ? "bg-zinc-800" : "bg-zinc-200"}`} /><i className={`h-3 w-3 rounded-sm ${dark ? "bg-emerald-900" : "bg-emerald-100"}`} /><i className={`h-3 w-3 rounded-sm ${dark ? "bg-emerald-800" : "bg-emerald-300"}`} /><i className="h-3 w-3 rounded-sm bg-emerald-400" /> More</div></div></section>

        <section id="paths" className="mx-auto max-w-6xl px-5 pb-24 lg:px-0"><div className="mb-8 flex items-end justify-between"><div><p className="text-sm text-emerald-500">Made for engineers</p><h2 className="mt-2 text-3xl font-medium tracking-[-.035em]">Start from where you are.</h2></div><Button variant="ghost" className="hidden sm:inline-flex">Browse all subjects <ArrowRight className="h-4 w-4" /></Button></div><div className="grid gap-4 md:grid-cols-3"><PathCard isDark={dark} icon={<Code2 />} title="Computer Science" subjects="DSA · DBMS · Networks · OS" tint="text-sky-400" /><PathCard isDark={dark} icon={<GraduationCap />} title="Mechanical Engineering" subjects="Fluid mechanics · Thermodynamics · DOM" tint="text-amber-400" /><PathCard isDark={dark} icon={<Compass />} title="Civil Engineering" subjects="Soil mechanics · Structural analysis · Geotech" tint="text-violet-400" /></div></section>

        <footer className="border-t border-zinc-800"><div className="mx-auto flex max-w-6xl flex-col gap-5 px-5 py-9 text-sm sm:flex-row sm:items-center sm:justify-between lg:px-0"><a href="#" className="flex items-center gap-2 font-semibold"><span className="grid h-6 w-6 place-items-center rounded bg-emerald-400 text-[#0b2115]"><Compass className="h-3.5 w-3.5" /></span>Course Crafter</a><p className="text-xs text-zinc-500">AI-guided learning paths for the engineers who keep building.</p><div className="flex gap-5 text-xs text-zinc-500"><a href="#">Privacy</a><a href="#">Terms</a><a href="#">Contact</a></div></div></footer>
      </div>
    </main>
  );
}

function Feature({ icon, number, title, text }: { icon: React.ReactNode; number: string; title: string; text: string }) { return <div className="relative"><span className="absolute right-0 text-xs text-zinc-600">{number}</span><span className="grid h-10 w-10 place-items-center rounded-lg border border-emerald-400/20 bg-emerald-400/10 text-emerald-400">{icon}</span><h3 className="mt-5 font-medium">{title}</h3><p className="mt-2 max-w-xs text-sm leading-6 text-zinc-400">{text}</p></div>; }
function PathCard({ icon, title, subjects, tint, isDark }: { icon: React.ReactNode; title: string; subjects: string; tint: string; isDark: boolean }) { return <button className={`group rounded-xl border p-5 text-left transition hover:-translate-y-1 ${isDark ? "border-zinc-800 bg-[#161817] hover:border-zinc-600" : "border-zinc-200 bg-white shadow-sm shadow-zinc-200/40 hover:border-zinc-400"}`}><span className={`grid h-10 w-10 place-items-center rounded-lg ${isDark ? "bg-zinc-800" : "bg-zinc-100"} ${tint}`}>{icon}</span><h3 className="mt-8 font-medium">{title}</h3><p className="mt-2 text-sm leading-6 text-zinc-500">{subjects}</p><span className="mt-5 inline-flex items-center gap-1 text-sm text-zinc-500 group-hover:text-emerald-500">Explore paths <ArrowRight className="h-3.5 w-3.5" /></span></button>; }
