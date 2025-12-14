
import { NextResponse } from "next/server";
import { getFullnodeUrl, SuiClient } from "@mysten/sui/client";
import {
    DEMO_BANK_BALANCE_NGN,
    DEMO_SUI_ADDRESS,
    MOVE_TARGETS,
    PACKAGE_ID,
    SUI_NETWORK,
} from "@/app/config";

const RPC_URL =
    process.env.SUI_RPC_URL ||
    process.env.NEXT_PUBLIC_SUI_RPC_URL ||
    getFullnodeUrl(SUI_NETWORK);

const demoClient = new SuiClient({ url: RPC_URL });

type RulePayload = {
    trigger: { type: string; amount: number; asset: string };
    action: { type: string; amount: number };
    frequencyMs?: number;
};

const DEFAULT_RULE: RulePayload = {
    trigger: { type: "BALANCE_ABOVE", amount: 100_000, asset: "NGN" },
    action: { type: "BUY_SUI", amount: 50 },
    frequencyMs: 86_400_000,
};

export async function POST(request: Request) {
    try {
        const { ruleId, userId, rule }: { ruleId?: string; userId?: string; rule?: RulePayload } =
            await request.json().catch(() => ({}));

        const activeRule = { ...DEFAULT_RULE, ...(rule || {}) };
        const triggerHit = DEMO_BANK_BALANCE_NGN > activeRule.trigger.amount;

        const [suiBalance, latestCheckpoint] = await Promise.allSettled([
            demoClient.getBalance({ owner: DEMO_SUI_ADDRESS }),
            demoClient.getLatestCheckpointSequenceNumber(),
        ]);

        if (!triggerHit) {
            return NextResponse.json({
                status: "skipped",
                reason: "Condition not met",
                bankBalance: DEMO_BANK_BALANCE_NGN,
            });
        }

        const walrusBlobId = `walrus://${ruleId || "demo"}-${Date.now()}`;
        const ptbPreview = {
            packageId: PACKAGE_ID,
            target: MOVE_TARGETS.mintAutomation,
            arguments: {
                walrus_blob_id: walrusBlobId,
                spending_limit: activeRule.action.amount,
                frequency_ms: activeRule.frequencyMs,
            },
        };

        return NextResponse.json({
            status: "ready",
            userId,
            ruleId,
            rpcUrl: RPC_URL,
            network: SUI_NETWORK,
            walletAddress: DEMO_SUI_ADDRESS,
            bankBalance: DEMO_BANK_BALANCE_NGN,
            suiBalance:
                suiBalance.status === "fulfilled"
                    ? Number(suiBalance.value.totalBalance) / 1_000_000_000
                    : null,
            checkpoint:
                latestCheckpoint.status === "fulfilled" ? latestCheckpoint.value : null,
            ptbPreview,
        });
    } catch (error) {
        console.error("Automation evaluation failed", error);
        return NextResponse.json(
            { error: "Failed to evaluate automation" },
            { status: 500 },
        );
    }
}
