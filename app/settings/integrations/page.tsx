'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, CheckCircle, X, AlertCircle, Shield } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import clsx from 'clsx';
import styles from './styles.module.css';

import { Integration } from '@/context/IntegrationContext';

import { useIntegrations } from '@/context/IntegrationContext';

export default function IntegrationsPage() {
    const router = useRouter();
    const { integrations, toggleConnection } = useIntegrations();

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

                    {/* Verified on Sui Badge for OLS */}
                    {item.id === 'ols' && item.status === 'connected' && (
                        <div className={styles.suiBadge}>
                            <Shield size={12} />
                            <span>Verified on Sui</span>
                        </div>
                    )}
                </div>
                <Button
                    variant={item.status === 'connected' ? 'ghost' : 'secondary'}
                    size="sm"
                    onClick={onToggle}
                    className={styles.actionBtn}
                >
                    {item.status === 'connected' ? 'Disconnect' : 'Connect'}
                </Button>
            </div>
        </Card>
    );
}
