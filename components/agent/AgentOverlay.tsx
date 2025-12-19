"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  X,
  Send,
  Mic,
  CheckCircle,
  AlertCircle,
  MicOff,
  RefreshCw,
  Hash,
  Loader2,
  CloudUpload,
  Cpu,
  Activity,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useIntegrations } from "@/context/IntegrationContext";
import type { AgentLogInput } from "@/types/agent";
import { useSuiFeed } from "@/hooks/useSuiFeed";

interface AgentOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  addLog: (entry: AgentLogInput) => void;
}

type TimelineStatus = "pending" | "active" | "done" | "error";

type TimelineStep = {
  id: "walrus" | "ptb" | "checkpoint";
  label: string;
  description: string;
  status: TimelineStatus;
};

type RawSuiEvent = {
  id?: string;
  type?: string;
  timestampMs?: string;
  parsedJson?: Record<string, unknown>;
};

type VoicePreview = {
  checkpoint: string | null;
  memory: RawSuiEvent | null;
  automation: RawSuiEvent | null;
};

const SUI_TIMELINE_TEMPLATE: TimelineStep[] = [
  {
    id: "walrus",
    label: "Sealing Walrus blob",
    description: "Persisting the voice memory to Walrus storage",
    status: "pending",
  },
  {
    id: "ptb",
    label: "Submitting PTB",
    description: "Building and signing the programmable transaction",
    status: "pending",
  },
  {
    id: "checkpoint",
    label: "Awaiting checkpoint",
    description: "Waiting for the Move event to land on-chain",
    status: "pending",
  },
];

const SUI_KEYWORDS = [
  "sui",
  "automation",
  "walrus",
  "move",
  "ptb",
  "on-chain",
  "chain",
  "wallet",
  "memory",
];

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const shorten = (value?: string, chars = 4) => {
  if (!value) return "—";
  return value.length <= chars * 2
    ? value
    : `${value.slice(0, chars)}…${value.slice(-chars)}`;
};

const getPayloadValue = (
  payload: Record<string, unknown>,
  key: string,
): string | undefined => {
  const value = payload?.[key];
  return typeof value === "string" ? value : undefined;
};

const AudioWave = ({ active }: { active: boolean }) => (
  <div className="flex items-center gap-1.5 h-12">
    {[...Array(5)].map((_, i) => (
      <div
        key={i}
        className={`w-2 bg-[#7F56D9] rounded-full ${active ? "animate-wave" : "h-2 opacity-20"}`}
        style={{
          height: active ? "100%" : "15%",
          animation: active
            ? `wave 1s infinite ease-in-out ${i * 0.15}s`
            : "none",
          transition: "all 0.3s ease",
        }}
      />
    ))}
    <style jsx>{`
      @keyframes wave {
        0%,
        100% {
          height: 15%;
          opacity: 0.5;
        }
        50% {
          height: 100%;
          opacity: 1;
        }
      }
      .animate-wave {
        animation-name: wave;
      }
    `}</style>
  </div>
);

