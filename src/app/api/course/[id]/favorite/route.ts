import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

type Context = { params: Promise<{ id: string }> };
const schema = z.object({ favorite: z.boolean() });

export async function POST(request: Request, { params }: Context) {
  const body = schema.safeParse(await request.json());
  if (!body.success) return NextResponse.json({ error: "Invalid favorite request." }, { status: 422 });
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { error } = await supabase.from("courses").update({ is_favorite: body.data.favorite }).eq("id", id).eq("user_id", user.id);
  return error ? NextResponse.json({ error: "Could not update favorite." }, { status: 500 }) : NextResponse.json({ ok: true });
}
