// src/app/config.ts

// YOUR Deployed Package ID (The one you saved earlier)
export const PACKAGE_ID =
  "0xe86f0c1bdb22ba89d2d66f50869b503ac1b9c24ef6264162bf0ff1cbf45bedb7";

/**
 * Core Move modules + entry functions that the UI references when previewing
 * sponsored transactions. Keeping them centralized avoids "MODULES" runtime
 * errors when individual components forget to import the map.
 */
export const MODULES = {
  CORE: `${PACKAGE_ID}::core`,
};

export const MOVE_TARGETS = {
  mintIdentity: `${MODULES.CORE}::mint_identity`,
  mintPermission: `${MODULES.CORE}::mint_permission`,
  mintMemory: `${MODULES.CORE}::mint_memory`,
  mintAutomation: `${MODULES.CORE}::mint_automation`,
};

export const SUI_NETWORK =
  (process.env.NEXT_PUBLIC_SUI_NETWORK as
    | "devnet"
    | "testnet"
    | "mainnet"
    | "localnet") || "testnet";

export const DEMO_SUI_ADDRESS =
  process.env.NEXT_PUBLIC_SUI_DEMO_ADDRESS ||
  "0x2ad943ae3d9874ba16688a8e0689d1b2a4a1e50a3de3458ed0d89c894c6b8a74";

export const DEMO_BANK_BALANCE_NGN = 250000;
