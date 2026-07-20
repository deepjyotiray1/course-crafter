"use client";

import { useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";

export function AuthForm({ action, signup = false }: { action: (data: FormData) => void | Promise<void>; signup?: boolean }) {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  return <form action={async (data) => { setLoading(true); await action(data); }} className="mt-8 space-y-4">
    {signup && <label className="block"><span className="mb-2 block text-sm text-zinc-300">Full name</span><input required name="name" autoComplete="name" placeholder="Aarav Sharma" className="h-11 w-full rounded-md border border-zinc-700 bg-[#171918] px-3.5 text-sm outline-none placeholder:text-zinc-600 focus:border-emerald-400" /></label>}
    <label className="block"><span className="mb-2 block text-sm text-zinc-300">Email address</span><input required name="email" type="email" autoComplete="email" placeholder="you@example.com" className="h-11 w-full rounded-md border border-zinc-700 bg-[#171918] px-3.5 text-sm outline-none placeholder:text-zinc-600 focus:border-emerald-400" /></label>
    <label className="block"><span className="mb-2 block text-sm text-zinc-300">Password</span><span className="relative block"><input required minLength={6} name="password" type={showPassword ? "text" : "password"} autoComplete={signup ? "new-password" : "current-password"} placeholder={signup ? "At least 6 characters" : "Enter your password"} className="h-11 w-full rounded-md border border-zinc-700 bg-[#171918] px-3.5 pr-11 text-sm outline-none placeholder:text-zinc-600 focus:border-emerald-400" /><button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-3 text-zinc-500 hover:text-zinc-300" aria-label="Show password">{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></span></label>
    {!signup && <div className="text-right"><a href="/forgot-password" className="text-xs text-emerald-400 hover:text-emerald-300">Forgot your password?</a></div>}
    <button disabled={loading} className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-md bg-emerald-400 text-sm font-medium text-[#092016] transition hover:bg-emerald-300 disabled:opacity-70">{loading && <Loader2 className="h-4 w-4 animate-spin" />}{signup ? "Create account" : "Sign in"}</button>
  </form>;
}
