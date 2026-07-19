import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";
import { AuthShell } from "@/components/auth/auth-shell";
import { signIn } from "@/app/auth/actions";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; message?: string }> }) {
  const { error, message } = await searchParams;
  return <AuthShell title="Welcome back" description="Pick up your learning path right where you left off." footer={<>New to Course Crafter? <Link className="text-emerald-400 hover:text-emerald-300" href="/signup">Create an account</Link></>}>
    {error && <p role="alert" className="mt-6 rounded-md border border-red-400/20 bg-red-400/10 px-3 py-2.5 text-sm text-red-300">{error}</p>}
    {message && <p className="mt-6 rounded-md border border-emerald-400/20 bg-emerald-400/10 px-3 py-2.5 text-sm text-emerald-300">{message}</p>}
    <AuthForm action={signIn} />
  </AuthShell>;
}
