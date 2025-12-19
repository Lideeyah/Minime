import { NextResponse } from "next/server";
import { fetchGoogleEvents } from "@/lib/googleOAuth";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const email = searchParams.get("email");

  if (!email) {
    return NextResponse.json({ error: "email query param required" }, { status: 400 });
  }

  try {
    const events = await fetchGoogleEvents(email);
    const client = getSupabaseAdmin();
    await client
      .from("calendar_tokens")
      .update({ last_synced_at: new Date().toISOString() })
      .eq("email", email)
      .eq("provider", "google");

    return NextResponse.json({ events });
  } catch (error) {
    console.error("Failed to fetch Google Calendar events", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to fetch events" },
      { status: 500 },
    );
  }
}
