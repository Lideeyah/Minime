"use client";

import { createNetworkConfig, SuiClientProvider, WalletProvider } from "@mysten/dapp-kit";
import { getFullnodeUrl } from "@mysten/sui/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "@mysten/dapp-kit/dist/index.css";
import { ReactNode, useMemo } from "react";
import { SUI_NETWORK } from "@/app/config";

const FALLBACK_NETWORK = (SUI_NETWORK || "testnet") as "devnet" | "testnet" | "mainnet" | "localnet";
const DEFAULT_RPC = getFullnodeUrl(FALLBACK_NETWORK);
const ENV_RPC = process.env.NEXT_PUBLIC_SUI_RPC_URL;
const NETWORK_NAME = process.env.NEXT_PUBLIC_SUI_NETWORK || FALLBACK_NETWORK;

const queryClient = new QueryClient();


function useNetworkConfig() {
    return useMemo(() => {
        const rpcUrl = ENV_RPC || DEFAULT_RPC;
        const { networkConfig } = createNetworkConfig({
            [NETWORK_NAME]: { url: rpcUrl },
        } as Record<string, { url: string }>);
        return networkConfig;
    }, []);
}

export function SuiProvider({ children }: { children: ReactNode }) {
    const networkConfig = useNetworkConfig();

    return (
        <QueryClientProvider client={queryClient}>
            <SuiClientProvider networks={networkConfig} defaultNetwork={NETWORK_NAME}>
                <WalletProvider autoConnect>
                    {children}
                </WalletProvider>
            </SuiClientProvider>
        </QueryClientProvider>
    );
}
