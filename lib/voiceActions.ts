import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

export type VoiceActionStatus =
  | "walrus_uploaded"
  | "submitted"
  | "failed";

export type VoiceActionRecord = {
  status: VoiceActionStatus;
  command?: string;
  identityId?: string;
  walrusBlobId?: string;
  walrusPayloadHash?: string;
  walrusProof?: unknown;
  walrusReceipt?: unknown;
  walrusSizeBytes?: number;
  ptbDigest?: string;
  checkpoint?: string | null;
  errorMessage?: string;
  metadata?: Record<string, unknown>;
};

export async function persistVoiceActionRecord(record: VoiceActionRecord) {
  try {
    const client = getSupabaseAdmin();
    await client.from("voice_actions").insert({
      status: record.status,
      command: record.command,
      identity_id: record.identityId,
      walrus_blob_id: record.walrusBlobId,
      walrus_payload_hash: record.walrusPayloadHash,
      walrus_proof: record.walrusProof ?? null,
      walrus_receipt: record.walrusReceipt ?? null,
      walrus_size_bytes: record.walrusSizeBytes ?? null,
      ptb_digest: record.ptbDigest ?? null,
      checkpoint: record.checkpoint ?? null,
      error_message: record.errorMessage ?? null,
      metadata: record.metadata ?? null,
      created_at: new Date().toISOString(),
    });
  } catch (error) {
    console.warn("Unable to persist voice action metadata", error);
  }
}
