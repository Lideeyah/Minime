"use client";

import { useState } from "react";
import { AlertCircle, ArrowRight, CheckCircle2, Loader2, Activity } from "lucide-react";
import { MOVE_TARGETS } from "@/app/config";
import { useSuiFeed } from "@/hooks/useSuiFeed";

type AutomationResult = {
    status: string;
    rpcUrl?: string;
    network?: string;
    walletAddress?: string;
    bankBalance?: number;
    suiBalance?: number | null;
    checkpoint?: string | null;
    ptbPreview?: {
        target: string;
        arguments: Record<string, unknown>;
    };
    reason?: string;
};

const initialForm = {
    triggerType: "BALANCE_ABOVE",
    triggerValue: "100000",
    actionType: "BUY_SUI",
    actionAmount: "50",
    frequencyMs: "86400000",
};

const shorten = (value?: string | number, chars = 4) => {
    if (!value && value !== 0) return "—";
    const stringValue = String(value);
    return stringValue.length <= chars * 2
        ? stringValue
        : `${stringValue.slice(0, chars)}…${stringValue.slice(-chars)}`;
};

const formatEventType = (type?: string) => {
    if (!type) return "Automation";
    const parts = type.split("::");
    return parts[parts.length - 1];
};

const formatEventTime = (timestamp?: number) => {
    if (!timestamp) return "now";
    return new Date(timestamp).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
    });
};

