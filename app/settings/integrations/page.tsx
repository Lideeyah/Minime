'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ChevronLeft, CheckCircle, AlertCircle, RefreshCw, X } from 'lucide-react';
import styles from './styles.module.css';
import clsx from 'clsx';

type ConnectionStatus = 'connected' | 'disconnected' | 'limited';

interface Integration {
    id: string;
    name: string;
    type: 'calendar' | 'email' | 'files' | 'voice';
    status: ConnectionStatus;
    icon: React.ReactNode;
    iconColor: string;
    iconBg: string;
    details: string;
}

export default function IntegrationsPage() {
    const router = useRouter();
    const [integrations, setIntegrations] = useState<Integration[]>([
        { id: 'gcal', name: 'Google Calendar', type: 'calendar', status: 'connected', icon: 'G', iconColor: '#EA4335', iconBg: '#FCE8E6', details: 'Read/Write access' },
        { id: 'outlook', name: 'Outlook Calendar', type: 'calendar', status: 'disconnected', icon: 'O', iconColor: '#0078D4', iconBg: '#E6F3FC', details: 'Not connected' },
        { id: 'ols', name: 'OLS Calendar', type: 'calendar', status: 'connected', icon: 'D', iconColor: '#4C7EFF', iconBg: '#E8F0FE', details: 'Decentralized Sync' },
        { id: 'gmail', name: 'Gmail', type: 'email', status: 'connected', icon: 'M', iconColor: '#EA4335', iconBg: '#FCE8E6', details: 'Read/Send access' },
        { id: 'outlook_mail', name: 'Outlook Mail', type: 'email', status: 'disconnected', icon: 'O', iconColor: '#0078D4', iconBg: '#E6F3FC', details: 'Not connected' },
        { id: 'gdrive', name: 'Google Drive', type: 'files', status: 'disconnected', icon: 'D', iconColor: '#34A853', iconBg: '#E6F4EA', details: 'Not connected' },
        { id: 'icloud', name: 'iCloud Drive', type: 'files', status: 'limited', icon: 'C', iconColor: '#000', iconBg: '#F0F0F0', details: 'Limited PWA access' },
    ]);

    const toggleConnection = (id: string) => {
        setIntegrations(integrations.map(i => {
            if (i.id === id) {
                return { ...i, status: i.status === 'connected' ? 'disconnected' : 'connected' };
            }
            return i;
        }));
    };

    return (
        <main className={styles.main}>
            <header className={styles.header}>
                <button onClick={() => router.back()} className={styles.backBtn}>
                    <ChevronLeft size={24} />
                </button>
                <h1>Linked Apps</h1>
            </header>

            <div className={styles.section}>
                <h2 className={styles.sectionTitle}>Calendars</h2>
                <div className={styles.list}>
                    {integrations.filter(i => i.type === 'calendar').map(item => (
                        <IntegrationCard key={item.id} item={item} onToggle={() => toggleConnection(item.id)} />
                    ))}
                </div>
            </div>

            <div className={styles.section}>
                <h2 className={styles.sectionTitle}>Email</h2>
                <div className={styles.list}>
                    {integrations.filter(i => i.type === 'email').map(item => (
                        <IntegrationCard key={item.id} item={item} onToggle={() => toggleConnection(item.id)} />
                    ))}
                </div>
            </div>

            <div className={styles.section}>
                <h2 className={styles.sectionTitle}>Files & Storage</h2>
                <div className={styles.list}>
                    {integrations.filter(i => i.type === 'files').map(item => (
                        <IntegrationCard key={item.id} item={item} onToggle={() => toggleConnection(item.id)} />
                    ))}
                </div>
            </div>
        </main>
    );
}

function IntegrationCard({ item, onToggle }: { item: Integration, onToggle: () => void }) {
    return (
        <Card className={styles.card}>
            <div className={styles.cardHeader}>
                <div className={styles.icon} style={{ color: item.iconColor, background: item.iconBg }}>
                    {item.icon}
                </div>
                <div className={styles.info}>
                    <h3>{item.name}</h3>
                    <p className={clsx(
                        styles.statusText,
                        item.status === 'connected' && styles.textConnected,
                        item.status === 'disconnected' && styles.textDisconnected,
                        item.status === 'limited' && styles.textLimited
                    )}>
                        {item.status === 'connected' && <CheckCircle size={12} />}
                        {item.status === 'disconnected' && <X size={12} />}
                        {item.status === 'limited' && <AlertCircle size={12} />}
                        {item.details}
                    </p>
                </div>
                <Button
                    variant={item.status === 'connected' ? 'ghost' : 'secondary'}
                    size="sm"
                    onClick={onToggle}
                    className={styles.actionBtn}
                >
                    {item.status === 'connected' ? 'Unlink' : 'Connect'}
                </Button>
            </div>
            {item.status === 'connected' && (
                <div className={styles.cardFooter}>
                    <div className={styles.suiDetails}>
                        <span className={styles.suiLabel}>Permission Object</span>
                        <span className={styles.suiValue}>0x8a...2b</span>
                    </div>
                    <div className={styles.syncActions}>
                        <span className={styles.lastSynced}>Synced: Just now</span>
                        <button className={styles.syncBtn}><RefreshCw size={14} /></button>
                    </div>
                </div>
            )}
        </Card>
    );
}
