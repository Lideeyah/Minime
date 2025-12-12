"use client";

import React, { useState, useEffect, useRef } from "react";
import { X, Send, Mic, CheckCircle, AlertCircle, ArrowRight, MicOff, RefreshCw, Hash } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useIntegrations, Integration } from "@/context/IntegrationContext";

interface AgentOverlayProps {
    isOpen: boolean;
    onClose: () => void;
}

const AudioWave = ({ active }: { active: boolean }) => (
    <div className="flex items-center gap-1.5 h-12">
        {[...Array(5)].map((_, i) => (
            <div
                key={i}
                className={`w-2 bg-[#7F56D9] rounded-full ${active ? 'animate-wave' : 'h-2 opacity-20'}`}
                style={{
                    height: active ? '100%' : '15%',
                    animation: active ? `wave 1s infinite ease-in-out ${i * 0.15}s` : 'none',
                    transition: 'all 0.3s ease'
                }}
            />
        ))}
        <style jsx>{`
            @keyframes wave {
                0%, 100% { height: 15%; opacity: 0.5; }
                50% { height: 100%; opacity: 1; }
            }
            .animate-wave {
                animation-name: wave;
            }
        `}</style>
    </div>
);

export function AgentOverlay({ isOpen, onClose }: AgentOverlayProps) {
    const [input, setInput] = useState("");
    const [mode, setMode] = useState<"listening" | "processing" | "replying" | "action_required" | "idle" | "error">("idle");
    const [reply, setReply] = useState("");
    const [errorMsg, setErrorMsg] = useState("");
    const [requiredAction, setRequiredAction] = useState<{ type: string; integrationId: string } | null>(null);
    const [isMicActive, setIsMicActive] = useState(false);
    const recognitionRef = useRef<any>(null);

    const { isConnected, toggleConnection, integrations } = useIntegrations();

    // Initialize Speech Recognition
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

            if (SpeechRecognition) {
                const recognition = new SpeechRecognition();
                recognition.continuous = true;
                recognition.interimResults = true;
                recognition.lang = 'en-US';

                recognition.onresult = (event: any) => {
                    let finalTranscript = '';
                    for (let i = event.resultIndex; i < event.results.length; ++i) {
                        if (event.results[i].isFinal) {
                            finalTranscript += event.results[i][0].transcript;
                        }
                    }
                    if (finalTranscript) {
                        setInput(prev => prev ? `${prev} ${finalTranscript}` : finalTranscript);
                        stopListening();
                        setMode("idle");
                    }
                };

                recognition.onerror = (event: any) => {
                    console.error("Speech recognition error", event.error);
                    setIsMicActive(false);
                    if (event.error === 'not-allowed') {
                        setMode("error");
                        setErrorMsg("Microphone access denied.");
                    } else if (event.error === 'no-speech') {
                        // harmless, just idle
                    } else {
                        setMode("error");
                        setErrorMsg(`Error: ${event.error}`);
                    }
                };

                recognition.onend = () => {
                    setIsMicActive(false);
                    if (mode === 'listening') {
                        setMode('idle');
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
            startListening();
        } else {
            stopListening();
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

    const handleSubmit = () => {
        if (!input) return;
        setMode("processing");
        stopListening();

        const lower = input.toLowerCase();

        // Simulating Agent "Thinking"
        setTimeout(() => {
            // Logic Engine
            let replyText = "";

            if (lower.includes("buy") || lower.includes("sui") || lower.includes("send") || lower.includes("money")) {
                if (!isConnected("sui_wallet")) {
                    setMode("action_required");
                    setRequiredAction({ type: "connect_wallet", integrationId: "sui_wallet" });
                    setReply("I need access to your Sui Wallet.");
                    return;
                }
                replyText = "Transaction executed. 10 SUI swapped.";
            }
            else if (lower.includes("schedule") || lower.includes("calendar") || lower.includes("meet")) {
                if (!isConnected("gcal") && !isConnected("outlook")) {
                    setMode("action_required");
                    setRequiredAction({ type: "connect_calendar", integrationId: "gcal" });
                    setReply("I need access to your Calendar.");
                    return;
                }
                replyText = "Consider it done. Scheduled for tomorrow at 10 AM.";
            }
            else if (lower.includes("email") || lower.includes("send to")) {
                if (!isConnected("gmail") && !isConnected("outlook_mail")) {
                    setMode("action_required");
                    setRequiredAction({ type: "connect_email", integrationId: "gmail" });
                    setReply("I need Email access to send that.");
                    return;
                }
                replyText = "Email sent to the team successfully.";
            }
            else {
                replyText = `I'm on it. Processing request: "${input}"`;
            }

            setMode("replying");
            setReply(replyText);
            setInput("");
        }, 1200); // Slightly faster processing
    };

    const handleConnect = () => {
        if (requiredAction) {
            toggleConnection(requiredAction.integrationId);
            setMode("processing");
            setTimeout(() => {
                setMode("replying");
                setReply("Connected. Executing your request now.");
                setRequiredAction(null);
            }, 1000);
        }
    };

    if (!isOpen) return null;

    const targetIntegration = requiredAction ? integrations.find(i => i.id === requiredAction.integrationId) : null;

    return (
        <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-md flex flex-col justify-end">
            <div className="absolute inset-0" onClick={onClose} />

            <div className="relative z-[201] bg-white rounded-t-[32px] p-8 pb-10 shadow-[0_-8px_30px_rgba(0,0,0,0.12)] animate-slide-up">
                <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-10" />

                <div className="flex flex-col items-center justify-center mb-8 min-h-[140px]">
                    {mode === "listening" && (
                        <div className="flex flex-col items-center cursor-pointer transition-transform hover:scale-105 active:scale-95" onClick={toggleMic}>
                            <AudioWave active={true} />
                            <p className="mt-6 text-[#7F56D9] font-medium text-lg animate-pulse">I'm listening...</p>
                        </div>
                    )}

                    {mode === "idle" && (
                        <div className="flex flex-col items-center cursor-pointer group" onClick={toggleMic}>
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
                            <Button size="sm" variant="secondary" onClick={startListening} leftIcon={<RefreshCw size={14} />}>Retry</Button>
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
                            <h3 className="text-xl text-[#101828] font-medium leading-relaxed mb-6">"{reply}"</h3>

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

                            <Button variant="ghost" onClick={onClose} className="mt-8 text-gray-400 hover:text-gray-600">Close</Button>
                        </div>
                    )}

                    {mode === "action_required" && targetIntegration && (
                        <div className="text-center animate-fade-in px-4 w-full max-w-md">
                            <div className="w-14 h-14 bg-[#FEF3F2] rounded-full flex items-center justify-center mx-auto mb-4 text-[#D92D20]">
                                <AlertCircle size={28} />
                            </div>
                            <p className="text-lg text-[#101828] font-medium leading-relaxed mb-6">{reply}</p>

                            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 flex items-center justify-between mb-4 text-left shadow-sm">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold" style={{ background: targetIntegration.iconBg, color: targetIntegration.iconColor }}>
                                        {targetIntegration.icon}
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-gray-900">{targetIntegration.name}</h3>
                                        <p className="text-xs text-gray-500">{targetIntegration.details}</p>
                                    </div>
                                </div>
                                <Button size="sm" onClick={handleConnect}>Connect</Button>
                            </div>
                        </div>
                    )}
                </div>

                <div className="relative">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Type or speak..."
                        className="w-full bg-[#F2F4F7] border-none rounded-2xl py-4 pl-6 pr-14 text-base focus:ring-2 focus:ring-[#7F56D9] transition-all placeholder:text-gray-400"
                        onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                        disabled={mode === 'processing' || mode === 'replying' || mode === 'action_required'}
                    />
                    <button
                        onClick={handleSubmit}
                        disabled={mode === 'processing' || mode === 'replying' || mode === 'action_required'}
                        className="absolute right-2 top-2 p-2.5 bg-[#7F56D9] text-white rounded-xl hover:bg-[#6941C6] active:scale-95 transition-all disabled:opacity-50 disabled:active:scale-100 shadow-sm"
                    >
                        <Send size={20} />
                    </button>
                    {mode !== 'listening' && mode !== 'idle' && mode !== 'error' && (
                        <button
                            onClick={() => { setMode('idle'); setInput(''); setReply(''); stopListening(); }}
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
