import { NextResponse } from "next/server";
import { getGoogleTokenRecord } from "@/lib/googleOAuth";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const email = searchParams.get("email");

  if (!email) {
    return NextResponse.json({ error: "email query param required" }, { status: 400 });
  }

  try {
    const googleRecord = await getGoogleTokenRecord(email);
    const payload: Record<string, { status: string; details?: string; lastSync?: string }> = {};

    if (googleRecord) {
      payload.gcal = {
        status: "connected",
        details: `Authorized • scope ${googleRecord.scope ?? "calendar"}`,
        lastSync: googleRecord.updated_at as string | undefined,
      };
    } else {
      payload.gcal = {
        status: "disconnected",
        details: "Connect to sync meetings",
      };
    }

    payload.outlook = {
      status: "limited",
      details: "Outlook integration coming soon",
    };

    return NextResponse.json(payload);
  } catch (error) {
    console.error("Failed to fetch integration status", error);
    return NextResponse.json({ error: "Unable to load integration status" }, { status: 500 });
  }
}
