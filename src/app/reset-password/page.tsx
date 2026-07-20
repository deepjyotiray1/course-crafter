import { AuthShell } from "@/components/auth/auth-shell";
import { updatePassword } from "@/app/auth/actions";

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return <AuthShell title="Choose a new password" description="Use at least six characters and keep it somewhere safe." footer={<>Your new password will sign you in.</>}>
    {error && <p role="alert" className="mt-6 rounded-md border border-red-400/20 bg-red-400/10 px-3 py-2.5 text-sm text-red-300">{error}</p>}
    <form action={updatePassword} className="mt-8 space-y-5"><label className="block"><span className="mb-2 block text-sm text-zinc-300">New password</span><input required minLength={6} name="password" type="password" autoComplete="new-password" placeholder="At least 6 characters" className="h-11 w-full rounded-md border border-zinc-700 bg-[#171918] px-3.5 text-sm outline-none placeholder:text-zinc-600 focus:border-emerald-400" /></label><button className="flex h-11 w-full items-center justify-center rounded-md bg-emerald-400 text-sm font-medium text-[#092016] hover:bg-emerald-300">Update password</button></form>
  </AuthShell>;
}
