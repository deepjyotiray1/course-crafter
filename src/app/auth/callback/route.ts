import { type NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const next = request.nextUrl.searchParams.get("next");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (code && url && key) {
    const destination = next?.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
    const response = NextResponse.redirect(new URL(destination, request.url));
    const supabase = createServerClient(url, key, { cookies: { getAll: () => request.cookies.getAll(), setAll: (cookies: { name: string; value: string; options: Record<string, unknown> }[]) => cookies.forEach(({ name, value, options }) => response.cookies.set(name, value, options)) } });
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      return NextResponse.redirect(new URL(`/login?error=${encodeURIComponent("Your confirmation link is invalid or has expired. Please sign in or request a new link.")}`, request.url));
    }
    return response;
  }
  return NextResponse.redirect(new URL("/login?error=We+could+not+confirm+your+email.", request.url));
}
