import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { requestPasswordReset } from "@/app/auth/actions";

export default async function ForgotPasswordPage({ searchParams }: { searchParams: Promise<{ error?: string; message?: string }> }) {
  const { error, message } = await searchParams;
  return <AuthShell title="Reset your password" description="Enter your email and we’ll send you a secure reset link." footer={<Link className="text-emerald-400 hover:text-emerald-300" href="/login">Back to sign in</Link>}>
    {error && <p role="alert" className="mt-6 rounded-md border border-red-400/20 bg-red-400/10 px-3 py-2.5 text-sm text-red-300">{error}</p>}
    {message && <p className="mt-6 rounded-md border border-emerald-400/20 bg-emerald-400/10 px-3 py-2.5 text-sm text-emerald-300">{message}</p>}
    <form action={requestPasswordReset} className="mt-8 space-y-5"><label className="block"><span className="mb-2 block text-sm text-zinc-300">Email address</span><input required name="email" type="email" autoComplete="email" placeholder="you@example.com" className="h-11 w-full rounded-md border border-zinc-700 bg-[#171918] px-3.5 text-sm outline-none placeholder:text-zinc-600 focus:border-emerald-400" /></label><button className="flex h-11 w-full items-center justify-center rounded-md bg-emerald-400 text-sm font-medium text-[#092016] hover:bg-emerald-300">Send reset link</button></form>
  </AuthShell>;
}
