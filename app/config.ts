// src/app/config.ts

// YOUR Deployed Package ID (The one you saved earlier)
export const PACKAGE_ID =
  "0xe86f0c1bdb22ba89d2d66f50869b503ac1b9c24ef6264162bf0ff1cbf45bedb7";

const KNOWN_NETWORKS = new Set(["devnet", "testnet", "mainnet", "localnet"]);
const rawNetwork = process.env.NEXT_PUBLIC_SUI_NETWORK;

export const SUI_NETWORK = (
  KNOWN_NETWORKS.has((rawNetwork || "testnet").toLowerCase())
    ? (rawNetwork?.toLowerCase() as "devnet" | "testnet" | "mainnet" | "localnet")
    : "testnet"
);

export const CUSTOM_NETWORK_RPC =
  rawNetwork && !KNOWN_NETWORKS.has(rawNetwork.toLowerCase()) ? rawNetwork : undefined;

/**
 * Core Move modules + entry functions surfaced to the UI.
 */
export const MODULES = {
  MINIME: `${PACKAGE_ID}::minime`,
  MEMORY: `${PACKAGE_ID}::memory`,
  AUTOMATION: `${PACKAGE_ID}::automation`,
  IDENTITY: `${PACKAGE_ID}::identity`,
};

export const MOVE_TARGETS = {
  initUser: `${MODULES.MINIME}::init_user`,
  createVoiceMemory: `${MODULES.MINIME}::create_voice_memory`,
  createReminder: `${MODULES.MINIME}::create_reminder`,
  createRecurringTask: `${MODULES.MINIME}::create_recurring_task`,
};

export const MINIME_IDENTITY_ID =
  process.env.NEXT_PUBLIC_MINIME_IDENTITY_ID ||
  "0x0d5c0d9b57d280d3622844b61f38bda7b249ddcd9c1a4f84cfb46a6a2d1c6d42";

export const DEMO_SUI_ADDRESS =
  process.env.NEXT_PUBLIC_SUI_DEMO_ADDRESS ||
  "0x2ad943ae3d9874ba16688a8e0689d1b2a4a1e50a3de3458ed0d89c894c6b8a74";

export const DEMO_BANK_BALANCE_NGN = 250000;

const DAY_MS = 24 * 60 * 60 * 1000;

export const VOICE_MEMORY_TTL_MS = Number(
  process.env.VOICE_MEMORY_TTL_MS ?? 30 * DAY_MS,
);

export const WALRUS_AGGREGATOR_URL = process.env.WALRUS_AGGREGATOR_URL || "";
export const WALRUS_DEFAULT_EPOCHS = Math.max(
  1,
  Number(process.env.WALRUS_EPOCHS ?? 1),
);
export const WALRUS_DEFAULT_LABEL = process.env.WALRUS_LABEL || "voice-action";

export const SUI_CLOCK_OBJECT_ID =
  process.env.SUI_CLOCK_OBJECT_ID || "0x6";
export const SUI_VOICE_ACTION_GAS_BUDGET = Number(
  process.env.SUI_VOICE_ACTION_GAS_BUDGET ?? 50_000_000,
);
