import { TransactionBlock } from "@mysten/sui.js/transactions";
import { Ed25519Keypair } from "@mysten/sui.js/keypairs/ed25519";
import { bcs } from "@mysten/sui.js/bcs";
import {
  fromB64,
  normalizeSuiAddress,
} from "@mysten/sui.js/utils";
import { decodeSuiPrivateKey } from "@mysten/sui.js/cryptography";
import { getSuiClient } from "@/lib/sui/client";
import {
  MINIME_IDENTITY_ID,
  MOVE_TARGETS,
  SUI_CLOCK_OBJECT_ID,
  SUI_VOICE_ACTION_GAS_BUDGET,
  VOICE_MEMORY_TTL_MS,
} from "@/app/config";
import { Buffer } from "buffer";

const encoder = new TextEncoder();
let cachedKeypair: Ed25519Keypair | null = null;

export type VoiceMemoryExecutionParams = {
  identityId?: string;
  title: string;
  walrusBlobId: string;
  contentHashHex: string;
  contentSize: number;
  tags?: string[];
  expiresAtMs?: number;
};

export type VoiceMemoryExecutionResult = Awaited<
  ReturnType<typeof executeVoiceMemoryTransaction>
>;

export async function executeVoiceMemoryTransaction(
  params: VoiceMemoryExecutionParams,
) {
  const client = getSuiClient();
  const keypair = getVoiceActionKeypair();
  const sender = keypair.toSuiAddress();
  const identityId = normalizeSuiAddress(params.identityId ?? MINIME_IDENTITY_ID);
  const titleBytes = Array.from(toBytes(params.title));
  const walrusBytes = Array.from(toBytes(params.walrusBlobId));
  const contentHashBytes = Array.from(hexToBytes(params.contentHashHex));

  if (contentHashBytes.length !== 32) {
    throw new Error("Walrus payload hash must resolve to 32 bytes (sha256)");
  }

  const tags = params.tags && params.tags.length > 0 ? params.tags : ["voice", "agent"];
  const expiresAt = BigInt(
    params.expiresAtMs ?? Date.now() + VOICE_MEMORY_TTL_MS,
  );

  const tx = new TransactionBlock();
  tx.setSenderIfNotSet(sender);
  tx.setGasBudget(SUI_VOICE_ACTION_GAS_BUDGET);

  tx.moveCall({
    target: MOVE_TARGETS.createVoiceMemory,
    arguments: [
      tx.pure(bcs.ser("address", identityId).toBytes()),
      tx.pure(bcs.ser("vector<u8>", titleBytes).toBytes()),
      tx.pure(bcs.ser("vector<u8>", walrusBytes).toBytes()),
      tx.pure(bcs.ser("vector<u8>", contentHashBytes).toBytes()),
      tx.pure(bcs.ser("u64", BigInt(params.contentSize)).toBytes()),
      tx.pure(
        bcs
          .ser(
            "vector<vector<u8>>",
            tags.map((tag) => Array.from(toBytes(tag))),
          )
          .toBytes(),
      ),
      tx.pure(bcs.ser("u64", expiresAt).toBytes()),
      tx.object(SUI_CLOCK_OBJECT_ID),
    ],
  });

  const result = await client.signAndExecuteTransactionBlock({
    transactionBlock: tx,
    signer: keypair,
    options: {
      showEvents: true,
      showEffects: true,
      showObjectChanges: false,
    },
    requestType: "WaitForLocalExecution",
  });

  return result;
}

function toBytes(value: string): Uint8Array {
  return encoder.encode(value);
}

function hexToBytes(hex: string): Uint8Array {
  const cleanHex = hex.startsWith("0x") ? hex.slice(2) : hex;
  if (cleanHex.length % 2 !== 0) {
    throw new Error("Invalid hex string provided for content hash");
  }
  return new Uint8Array(Buffer.from(cleanHex, "hex"));
}

function getVoiceActionKeypair() {
  if (cachedKeypair) {
    return cachedKeypair;
  }

  const secret = process.env.SUI_VOICE_ACTION_PRIVATE_KEY;
  if (!secret) {
    throw new Error("SUI_VOICE_ACTION_PRIVATE_KEY env var is required to sign PTBs");
  }

  const secretKeyBytes = decodeSecret(secret);
  cachedKeypair = Ed25519Keypair.fromSecretKey(secretKeyBytes);
  return cachedKeypair;
}

function decodeSecret(secret: string): Uint8Array {
  if (secret.startsWith("suiprivkey")) {
    const { secretKey } = decodeSuiPrivateKey(secret);
    return secretKey;
  }
  if (secret.startsWith("0x")) {
    return new Uint8Array(Buffer.from(secret.slice(2), "hex"));
  }
  return fromB64(secret);
}
