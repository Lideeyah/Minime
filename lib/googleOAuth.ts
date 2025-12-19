import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

export interface GoogleStatePayload {
  email: string;
  redirect: string;
}

const GOOGLE_AUTH_ENDPOINT = "https://accounts.google.com/o/oauth2/v2/auth";
const GOOGLE_TOKEN_ENDPOINT = "https://oauth2.googleapis.com/token";
const GOOGLE_EVENTS_ENDPOINT = "https://www.googleapis.com/calendar/v3/calendars/primary/events";

const SCOPES = ["https://www.googleapis.com/auth/calendar"].join(" ");

const base64url = (value: string) =>
  Buffer.from(value).toString("base64").replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");

export function buildGoogleAuthUrl(state: GoogleStatePayload, origin: string) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    throw new Error("Missing GOOGLE_CLIENT_ID env var");
  }

  const redirectUri = process.env.GOOGLE_REDIRECT_URI ?? `${origin}/api/oauth/google/callback`;
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    access_type: "offline",
    include_granted_scopes: "true",
    prompt: "consent",
    scope: SCOPES,
    state: base64url(JSON.stringify(state)),
  });

  return `${GOOGLE_AUTH_ENDPOINT}?${params.toString()}`;
}

interface TokenResponse {
  access_token: string;
  expires_in: number;
  refresh_token?: string;
  scope?: string;
  token_type: string;
  id_token?: string;
}

export async function exchangeCodeForTokens(code: string, origin: string) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new Error("Missing Google OAuth credentials");
  }

  const redirectUri = process.env.GOOGLE_REDIRECT_URI ?? `${origin}/api/oauth/google/callback`;
  const body = new URLSearchParams({
    code,
    client_id: clientId,
    client_secret: clientSecret,
    redirect_uri: redirectUri,
    grant_type: "authorization_code",
  });

  const response = await fetch(GOOGLE_TOKEN_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Failed to exchange code: ${err}`);
  }

  const tokens = (await response.json()) as TokenResponse;
  return tokens;
}

export async function refreshGoogleAccessToken(refreshToken: string) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new Error("Missing Google OAuth credentials");
  }

  const body = new URLSearchParams({
    refresh_token: refreshToken,
    client_id: clientId,
    client_secret: clientSecret,
    grant_type: "refresh_token",
  });

  const response = await fetch(GOOGLE_TOKEN_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Failed to refresh access token: ${err}`);
  }

  const tokens = (await response.json()) as TokenResponse;
  return tokens;
}

export async function storeGoogleTokens(params: {
  email: string;
  tokens: TokenResponse;
}) {
  const client = getSupabaseAdmin();
  const expiresAt = Date.now() + params.tokens.expires_in * 1000;

  const { error } = await client
    .from("calendar_tokens")
    .upsert(
      {
        email: params.email,
        provider: "google",
        access_token: params.tokens.access_token,
        refresh_token: params.tokens.refresh_token,
        expires_at: expiresAt,
        scope: params.tokens.scope,
        token_type: params.tokens.token_type,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "email" },
    );

  if (error) {
    throw error;
  }
}

export async function getGoogleTokenRecord(email: string) {
  const client = getSupabaseAdmin();
  const { data, error } = await client
    .from("calendar_tokens")
    .select("email, provider, access_token, refresh_token, expires_at, scope, updated_at")
    .eq("email", email)
    .eq("provider", "google")
    .single();

  if (error) {
    return null;
  }
  return data;
}

export async function fetchGoogleEvents(email: string) {
  const record = await getGoogleTokenRecord(email);
  if (!record) {
    throw new Error("No Google Calendar token found for this user");
  }

  let accessToken = record.access_token as string;
  if (record.expires_at && record.expires_at < Date.now() - 60_000) {
    if (!record.refresh_token) {
      throw new Error("Google token expired and no refresh token available");
    }
    const refreshed = await refreshGoogleAccessToken(record.refresh_token as string);
    accessToken = refreshed.access_token;
    await storeGoogleTokens({ email, tokens: { ...refreshed, refresh_token: record.refresh_token as string } });
  }

  const now = new Date().toISOString();
  const params = new URLSearchParams({
    maxResults: "5",
    orderBy: "startTime",
    singleEvents: "true",
    timeMin: now,
  });

  const response = await fetch(`${GOOGLE_EVENTS_ENDPOINT}?${params.toString()}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    next: { revalidate: 0 },
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Failed to fetch calendar events: ${err}`);
  }

  const payload = await response.json();
  return payload;
}