export function AgentOverlay({ isOpen, onClose, addLog }: AgentOverlayProps) {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<
    | "listening"
    | "processing"
    | "replying"
    | "action_required"
    | "idle"
    | "error"
  >("idle");
  const [reply, setReply] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [requiredAction, setRequiredAction] = useState<{
    type: string;
    integrationId: string;
  } | null>(null);
  const [isMicActive, setIsMicActive] = useState(false);
  const [timeline, setTimeline] = useState<TimelineStep[]>([]);
  const [voicePreview, setVoicePreview] = useState<VoicePreview | null>(null);
  const recognitionRef = useRef<any>(null);

  const { isConnected, toggleConnection, integrations } = useIntegrations();
  const { data: suiFeed, isLoading: suiFeedLoading } = useSuiFeed(20000);

  // Initialize Speech Recognition
  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition =
        (window as any).SpeechRecognition ||
        (window as any).webkitSpeechRecognition;

      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = "en-US";

        recognition.onresult = (event: any) => {
          let finalTranscript = "";
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              finalTranscript += event.results[i][0].transcript;
            }
          }
          if (finalTranscript) {
            setInput((prev) =>
              prev ? `${prev} ${finalTranscript}` : finalTranscript,
            );
            stopListening();
            setMode("idle");
          }
        };

        recognition.onerror = (event: any) => {
          console.error("Speech recognition error", event.error);
          setIsMicActive(false);
          if (event.error === "not-allowed") {
            setMode("error");
            setErrorMsg("Microphone access denied.");
          } else if (event.error === "no-speech") {
            // harmless, just idle
          } else {
            setMode("error");
            setErrorMsg(`Error: ${event.error}`);
          }
        };

        recognition.onend = () => {
          setIsMicActive(false);
          if (mode === "listening") {
            setMode("idle");
          }
        };

        recognitionRef.current = recognition;
      } else {
        setMode("error");
        setErrorMsg("Voice not supported.");
      }
    }
  }, []);

  // Auto-start listening when opened
  useEffect(() => {
    if (isOpen) {
      setMode("listening");
      setReply("");
      setRequiredAction(null);
      setErrorMsg("");
      setTimeline([]);
      setVoicePreview(null);
      startListening();
    } else {
      stopListening();
      setTimeline([]);
      setVoicePreview(null);
      setInput("");
    }
  }, [isOpen]);

  const startListening = () => {
    if (recognitionRef.current && !isMicActive) {
      try {
        recognitionRef.current.start();
        setIsMicActive(true);
        setMode("listening");
        setErrorMsg("");
      } catch (e) {
        console.error("Failed to start recognition:", e);
      }
    }
  };

  const bootstrapTimeline = () =>
    SUI_TIMELINE_TEMPLATE.map((step, index) => ({
      ...step,
      status: index === 0 ? "active" : "pending",
    }));

  const updateTimelineStep = (
    id: TimelineStep["id"],
    status: TimelineStatus,
  ) => {
    setTimeline((prev) =>
      prev.map((step) => (step.id === id ? { ...step, status } : step)),
    );
  };

  const setAllTimelineStatus = (status: TimelineStatus) => {
    setTimeline((prev) => prev.map((step) => ({ ...step, status })));
  };

  const formatEventType = (type?: string) => {
    if (!type) return "Move event";
    const parts = type.split("::");
    return parts[parts.length - 1];
  };

  const formatTimestamp = (timestamp?: number) => {
    if (!timestamp) return "Just now";
    return new Date(timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const buildVoiceReply = (preview: VoicePreview, command: string) => {
    const checkpoint = preview.checkpoint
      ? `checkpoint #${preview.checkpoint}`
      : "the latest checkpoint";
    if (preview.memory?.parsedJson?.walrus_blob_id) {
      const blob = preview.memory.parsedJson.walrus_blob_id as string;
      return `Pinned your memory to Walrus (${shorten(blob)}) and logged it on ${checkpoint}.`;
    }
    if (preview.automation?.parsedJson?.automation_id) {
      const automation = preview.automation.parsedJson.automation_id as string;
      return `Automation ${shorten(automation)} acknowledged on ${checkpoint}.`;
    }
    return `Queued "${command}" and synced it on ${checkpoint}.`;
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsMicActive(false);
    }
  };

  const toggleMic = () => {
    if (isMicActive) {
      stopListening();
      setMode("idle");
    } else {
      startListening();
    }
  };

  const runSuiAction = async (submittedText: string) => {
    setTimeline(bootstrapTimeline());
    setVoicePreview(null);
    setErrorMsg("");

    try {
      await sleep(400);
      updateTimelineStep("walrus", "done");
      updateTimelineStep("ptb", "active");

      const response = await fetch("/api/sui/voice-action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ command: submittedText }),
      });

      if (!response.ok) {
        throw new Error("Unable to reach Sui network");
      }

      const payload = await response.json();

      updateTimelineStep("ptb", "done");
      updateTimelineStep("checkpoint", "active");

      const preview: VoicePreview = {
        checkpoint: payload.checkpoint ?? null,
        memory: payload.latestMemory ?? null,
        automation: payload.latestAutomation ?? null,
      };
      setVoicePreview(preview);

      await sleep(350);
      updateTimelineStep("checkpoint", "done");

      const summary = buildVoiceReply(preview, submittedText);
      setMode("replying");
      setReply(summary);
      setInput("");
      setRequiredAction(null);
      addLog({ action: submittedText, detail: summary, status: "success" });
    } catch (error) {
      console.error("Sui voice action failed", error);
      const message =
        error instanceof Error ? error.message : "Unexpected Sui error";
      setMode("error");
      setErrorMsg(message);
      setAllTimelineStatus("error");
      addLog({ action: submittedText, detail: message, status: "error" });
    }
  };

  const handleSubmit = () => {
    if (!input) return;
    const submittedText = input.trim() || "Voice command";
    const lower = submittedText.toLowerCase();

    stopListening();
    setReply("");
    setErrorMsg("");
    setMode("processing");

    const wantsSui = SUI_KEYWORDS.some((keyword) => lower.includes(keyword));
    if (wantsSui) {
      if (!isConnected("sui_wallet")) {
        setMode("action_required");
        setRequiredAction({
          type: "connect_wallet",
          integrationId: "sui_wallet",
        });
        setReply("I need access to your Sui Wallet.");
        addLog({
          action: submittedText,
          detail: "Awaiting Sui wallet connection",
          status: "requires_action",
        });
        return;
      }
      void runSuiAction(submittedText);
      return;
    }

    // Simulating Agent "Thinking" for non-Sui tasks
    setTimeout(() => {
      let replyText = "";

      if (
        lower.includes("schedule") ||
        lower.includes("calendar") ||
        lower.includes("meet")
      ) {
        if (!isConnected("gcal") && !isConnected("outlook")) {
          setMode("action_required");
          setRequiredAction({
            type: "connect_calendar",
            integrationId: "gcal",
          });
          setReply("I need access to your Calendar.");
          addLog({
            action: submittedText,
            detail: "Waiting for calendar access",
            status: "requires_action",
          });
          return;
        }
        replyText = "Consider it done. Scheduled for tomorrow at 10 AM.";
      } else if (lower.includes("email") || lower.includes("send to")) {
        if (!isConnected("gmail") && !isConnected("outlook_mail")) {
          setMode("action_required");
          setRequiredAction({ type: "connect_email", integrationId: "gmail" });
          setReply("I need Email access to send that.");
          addLog({
            action: submittedText,
            detail: "Email integration required",
            status: "requires_action",
          });
          return;
        }
        replyText = "Email sent to the team successfully.";
      } else {
        replyText = `I'm on it. Processing request: "${submittedText}"`;
      }

      setMode("replying");
      setReply(replyText);
      setInput("");
      addLog({ action: submittedText, detail: replyText, status: "success" });
    }, 1200);
  };

  const handleConnect = () => {
    if (requiredAction) {
      toggleConnection(requiredAction.integrationId);
      setMode("processing");
      setTimeout(() => {
        setMode("replying");
        setReply("Connected. Executing your request now.");
        addLog({
          action: `Connected ${requiredAction.integrationId}`,
          detail: "Integration granted via assistant",
          status: "success",
        });
        setRequiredAction(null);
      }, 1000);
    }
  };

  if (!isOpen) return null;

  const targetIntegration = requiredAction
    ? integrations.find((i) => i.id === requiredAction.integrationId)
    : null;
  const hasLiveFeed = Boolean(
    (suiFeed?.memories?.length ?? 0) || (suiFeed?.automations?.length ?? 0),
  );
  const memoryFeed = suiFeed?.memories?.slice(0, 2) ?? [];
  const automationFeed = suiFeed?.automations?.slice(0, 2) ?? [];

  return (
    <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-md flex flex-col justify-end">
      <div className="absolute inset-0" onClick={onClose} />

      <div className="relative z-[201] bg-white rounded-t-[32px] p-8 pb-10 shadow-[0_-8px_30px_rgba(0,0,0,0.12)] animate-slide-up">
        <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-10" />

        <div className="flex flex-col items-center justify-center mb-8 min-h-[140px]">
          {mode === "listening" && (
            <div
              className="flex flex-col items-center cursor-pointer transition-transform hover:scale-105 active:scale-95"
              onClick={toggleMic}
            >
              <AudioWave active={true} />
              <p className="mt-6 text-[#7F56D9] font-medium text-lg animate-pulse">
                I'm listening...
              </p>
            </div>
          )}

          {mode === "idle" && (
            <div
              className="flex flex-col items-center cursor-pointer group"
              onClick={toggleMic}
            >
              <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4 text-gray-400 group-hover:bg-[#F9F5FF] group-hover:text-[#7F56D9] transition-all">
                <Mic size={32} />
              </div>
              <p className="text-[#667085] font-medium">Tap to Speak</p>
            </div>
          )}

          {mode === "error" && (
            <div className="text-center animate-fade-in px-4">
              <div className="w-14 h-14 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4 text-red-500">
                <MicOff size={28} />
              </div>
              <p className="text-red-600 font-medium mb-4">{errorMsg}</p>
              <Button
                size="sm"
                variant="secondary"
                onClick={startListening}
                leftIcon={<RefreshCw size={14} />}
              >
                Retry
              </Button>
            </div>
          )}

          {mode === "processing" && (
            <div className="text-center">
              <div className="w-14 h-14 border-4 border-[#7F56D9] border-t-transparent rounded-full animate-spin mx-auto mb-6" />
              <p className="text-[#667085] font-medium">Thinking...</p>
            </div>
          )}

          {mode === "replying" && (
            <div className="text-center animate-fade-in px-4 w-full max-w-md">
              <h3 className="text-xl text-[#101828] font-medium leading-relaxed mb-6">
                "{reply}"
              </h3>

              {/* Subtle Footer for Logs */}
              <div className="flex items-center justify-center gap-2 pt-4 border-t border-gray-100">
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 rounded-full text-xs text-gray-500 font-mono">
                  <Hash size={12} className="text-gray-400" />
                  <span>Walrus: 0x8a...42f</span>
                </div>
                <span className="text-xs text-[#12B76A] flex items-center gap-1">
                  <CheckCircle size={12} /> Verified
                </span>
              </div>

              <Button
                variant="ghost"
                onClick={onClose}
                className="mt-8 text-gray-400 hover:text-gray-600"
              >
                Close
              </Button>
            </div>
          )}

          {mode === "action_required" && targetIntegration && (
            <div className="text-center animate-fade-in px-4 w-full max-w-md">
              <div className="w-14 h-14 bg-[#FEF3F2] rounded-full flex items-center justify-center mx-auto mb-4 text-[#D92D20]">
                <AlertCircle size={28} />
              </div>
              <p className="text-lg text-[#101828] font-medium leading-relaxed mb-6">
                {reply}
              </p>

              <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 flex items-center justify-between mb-4 text-left shadow-sm">
                <div className="flex items-center gap-4">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold"
                    style={{
                      background: targetIntegration.iconBg,
                      color: targetIntegration.iconColor,
                    }}
                  >
                    {targetIntegration.icon}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {targetIntegration.name}
                    </h3>
                    <p className="text-xs text-gray-500">
                      {targetIntegration.details}
                    </p>
                  </div>
                </div>
                <Button size="sm" onClick={handleConnect}>
                  Connect
                </Button>
              </div>
            </div>
          )}
        </div>

        {(timeline.length > 0 || voicePreview || hasLiveFeed) && (
          <div className="w-full max-w-3xl mx-auto space-y-4 mb-8">
            {timeline.length > 0 && (
              <div className="space-y-3">
                {timeline.map((step) => {
                  const tone =
                    step.status === "done"
                      ? "bg-[#ECFDF3] text-[#12B76A] border-[#A6F4C5]"
                      : step.status === "active"
                        ? "bg-[#F9F5FF] text-[#7F56D9] border-[#E4E7EC]"
                        : step.status === "error"
                          ? "bg-[#FEF3F2] text-[#D92D20] border-[#FEE4E2]"
                          : "bg-gray-50 text-[#475467] border-[#E4E7EC]";
                  const statusCopy =
                    step.status === "done"
                      ? "Anchored"
                      : step.status === "active"
                        ? "In flight"
                        : step.status === "error"
                          ? "Failed"
                          : "Pending";
                  const icon = (() => {
                    if (step.status === "done") return <CheckCircle size={16} />;
                    if (step.status === "active")
                      return <Loader2 size={16} className="animate-spin" />;
                    if (step.status === "error") return <AlertCircle size={16} />;
                    return <RefreshCw size={16} />;
                  })();

                  return (
                    <div
                      key={step.id}
                      className="flex items-start gap-3 rounded-2xl border px-4 py-3 bg-white"
                    >
                      <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${tone}`}>
                        {icon}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#101828]">
                          {step.label}
                        </p>
                        <p className="text-xs text-[#475467] mt-0.5">
                          {step.description}
                        </p>
                        <span className="text-xs font-mono text-[#667085]">
                          {statusCopy}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {voicePreview && (
              <div className="rounded-3xl border border-[#D0D5DD] bg-[#F8F9FF] p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="text-xs uppercase tracking-wide text-[#6941C6] font-semibold flex items-center gap-2">
                    <CloudUpload size={14} /> On-chain preview
                  </div>
                  <span className="text-xs text-[#475467] font-mono">
                    {voicePreview.checkpoint ? `Checkpoint #${voicePreview.checkpoint}` : "Awaiting checkpoint"}
                  </span>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {voicePreview.memory && (
                    <div className="rounded-2xl bg-white border border-[#E4E7EC] p-3">
                      <p className="text-xs font-semibold text-[#7F56D9]">Walrus Memory</p>
                      <p className="text-sm text-[#101828] mt-1">
                        {formatEventType(voicePreview.memory.type)}
                      </p>
                      {voicePreview.memory.parsedJson?.walrus_blob_id && (
                        <div className="mt-2 flex items-center gap-1 text-xs text-[#475467] font-mono">
                          <Hash size={12} />
                          {shorten(
                            voicePreview.memory.parsedJson
                              .walrus_blob_id as string,
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {voicePreview.automation && (
                    <div className="rounded-2xl bg-white border border-[#E4E7EC] p-3">
                      <p className="text-xs font-semibold text-[#12B76A]">Automation Pulse</p>
                      <p className="text-sm text-[#101828] mt-1">
                        {formatEventType(voicePreview.automation.type)}
                      </p>
                      {voicePreview.automation.parsedJson?.automation_id && (
                        <div className="mt-2 flex items-center gap-1 text-xs text-[#475467] font-mono">
                          <Hash size={12} />
                          {shorten(
                            voicePreview.automation.parsedJson
                              .automation_id as string,
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {!voicePreview.memory && !voicePreview.automation && (
                    <p className="text-sm text-[#475467]">Waiting for Move events…</p>
                  )}
                </div>
              </div>
            )}

            {hasLiveFeed && (
              <div className="rounded-3xl border border-[#0F172A] bg-gradient-to-br from-[#0B1220] via-[#0F172A] to-[#111C33] text-white p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold flex items-center gap-2">
                    <Activity size={16} /> Live on-chain signals
                  </p>
                  <span className="text-xs text-[#38BDF8]">
                    {suiFeedLoading ? "Syncing…" : "Sui RPC"}
                  </span>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="bg-white/5 rounded-2xl p-4 space-y-3 border border-white/10">
                    <p className="text-xs uppercase tracking-wide text-[#CBD5F5]">
                      Memories
                    </p>
                    {memoryFeed.length === 0 && (
                      <p className="text-sm text-[#E2E8F0]">Waiting for memories…</p>
                    )}
                    {memoryFeed.map((event) => {
                      const walrusId = getPayloadValue(
                        event.payload,
                        "walrus_blob_id",
                      );
                      return (
                        <div
                          key={event.id}
                          className="rounded-xl border border-white/10 p-3"
                        >
                          <p className="text-sm font-semibold">
                            {formatEventType(event.type)}
                          </p>
                          <p className="text-xs text-[#CBD5F5]">
                            {formatTimestamp(event.timestamp)}
                          </p>
                          {walrusId && (
                            <div className="mt-1 flex items-center gap-1 text-[11px] font-mono text-[#E2E8F0]">
                              <Hash size={11} />
                              {shorten(walrusId)}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  <div className="bg-white/5 rounded-2xl p-4 space-y-3 border border-white/10">
                    <p className="text-xs uppercase tracking-wide text-[#CBD5F5]">
                      Automations
                    </p>
                    {automationFeed.length === 0 && (
                      <p className="text-sm text-[#E2E8F0]">No automation events yet.</p>
                    )}
                    {automationFeed.map((event) => {
                      const automationId = getPayloadValue(
                        event.payload,
                        "automation_id",
                      );
                      return (
                        <div
                          key={event.id}
                          className="rounded-xl border border-white/10 p-3"
                        >
                          <p className="text-sm font-semibold">
                            {formatEventType(event.type)}
                          </p>
                          <p className="text-xs text-[#CBD5F5]">
                            {formatTimestamp(event.timestamp)}
                          </p>
                          {automationId && (
                            <div className="mt-1 flex items-center gap-1 text-[11px] font-mono text-[#E2E8F0]">
                              <Hash size={11} />
                              {shorten(automationId)}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type or speak..."
            className="w-full bg-[#F2F4F7] border-none rounded-2xl py-4 pl-6 pr-14 text-base focus:ring-2 focus:ring-[#7F56D9] transition-all placeholder:text-gray-400"
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            disabled={
              mode === "processing" ||
              mode === "replying" ||
              mode === "action_required"
            }
          />
          <button
            onClick={handleSubmit}
            disabled={
              mode === "processing" ||
              mode === "replying" ||
              mode === "action_required"
            }
            className="absolute right-2 top-2 p-2.5 bg-[#7F56D9] text-white rounded-xl hover:bg-[#6941C6] active:scale-95 transition-all disabled:opacity-50 disabled:active:scale-100 shadow-sm"
          >
            <Send size={20} />
          </button>
          {mode !== "listening" && mode !== "idle" && mode !== "error" && (
            <button
              onClick={() => {
                setMode("idle");
                setInput("");
                setReply("");
                stopListening();
              }}
              className="absolute right-16 top-2 p-2.5 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={20} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
