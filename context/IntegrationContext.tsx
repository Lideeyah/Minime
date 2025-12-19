'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useUser } from '@/context/UserContext';

export type ConnectionStatus = 'connected' | 'disconnected' | 'limited';

export interface Integration {
    id: string;
    name: string;
    type: 'calendar' | 'email' | 'files' | 'voice';
    status: ConnectionStatus;
    icon: React.ReactNode;
    iconColor: string;
    iconBg: string;
    details: string;
}

interface IntegrationContextType {
    integrations: Integration[];
    toggleConnection: (id: string) => void;
    isConnected: (id: string) => boolean;
    refreshIntegrations: (emailOverride?: string) => Promise<void>;
}

const IntegrationContext = createContext<IntegrationContextType | undefined>(undefined);

export function IntegrationProvider({ children }: { children: React.ReactNode }) {
    const { profile } = useUser();
    const [integrations, setIntegrations] = useState<Integration[]>([
        { id: 'gcal', name: 'Google Calendar', type: 'calendar', status: 'disconnected', icon: 'G', iconColor: '#EA4335', iconBg: '#FCE8E6', details: 'Read/Write access' },
        { id: 'outlook', name: 'Outlook Calendar', type: 'calendar', status: 'disconnected', icon: 'O', iconColor: '#0078D4', iconBg: '#E6F3FC', details: 'Not connected' },
        { id: 'ols', name: 'OLS Calendar', type: 'calendar', status: 'connected', icon: 'D', iconColor: '#4C7EFF', iconBg: '#E8F0FE', details: 'Decentralized Sync' },
        { id: 'gmail', name: 'Gmail', type: 'email', status: 'connected', icon: 'M', iconColor: '#EA4335', iconBg: '#FCE8E6', details: 'Read/Send access' },
        { id: 'outlook_mail', name: 'Outlook Mail', type: 'email', status: 'disconnected', icon: 'O', iconColor: '#0078D4', iconBg: '#E6F3FC', details: 'Not connected' },
        { id: 'gdrive', name: 'Google Drive', type: 'files', status: 'disconnected', icon: 'D', iconColor: '#34A853', iconBg: '#E6F4EA', details: 'Not connected' },
        { id: 'icloud', name: 'iCloud Drive', type: 'files', status: 'limited', icon: 'C', iconColor: '#000', iconBg: '#F0F0F0', details: 'Limited PWA access' },
        { id: 'sui_wallet', name: 'Sui Wallet', type: 'wallet' as any, status: 'disconnected', icon: 'S', iconColor: '#3898EC', iconBg: '#EAF4FC', details: '0 SUI' },

    ]);

    // Load from localStorage on mount
    useEffect(() => {
        const saved = localStorage.getItem('minime_integrations');
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                // Merge saved status with default config to keep icons/details up to date
                setIntegrations(prev => prev.map(p => {
                    const found = parsed.find((s: Integration) => s.id === p.id);
                    return found ? { ...p, status: found.status } : p;
                }));
            } catch (e) {
                console.error('Failed to load integrations', e);
            }
        }
    }, []);

    // Save to localStorage on change
    useEffect(() => {
        localStorage.setItem('minime_integrations', JSON.stringify(integrations));
    }, [integrations]);

    const refreshIntegrations = useCallback(async (emailOverride?: string) => {
        const email = emailOverride || profile?.email;
        if (!email) return;
        try {
            const res = await fetch(`/api/integrations/status?email=${encodeURIComponent(email)}`);
            if (!res.ok) return;
            const payload = await res.json();
            setIntegrations(prev => prev.map(integration => {
                const remote = payload[integration.id];
                if (!remote) return integration;
                return {
                    ...integration,
                    status: remote.status as ConnectionStatus,
                    details: remote.details ?? integration.details,
                };
            }));
        } catch (error) {
            console.error('Failed to refresh integrations', error);
        }
    }, [profile?.email]);

    useEffect(() => {
        refreshIntegrations();
    }, [refreshIntegrations]);

    const toggleConnection = (id: string) => {
        setIntegrations(prev => prev.map(i => {
            if (i.id === id) {
                return { ...i, status: i.status === 'connected' ? 'disconnected' : 'connected' };
            }
            return i;
        }));
    };

    const isConnected = (id: string) => {
        return integrations.find(i => i.id === id)?.status === 'connected';
    };

    return (
        <IntegrationContext.Provider value={{ integrations, toggleConnection, isConnected, refreshIntegrations }}>
            {children}
        </IntegrationContext.Provider>
    );
}

export function useIntegrations() {
    const context = useContext(IntegrationContext);
    if (context === undefined) {
        throw new Error('useIntegrations must be used within an IntegrationProvider');
    }
    return context;
}
