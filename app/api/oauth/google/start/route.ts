import { NextResponse } from "next/server";
import { buildGoogleAuthUrl, GoogleStatePayload } from "@/lib/googleOAuth";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const email = searchParams.get("email");
  const redirect = searchParams.get("redirect") || "/onboarding";

  if (!email) {
    const fallback = new URL(redirect, origin);
    fallback.searchParams.set("integration", "google");
    fallback.searchParams.set("status", "error");
    fallback.searchParams.set("message", "Email required before connecting Google");
    return NextResponse.redirect(fallback);
  }

  try {
    const state: GoogleStatePayload = { email, redirect };
    const authUrl = buildGoogleAuthUrl(state, origin);
    return NextResponse.redirect(authUrl);
  } catch (error) {
    console.error("Failed to start Google OAuth", error);
    const fallback = new URL(redirect, origin);
    fallback.searchParams.set("integration", "google");
    fallback.searchParams.set("status", "error");
    fallback.searchParams.set(
      "message",
      error instanceof Error ? error.message : "Unable to start Google OAuth",
    );
    return NextResponse.redirect(fallback);
  }
}
