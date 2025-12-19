"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Mic,
  Plus,
  Wallet,
  Heart,
  Briefcase,
  BookOpen,
  User,
  Sun,
} from "lucide-react";
import { BottomNav } from "@/components/ui/BottomNav";
import { useIntegrations } from "@/context/IntegrationContext";
import { useUI } from "@/context/UIContext";
import { useUser } from "@/context/UserContext";
import { useMemo } from "react";
import type { AgentLogEntry } from "@/types/agent";
import { useSuiFeed } from "@/hooks/useSuiFeed";

export default function HomePage() {
  const router = useRouter();
  const { isConnected } = useIntegrations();
  const { openAgent, agentLogs } = useUI();
  const { profile } = useUser();
  const [activeArea, setActiveArea] = useState("Overview");
  const displayName = profile?.name?.split(" ")[0] || "there";
  const fallbackLogs: AgentLogEntry[] = useMemo(
    () => [
      {
        id: "fallback-1",
        action: "Executed Recurring Transfer",
        detail: "Sent 5 SUI to savings vault",
        status: "success",
        timestamp: Date.now() - 120000,
        hash: "0x7a...9f2",
      },
      {
        id: "fallback-2",
        action: "Scheduled Team Meeting",
        detail: "Blocked tomorrow 3 PM",
        status: "success",
        timestamp: Date.now() - 3600000,
        hash: "0x3b...1c8",
      },
      {
        id: "fallback-3",
        action: "Drafted Weekly Report",
        detail: "Shared with ops channel",
        status: "success",
        timestamp: Date.now() - 4 * 3600000,
        hash: "0x9d...4e1",
      },
    ],
    [],
  );

  const { data: suiFeed } = useSuiFeed();

  const suiLogs: AgentLogEntry[] = useMemo(() => {
    if (!suiFeed) return [];
    const memories = (suiFeed.memories || []).map((evt) => ({
      id: `memory-${evt.id}`,
      action: "On-chain Memory",
      detail: `Walrus blob ${(evt.payload.walrus_blob_id as string) || "—"}`,
      status: "info" as const,
      timestamp: evt.timestamp,
      hash: evt.id.slice(0, 8),
    }));
    const automations = (suiFeed.automations || []).map((evt) => ({
      id: `automation-${evt.id}`,
      action: "Automation Updated",
      detail: `Ref ${evt.payload.automation_id || evt.id}`,
      status: "info" as const,
      timestamp: evt.timestamp,
      hash: evt.id.slice(0, 8),
    }));
    return [...memories, ...automations];
  }, [suiFeed]);

  const logsToRender = useMemo(() => {
    const base = agentLogs.length ? agentLogs : fallbackLogs;
    return [...suiLogs, ...base]
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, 3);
  }, [agentLogs, fallbackLogs, suiLogs]);

  const formatRelativeTime = (timestamp: number) => {
    const diff = Date.now() - timestamp;
    if (diff < 60000) return "just now";
    if (diff < 3600000) {
      const mins = Math.floor(diff / 60000);
      return `${mins}m ago`;
    }
    const hours = Math.floor(diff / 3600000);
    return `${hours}h ago`;
  };

  // Life Areas Config
  const lifeAreas = [
    {
      id: "health",
      name: "Health",
      icon: Heart,
      color: "#FEF0C7",
      text: "#DC6803",
    },
    {
      id: "finance",
      name: "Money",
      icon: Wallet,
      color: "#ECFDF3",
      text: "#027A48",
      bg: "bg-[#ECFDF3]",
      tx: "text-[#027A48]",
    },
    {
      id: "work",
      name: "Work",
      icon: Briefcase,
      color: "#F9F5FF",
      text: "#6941C6",
    },
    {
      id: "learning",
      name: "Learning",
      icon: BookOpen,
      color: "#EFF8FF",
      text: "#175CD3",
    },
    {
      id: "personal",
      name: "Personal",
      icon: User,
      color: "#FFF1F3",
      text: "#C11574",
    },
    {
      id: "errands",
      name: "Errands",
      icon: Sun,
      color: "#FFFAEB",
      text: "#B54708",
    },
  ];

  return (
    <main className="pb-24 px-5 pt-8 min-h-screen bg-[#F7F8FA] w-full max-w-[480px] mx-auto relative shadow-none">
      {/* Agent Header */}
      <div className="absolute top-8 right-5 z-10">
        <div
          className="w-10 h-10 rounded-full bg-gradient-to-br from-[#7F56D9] to-[#9E77ED] text-white flex items-center justify-center font-bold text-sm shadow-sm cursor-pointer border-2 border-white ring-1 ring-gray-100"
          onClick={() => router.push("/settings")}
        >
          A
        </div>
      </div>

      <div className="mb-8 pt-2">
        <h1 className="text-3xl font-bold text-[#101828] font-sans mb-2 tracking-tight">
          Hi {displayName},
        </h1>
        <p className="text-[#667085] text-lg mb-6">What's on your mind?</p>

        <div className="relative group" onClick={openAgent}>
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
            <Mic className="text-[#7F56D9]" size={20} />
          </div>
          <input
            type="text"
            placeholder="Ask Minime to do anything..."
            readOnly
            className="w-full bg-white border border-[#D0D5DD] rounded-2xl py-4 pl-12 pr-4 text-base shadow-sm group-hover:border-[#7F56D9] transition-all cursor-pointer"
          />
          <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
            <div className="w-8 h-8 rounded-lg bg-[#F9F5FF] flex items-center justify-center text-[#7F56D9]">
              <span className="text-xs font-bold">↵</span>
            </div>
          </div>
        </div>
      </div>

      {/* Today Summary */}
      <section className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold text-[#101828]">Today's Focus</h2>
          <span
            className="text-xs font-semibold text-[#7F56D9] bg-[#F9F5FF] px-2 py-1 rounded-lg cursor-pointer"
            onClick={() => router.push("/calendar")}
          >
            View Calendar
          </span>
        </div>

        <div className="space-y-3">
          {/* Task Card */}
          <div className="bg-white p-4 rounded-2xl shadow-[0_1px_2px_rgba(16,24,40,0.05)] border border-[#EAECF0] flex items-start gap-3">
            <div className="w-5 h-5 rounded border-2 border-[#D0D5DD] mt-0.5" />
            <div>
              <h3 className="text-[#101828] font-semibold text-sm">
                Design System Review
              </h3>
              <p className="text-[#667085] text-xs mt-1">10:00 AM • Zoom</p>
            </div>
          </div>

          {/* Suggestion Card */}
          <div className="bg-gradient-to-r from-[#F9F5FF] to-white p-4 rounded-2xl border border-[#E9D7FE] flex items-center gap-3 relative overflow-hidden">
            <div className="w-8 h-8 rounded-full bg-[#F4EBFF] flex items-center justify-center text-[#7F56D9] shrink-0">
              <Wallet size={16} />
            </div>
            <div className="relative z-10">
              <h3 className="text-[#6941C6] font-semibold text-sm">
                Sui Investment Alert
              </h3>
              <p className="text-[#6941C6] text-xs mt-0.5">
                SUI is up 5%. Save 10 SUI?
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Life Areas Grid */}
      <section className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold text-[#101828]">Your Life Areas</h2>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {lifeAreas.map((area) => (
            <div
              key={area.id}
              className={`p-4 rounded-2xl border border-transparent hover:border-[#D0D5DD] transition-all cursor-pointer bg-white shadow-[0_1px_2px_rgba(16,24,40,0.05)]`}
              onClick={() => router.push(`/${area.id}`)}
            >
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center mb-3"
                style={{ background: area.color, color: area.text }}
              >
                <area.icon size={16} />
              </div>
              <h3 className="text-[#101828] font-semibold text-sm">
                {area.name}
              </h3>
              <p className="text-[#667085] text-[10px] mt-1">3 updates</p>
            </div>
          ))}
        </div>
      </section>

      {/* Walrus Activity Stream */}
      <section className="mb-8">
        <h2 className="text-lg font-bold text-[#101828] mb-4">
          Recent Agent Activity
        </h2>
        <div className="bg-white rounded-2xl shadow-[0_1px_2px_rgba(16,24,40,0.05)] border border-[#EAECF0] overflow-hidden">
          <div className="p-3 border-b border-[#F2F4F7] flex items-center justify-between text-[10px] text-[#667085] font-mono bg-gray-50">
            <span>WALRUS_LOG_ID</span>
            <span>STATUS</span>
          </div>
          {logsToRender.map((log) => (
            <div
              key={log.id}
              className="p-3 border-b border-[#F2F4F7] last:border-0 hover:bg-[#F9FAFB] flex justify-between items-center"
            >
              <div>
                <p className="text-xs font-semibold text-[#101828]">
                  {log.action}
                </p>
                {"detail" in log && log.detail && (
                  <p className="text-[11px] text-[#475467] mt-0.5">
                    {log.detail}
                  </p>
                )}
                <p className="text-[10px] text-[#667085] font-mono mt-0.5">
                  Hash: {log.hash}
                </p>
              </div>
              <span className="text-[10px] text-[#667085]">
                {formatRelativeTime(log.timestamp)}
              </span>
            </div>
          ))}
          <div className="p-2 text-center text-xs text-[#7F56D9] font-medium border-t border-[#F2F4F7] cursor-pointer hover:bg-[#F9F5FF]">
            View Full Walrus History
          </div>
        </div>
      </section>

      {/* Floating Action Button */}
      <div className="fixed bottom-24 left-1/2 -translate-x-1/2 w-full max-w-[480px] pointer-events-none z-20 px-5">
        <div className="flex justify-end">
          <button
            onClick={() => router.push("/memory/new")}
            className="pointer-events-auto w-14 h-14 rounded-full bg-[#7F56D9] text-white shadow-lg flex items-center justify-center hover:bg-[#6941C6] active:scale-95 transition-all"
          >
            <Plus size={24} />
          </button>
        </div>
      </div>

      <BottomNav />
    </main>
  );
}
