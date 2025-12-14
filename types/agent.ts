export type AgentLogStatus = "success" | "requires_action" | "error" | "info";

export interface AgentLogEntry {
  id: string;
  action: string;
  detail: string;
  status: AgentLogStatus;
  timestamp: number;
  hash: string;
}

export type AgentLogInput = Omit<AgentLogEntry, "id" | "timestamp" | "hash"> & {
  id?: string;
  timestamp?: number;
  hash?: string;
};
