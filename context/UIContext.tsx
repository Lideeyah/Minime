"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { AgentOverlay } from "@/components/agent/AgentOverlay";
import type { AgentLogEntry, AgentLogInput } from "@/types/agent";

interface UIContextType {
  isAgentOpen: boolean;
  openAgent: () => void;
  closeAgent: () => void;
  toggleAgent: () => void;
  agentLogs: AgentLogEntry[];
  addAgentLog: (entry: AgentLogInput) => void;
  clearAgentLogs: () => void;
}

const UIContext = createContext<UIContextType | undefined>(undefined);

const LOG_STORAGE_KEY = "minime_agent_logs";
const MAX_LOGS = 20;

const generateHash = () => {
  const chunk = () => Math.random().toString(16).slice(2, 6);
  return `0x${chunk()}...${chunk()}`;
};

export function UIProvider({ children }: { children: React.ReactNode }) {
  const [isAgentOpen, setIsAgentOpen] = useState(false);
  const [agentLogs, setAgentLogs] = useState<AgentLogEntry[]>([]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = localStorage.getItem(LOG_STORAGE_KEY);
      if (saved) {
        setAgentLogs(JSON.parse(saved));
      }
    } catch (error) {
      console.warn("Failed to parse agent logs", error);
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    localStorage.setItem(LOG_STORAGE_KEY, JSON.stringify(agentLogs));
  }, [agentLogs]);

  const addAgentLog = (entry: AgentLogInput) => {
    const log: AgentLogEntry = {
      id:
        entry.id ??
        (typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}`),
      action: entry.action,
      detail: entry.detail,
      status: entry.status,
      timestamp: entry.timestamp ?? Date.now(),
      hash: entry.hash ?? generateHash(),
    };
    setAgentLogs((prev) => [log, ...prev].slice(0, MAX_LOGS));
  };

  const clearAgentLogs = () => setAgentLogs([]);

  const openAgent = () => setIsAgentOpen(true);
  const closeAgent = () => setIsAgentOpen(false);
  const toggleAgent = () => setIsAgentOpen((prev) => !prev);

  const value = useMemo(
    () => ({
      isAgentOpen,
      openAgent,
      closeAgent,
      toggleAgent,
      agentLogs,
      addAgentLog,
      clearAgentLogs,
    }),
    [isAgentOpen, agentLogs],
  );

  return (
    <UIContext.Provider value={value}>
      {children}
      <AgentOverlay
        isOpen={isAgentOpen}
        onClose={closeAgent}
        addLog={addAgentLog}
      />
    </UIContext.Provider>
  );
}

export function useUI() {
  const context = useContext(UIContext);
  if (context === undefined) {
    throw new Error("useUI must be used within a UIProvider");
  }
  return context;
}
