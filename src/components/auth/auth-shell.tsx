import Link from "next/link";
import { Compass, Sparkles } from "lucide-react";

export function AuthShell({ children, title, description, footer }: { children: React.ReactNode; title: string; description: string; footer: React.ReactNode }) {
  return (
    <main className="relative grid min-h-screen overflow-hidden bg-[#101211] lg:grid-cols-2">
      <div className="grid-fade absolute inset-0 opacity-50" />
      <section className="relative hidden border-r border-zinc-800 p-10 lg:flex lg:flex-col lg:justify-between">
        <Link href="/" className="relative z-10 flex items-center gap-2 font-semibold tracking-tight"><span className="grid h-7 w-7 place-items-center rounded-md bg-emerald-400 text-[#0b2115]"><Compass className="h-4 w-4" /></span><span className="text-lg">Course Crafter</span></Link>
        <div className="relative z-10 max-w-md pb-12"><span className="mb-6 grid h-11 w-11 place-items-center rounded-xl border border-emerald-400/20 bg-emerald-400/10 text-emerald-400"><Sparkles className="h-5 w-5" /></span><h1 className="text-4xl font-medium leading-tight tracking-[-.04em]">Every engineering goal deserves a clear path.</h1><p className="mt-5 max-w-sm leading-7 text-zinc-400">Build a course around your syllabus, schedule, and learning style — then keep moving with purpose.</p></div>
        <p className="relative z-10 text-xs text-zinc-600">© 2026 Course Crafter. Built for ambitious engineers.</p>
      </section>
      <section className="relative z-10 flex min-h-screen items-center justify-center px-5 py-12">
        <div className="w-full max-w-[390px]"><Link href="/" className="mb-14 flex items-center gap-2 font-semibold lg:hidden"><span className="grid h-7 w-7 place-items-center rounded-md bg-emerald-400 text-[#0b2115]"><Compass className="h-4 w-4" /></span><span className="text-lg">Course Crafter</span></Link><h2 className="text-3xl font-medium tracking-[-.035em]">{title}</h2><p className="mt-2 text-sm leading-6 text-zinc-400">{description}</p>{children}<div className="mt-7 border-t border-zinc-800 pt-6 text-center text-sm text-zinc-500">{footer}</div></div>
      </section>
    </main>
  );
}
