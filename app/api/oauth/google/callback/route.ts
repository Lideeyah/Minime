import { NextResponse } from "next/server";
import {
  exchangeCodeForTokens,
  storeGoogleTokens,
  GoogleStatePayload,
} from "@/lib/googleOAuth";

const decodeState = (value: string | null): GoogleStatePayload | null => {
  if (!value) return null;
  try {
    const json = Buffer.from(value, "base64").toString("utf-8");
    return JSON.parse(json);
  } catch {
    return null;
  }
};

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const state = decodeState(searchParams.get("state"));
  const code = searchParams.get("code");
  const error = searchParams.get("error");

  const redirectTarget = new URL(state?.redirect || "/onboarding", origin);
  redirectTarget.searchParams.set("integration", "google");

  if (error) {
    redirectTarget.searchParams.set("status", "error");
    redirectTarget.searchParams.set("message", error);
    return NextResponse.redirect(redirectTarget);
  }

  if (!code || !state?.email) {
    redirectTarget.searchParams.set("status", "error");
    redirectTarget.searchParams.set("message", "Missing code or email during Google OAuth");
    return NextResponse.redirect(redirectTarget);
  }

  try {
    const tokens = await exchangeCodeForTokens(code, origin);
    await storeGoogleTokens({ email: state.email, tokens });
    redirectTarget.searchParams.set("status", "success");
  } catch (err) {
    console.error("Google OAuth callback failed", err);
    redirectTarget.searchParams.set("status", "error");
    redirectTarget.searchParams.set(
      "message",
      err instanceof Error ? err.message : "Google OAuth failed",
    );
  }

  return NextResponse.redirect(redirectTarget);
}