export default function AutomationBuilder() {
    const [form, setForm] = useState(initialForm);
    const [result, setResult] = useState<AutomationResult | null>(null);
    const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
        "idle",
    );
    const [error, setError] = useState<string | null>(null);
    const { data: suiFeed, isLoading: feedLoading, error: feedError } = useSuiFeed(20000);
    const automationSignals = suiFeed?.automations?.slice(0, 3) ?? [];

    const updateField = (field: keyof typeof form, value: string) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const activateRule = async () => {
        setStatus("loading");
        setError(null);
        setResult(null);

        try {
            const response = await fetch("/api/automations/evaluate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    rule: {
                        trigger: {
                            type: form.triggerType,
                            amount: Number(form.triggerValue) || 0,
                            asset: form.triggerType.includes("BALANCE") ? "NGN" : "SUI",
                        },
                        action: {
                            type: form.actionType,
                            amount: Number(form.actionAmount) || 0,
                        },
                        frequencyMs: Number(form.frequencyMs) || undefined,
                    },
                }),
            });

            if (!response.ok) {
                throw new Error("Automation evaluation failed");
            }

            const data: AutomationResult = await response.json();
            setResult(data);
            setStatus(data.status === "ready" ? "success" : "error");
        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err.message : "Unknown error");
            setStatus("error");
        }
    };

    return (
        <div className="bg-white p-6 rounded-[20px] shadow-sm border border-[#D0D5DD] space-y-4">
            <div>
                <h3 className="font-bold text-[#101828]">Create New Automation</h3>
                <p className="text-xs text-[#667085] mt-1">Preview a real PTB before deploying.</p>
            </div>

            <div className="space-y-4">
                <div className="p-4 bg-[#F9FAFB] rounded-xl border border-[#EAECF0]">
                    <span className="text-xs font-bold text-[#7F56D9] uppercase tracking-wide">
                        If (Trigger)
                    </span>
                    <div className="mt-2 flex gap-2 flex-col sm:flex-row">
                        <select
                            className="bg-white border border-[#D0D5DD] rounded-lg px-3 py-2 text-sm text-[#101828] w-full focus:ring-2 focus:ring-[#7F56D9] outline-none"
                            value={form.triggerType}
                            onChange={(e) => updateField("triggerType", e.target.value)}
                        >
                            <option value="BALANCE_ABOVE">My Balance Rises Above</option>
                            <option value="BALANCE_BELOW">My Balance Drops Below</option>
                            <option value="INCOME">I Receive Income</option>
                            <option value="SCHEDULE">Every Week</option>
                        </select>
                        <input
                            type="number"
                            inputMode="numeric"
                            placeholder="Value"
                            className="bg-white border border-[#D0D5DD] rounded-lg px-3 py-2 text-sm text-[#101828] w-full focus:ring-2 focus:ring-[#7F56D9] outline-none"
                            value={form.triggerValue}
                            onChange={(e) => updateField("triggerValue", e.target.value)}
                        />
                    </div>
                </div>

                <div className="flex justify-center -my-2 relative z-10">
                    <div className="bg-[#F2F4F7] p-2 rounded-full border border-[#D0D5DD]">
                        <ArrowRight size={16} className="text-[#667085]" />
                    </div>
                </div>

                <div className="p-4 bg-[#F9FAFB] rounded-xl border border-[#EAECF0]">
                    <span className="text-xs font-bold text-[#12B76A] uppercase tracking-wide">
                        Then (Action)
                    </span>
                    <div className="mt-2 flex gap-2 flex-col sm:flex-row">
                        <select
                            className="bg-white border border-[#D0D5DD] rounded-lg px-3 py-2 text-sm text-[#101828] w-full focus:ring-2 focus:ring-[#12B76A] outline-none"
                            value={form.actionType}
                            onChange={(e) => updateField("actionType", e.target.value)}
                        >
                            <option value="BUY_SUI">Buy SUI</option>
                            <option value="TRANSFER_SAVINGS">Transfer to Savings</option>
                            <option value="NOTIFY">Send Notification</option>
                        </select>
                        <input
                            type="number"
                            inputMode="numeric"
                            placeholder="Amount"
                            className="bg-white border border-[#D0D5DD] rounded-lg px-3 py-2 text-sm text-[#101828] w-full focus:ring-2 focus:ring-[#12B76A] outline-none"
                            value={form.actionAmount}
                            onChange={(e) => updateField("actionAmount", e.target.value)}
                        />
                    </div>
                </div>

                <div className="p-4 bg-[#F9FAFB] rounded-xl border border-[#EAECF0]">
                    <span className="text-xs font-bold text-[#175CD3] uppercase tracking-wide">
                        Run Frequency (ms)
                    </span>
                    <input
                        type="number"
                        inputMode="numeric"
                        className="bg-white border border-[#D0D5DD] rounded-lg px-3 py-2 text-sm text-[#101828] w-full mt-2 focus:ring-2 focus:ring-[#175CD3] outline-none"
                        value={form.frequencyMs}
                        onChange={(e) => updateField("frequencyMs", e.target.value)}
                    />
                </div>

                <button
                    onClick={activateRule}
                    className="w-full bg-[#7F56D9] text-white font-medium py-3 rounded-xl hover:bg-[#6941C6] transition-all shadow-sm flex items-center justify-center gap-2 disabled:opacity-60"
                    disabled={status === "loading"}
                >
                    {status === "loading" ? (
                        <>
                            <Loader2 size={18} className="animate-spin" /> Evaluating
                        </>
                    ) : (
                        <>Activate Rule</>
                    )}
                </button>
            </div>

            {error && (
                <div className="flex items-center gap-2 text-sm text-[#B42318] bg-[#FEF3F2] border border-[#FEE4E2] rounded-xl px-3 py-2">
                    <AlertCircle size={16} /> {error}
                </div>
            )}

            {result && (
                <div
                    className={`rounded-2xl border px-4 py-4 space-y-3 ${
                        status === "success"
                            ? "border-[#A4BCFD] bg-[#F8F9FF]"
                            : "border-[#FEE4E2] bg-[#FEF3F2]"
                    }`}
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs uppercase tracking-wide text-[#667085]">
                                Live Evaluation
                            </p>
                            <p className="text-base font-semibold text-[#101828]">
                                {status === "success" ? "Ready to Sponsor" : result.reason}
                            </p>
                        </div>
                        {status === "success" ? (
                            <CheckCircle2 className="text-[#12B76A]" size={20} />
                        ) : (
                            <AlertCircle className="text-[#F79009]" size={20} />
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs text-[#475467]">
                        <div className="rounded-xl bg-white border border-[#EAECF0] p-3">
                            <p className="text-[10px] font-semibold text-[#667085]">RPC</p>
                            <p className="font-mono text-[11px] break-all">{result.rpcUrl}</p>
                            <p className="mt-1">Network: {result.network}</p>
                        </div>
                        <div className="rounded-xl bg-white border border-[#EAECF0] p-3">
                            <p className="text-[10px] font-semibold text-[#667085]">Wallet</p>
                            <p className="font-mono text-[11px] break-all">
                                {result.walletAddress}
                            </p>
                            <p className="mt-1">
                                Bank ₦{result.bankBalance?.toLocaleString()}
                            </p>
                            {typeof result.suiBalance === "number" && (
                                <p>SUI {result.suiBalance.toFixed(2)}</p>
                            )}
                        </div>
                    </div>

                    {result.ptbPreview && (
                        <div className="rounded-xl bg-white border border-[#EAECF0] p-3">
                            <p className="text-[10px] font-semibold text-[#667085] mb-1">
                                PTB Preview
                            </p>
                            <p className="font-mono text-[11px] break-all">
                                target: {result.ptbPreview.target || MOVE_TARGETS.mintAutomation}
                            </p>
                            <pre className="text-[11px] mt-2 bg-[#F9FAFB] rounded-lg p-2 overflow-auto max-h-32">
                                {JSON.stringify(result.ptbPreview.arguments, null, 2)}
                            </pre>
                        </div>
                    )}
                </div>
            )}

            <div className="rounded-2xl border border-[#EAECF0] bg-white p-4 space-y-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Activity size={18} className="text-[#7F56D9]" />
                        <div>
                            <p className="text-sm font-semibold text-[#101828]">
                                On-chain automations
                            </p>
                            <p className="text-xs text-[#667085]">
                                Direct feed from Move automation events
                            </p>
                        </div>
                    </div>
                    <span className="text-xs font-mono text-[#475467]">
                        {feedLoading ? "Syncing…" : "Live"}
                    </span>
                </div>

                {feedError && (
                    <div className="text-xs text-[#B42318] flex items-center gap-1">
                        <AlertCircle size={12} /> {feedError}
                    </div>
                )}

                {!feedError && automationSignals.length === 0 && (
                    <p className="text-sm text-[#475467]">
                        No automation pulses detected in the latest checkpoints.
                    </p>
                )}

                {automationSignals.length > 0 && (
                    <div className="space-y-3">
                        {automationSignals.map((event) => {
                            const payload = event.payload as Record<string, unknown>;
                            const automationId = payload?.["automation_id"] as
                                | string
                                | undefined;
                            const owner = payload?.["owner"] as string | undefined;
                            return (
                                <div
                                    key={event.id}
                                    className="border border-[#EAECF0] rounded-2xl p-3 bg-[#F9FAFB]"
                                >
                                    <div className="flex items-center justify-between text-sm font-semibold text-[#101828]">
                                        <span>{formatEventType(event.type)}</span>
                                        <span className="text-xs text-[#12B76A]">
                                            {formatEventTime(event.timestamp)}
                                        </span>
                                    </div>
                                    <div className="mt-2 grid grid-cols-2 gap-3 text-xs text-[#475467] font-mono">
                                        <div>
                                            <p className="text-[10px] uppercase text-[#98A2B3]">
                                                Automation
                                            </p>
                                            <p>{shorten(automationId)}</p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] uppercase text-[#98A2B3]">
                                                Owner
                                            </p>
                                            <p>{shorten(owner)}</p>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
