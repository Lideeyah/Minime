import { createHash } from "crypto";
import { Buffer } from "buffer";
import {
  WALRUS_AGGREGATOR_URL,
  WALRUS_DEFAULT_EPOCHS,
  WALRUS_DEFAULT_LABEL,
} from "@/app/config";

const encoder = new TextEncoder();

export type WalrusUploadResult = {
  blobId: string;
  proof: unknown;
  receipt: unknown;
  size: number;
  payloadHash: string;
};

export type WalrusUploadInput = {
  payload: unknown;
  retentionEpochs?: number;
  label?: string;
};

function ensureAggregatorUrl() {
  const url = WALRUS_AGGREGATOR_URL?.trim();
  if (!url) {
    throw new Error("WALRUS_AGGREGATOR_URL env var is required for Walrus uploads");
  }
  return url.replace(/\/$/, "");
}

export async function uploadWalrusBlob(
  input: WalrusUploadInput,
): Promise<WalrusUploadResult> {
  const aggregatorUrl = ensureAggregatorUrl();
  const serializedPayload = serializePayload(input.payload);
  const payloadHash = createHash("sha256").update(serializedPayload).digest("hex");

  const body = {
    blob: Buffer.from(serializedPayload).toString("base64"),
    epochs: input.retentionEpochs ?? WALRUS_DEFAULT_EPOCHS,
    label: input.label ?? WALRUS_DEFAULT_LABEL,
  };

  const response = await fetch(`${aggregatorUrl}/api/v1/store`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  if (!response.ok) {
    const errorBody = await safeReadText(response);
    throw new Error(
      `Walrus upload failed with ${response.status}: ${errorBody || response.statusText}`,
    );
  }

  const result = await response.json();
  const blobId = result.blobId || result.blob_id || result.digest;
  if (!blobId) {
    throw new Error("Walrus response missing blob identifier");
  }

  return {
    blobId,
    proof: result.proof ?? null,
    receipt: result.receipt ?? null,
    size: serializedPayload.length,
    payloadHash,
  };
}

function serializePayload(payload: unknown): Uint8Array {
  if (payload instanceof Uint8Array) {
    return payload;
  }
  if (typeof payload === "string") {
    return encoder.encode(payload);
  }
  return encoder.encode(JSON.stringify(payload ?? {}));
}

async function safeReadText(response: Response) {
  try {
    return await response.text();
  } catch (error) {
    console.warn("Unable to read Walrus error body", error);
    return null;
  }
}
