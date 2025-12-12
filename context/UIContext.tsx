
"use client";

import React, { createContext, useContext, useState } from "react";
import { AgentOverlay } from "@/components/agent/AgentOverlay";

interface UIContextType {
    isAgentOpen: boolean;
    openAgent: () => void;
    closeAgent: () => void;
    toggleAgent: () => void;
}

const UIContext = createContext<UIContextType | undefined>(undefined);

export function UIProvider({ children }: { children: React.ReactNode }) {
    const [isAgentOpen, setIsAgentOpen] = useState(false);

    const openAgent = () => setIsAgentOpen(true);
    const closeAgent = () => setIsAgentOpen(false);
    const toggleAgent = () => setIsAgentOpen((prev) => !prev);

    return (
        <UIContext.Provider value={{ isAgentOpen, openAgent, closeAgent, toggleAgent }}>
            {children}
            <AgentOverlay isOpen={isAgentOpen} onClose={closeAgent} />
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
