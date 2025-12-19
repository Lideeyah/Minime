"use client";

import { createNetworkConfig, SuiClientProvider, WalletProvider } from "@mysten/dapp-kit";
import { getFullnodeUrl } from "@mysten/sui/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "@mysten/dapp-kit/dist/index.css";
import { ReactNode, useMemo } from "react";
import { CUSTOM_NETWORK_RPC, SUI_NETWORK } from "@/app/config";

const DEFAULT_RPC = getFullnodeUrl(SUI_NETWORK);
const ENV_RPC = process.env.NEXT_PUBLIC_SUI_RPC_URL || CUSTOM_NETWORK_RPC;
const NETWORK_NAME = SUI_NETWORK;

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
