import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";
import { AuthShell } from "@/components/auth/auth-shell";
import { signUp } from "@/app/auth/actions";

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return <AuthShell title="Create your account" description="Start building a smarter way to learn engineering." footer={<>Already have an account? <Link className="text-emerald-400 hover:text-emerald-300" href="/login">Sign in</Link></>}>
    {error && <p role="alert" className="mt-6 rounded-md border border-red-400/20 bg-red-400/10 px-3 py-2.5 text-sm text-red-300">{error}</p>}
    <AuthForm action={signUp} signup />
    <p className="mt-5 text-center text-xs leading-5 text-zinc-600">By continuing, you agree to our Terms of Service and Privacy Policy.</p>
  </AuthShell>;
}
