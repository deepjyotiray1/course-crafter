"use client";

import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function DeleteAccount() {
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  async function removeAccount() {
    if (confirmation !== "DELETE") return;
    setDeleting(true);
    setError(null);
    try {
      const response = await fetch("/api/account", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ confirmation }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not delete your account.");
      await createClient().auth.signOut();
      window.location.assign("/");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not delete your account."); } finally { setDeleting(false); }
  }
  return <section className="mt-10 rounded-xl border border-red-400/25 bg-red-400/5 p-5"><h2 className="flex items-center gap-2 font-medium text-red-200"><Trash2 className="h-4 w-4" />Delete account</h2><p className="mt-2 max-w-xl text-sm leading-6 text-zinc-400">This permanently deletes your courses, lessons, quiz results, and account. This cannot be undone.</p><label className="mt-4 block max-w-sm"><span className="mb-2 block text-xs text-zinc-400">Type <strong className="text-zinc-200">DELETE</strong> to confirm</span><input value={confirmation} onChange={(event) => setConfirmation(event.target.value)} placeholder="DELETE" className="h-10 w-full rounded-md border border-zinc-700 bg-[#101211] px-3 text-sm text-zinc-100 outline-none focus:border-red-300" /></label><button type="button" onClick={removeAccount} disabled={confirmation !== "DELETE" || deleting} className="mt-4 inline-flex h-10 items-center gap-2 rounded-md bg-red-400 px-3 text-sm font-medium text-[#2c0909] hover:bg-red-300 disabled:cursor-not-allowed disabled:opacity-50">{deleting && <Loader2 className="h-4 w-4 animate-spin" />}Delete my account</button>{error && <p role="alert" className="mt-3 text-sm text-red-300">{error}</p>}</section>;
}
