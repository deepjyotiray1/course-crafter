import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try { const supabase = await createClient(); const { data: { user } } = await supabase.auth.getUser(); return NextResponse.json({ user: user ? { name: user.user_metadata.full_name || user.email?.split("@")[0] || "User" } : null }); } catch { return NextResponse.json({ user: null }); }
}
