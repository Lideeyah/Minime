import { NextResponse } from "next/server";
import { MINIME_IDENTITY_ID } from "@/app/config";
import { uploadWalrusBlob } from "@/lib/walrus/client";
import { executeVoiceMemoryTransaction } from "@/lib/sui/voiceAction";
import { persistVoiceActionRecord } from "@/lib/voiceActions";

type VoiceActionRequest = {
  command: string;
  title?: string;
  identityId?: string;
  tags?: string[];
  retentionEpochs?: number;
  metadata?: Record<string, unknown>;
  expiresAtMs?: number;
};

const FALLBACK_TAGS = ["voice", "agent"];

export async function POST(request: Request) {
  let payload: VoiceActionRequest;
  try {
    payload = await request.json();
  } catch (error) {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const rawCommand = payload.command?.trim();
  if (!rawCommand) {
    return NextResponse.json({ error: "command is required" }, { status: 400 });
  }

  const identityId = payload.identityId ?? MINIME_IDENTITY_ID;
  const tags = payload.tags && payload.tags.length > 0 ? payload.tags : FALLBACK_TAGS;
  const title = payload.title?.trim() || `Voice memory - ${new Date().toLocaleString()}`;
  const metadata = payload.metadata ?? {};

  let walrusResult: Awaited<ReturnType<typeof uploadWalrusBlob>> | null = null;
  try {
    walrusResult = await uploadWalrusBlob({
      payload: {
        command: rawCommand,
        identityId,
        tags,
        metadata,
        capturedAt: new Date().toISOString(),
      },
      retentionEpochs: payload.retentionEpochs,
    });

    await persistVoiceActionRecord({
      status: "walrus_uploaded",
      command: rawCommand,
      identityId,
      walrusBlobId: walrusResult.blobId,
      walrusPayloadHash: walrusResult.payloadHash,
      walrusProof: walrusResult.proof,
      walrusReceipt: walrusResult.receipt,
      walrusSizeBytes: walrusResult.size,
      metadata,
    });

    const execution = await executeVoiceMemoryTransaction({
      identityId,
      title,
      walrusBlobId: walrusResult.blobId,
      contentHashHex: walrusResult.payloadHash,
      contentSize: walrusResult.size,
      tags,
      expiresAtMs: payload.expiresAtMs,
    });

    await persistVoiceActionRecord({
      status: "submitted",
      command: rawCommand,
      identityId,
      walrusBlobId: walrusResult.blobId,
      walrusPayloadHash: walrusResult.payloadHash,
      walrusProof: walrusResult.proof,
      walrusReceipt: walrusResult.receipt,
      walrusSizeBytes: walrusResult.size,
      ptbDigest: execution.digest,
      checkpoint: execution.checkpoint ?? null,
      metadata,
    });

    const memoryEvent = execution.events?.find((event) =>
      event.type?.includes("::memory::"),
    );
    const automationEvent = execution.events?.find((event) =>
      event.type?.includes("::automation::"),
    );

    return NextResponse.json({
      command: rawCommand,
      digest: execution.digest,
      checkpoint: execution.checkpoint ?? null,
      walrusBlobId: walrusResult.blobId,
      walrusPayloadHash: walrusResult.payloadHash,
      walrusProof: walrusResult.proof,
      walrusReceipt: walrusResult.receipt,
      latestMemory: memoryEvent ?? null,
      latestAutomation: automationEvent ?? null,
      events: execution.events ?? [],
    });
  } catch (error) {
    console.error("Voice action execution failed", error);
    await persistVoiceActionRecord({
      status: "failed",
      command: rawCommand,
      identityId,
      walrusBlobId: walrusResult?.blobId,
      walrusPayloadHash: walrusResult?.payloadHash,
      walrusProof: walrusResult?.proof,
      walrusReceipt: walrusResult?.receipt,
      walrusSizeBytes: walrusResult?.size,
      errorMessage: error instanceof Error ? error.message : "Unknown error",
      metadata,
    });

    return NextResponse.json(
      { error: "Unable to execute voice action" },
      { status: 500 },
    );
  }
}
