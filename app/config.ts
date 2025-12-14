// src/app/config.ts

// YOUR Deployed Package ID (The one you saved earlier)
export const PACKAGE_ID =
  "0xe86f0c1bdb22ba89d2d66f50869b503ac1b9c24ef6264162bf0ff1cbf45bedb7";

export const MODULES = {
  // These names must match the 'module minime::identity' in your Move code
  IDENTITY: `${PACKAGE_ID}::identity`,
  MEMORY: `${PACKAGE_ID}::memory`,
  PERMISSIONS: `${PACKAGE_ID}::permissions`,
};

export const SUI_NETWORK = "testnet";
