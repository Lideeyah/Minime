import { getFullnodeUrl, SuiClient } from "@mysten/sui/client";
import { SUI_NETWORK } from "@/app/config";

let cachedClient: SuiClient | null = null;

export function getSuiClient() {
  if (cachedClient) {
    return cachedClient;
  }

  const rpcUrl =
    process.env.SUI_RPC_URL ||
    process.env.NEXT_PUBLIC_SUI_RPC_URL ||
    getFullnodeUrl(SUI_NETWORK);

  cachedClient = new SuiClient({ url: rpcUrl });
  return cachedClient;
}
