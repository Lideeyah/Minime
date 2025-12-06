'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ChevronLeft, Shield, Key, Database, Activity, Trash2, ExternalLink } from 'lucide-react';
import styles from './styles.module.css';
import clsx from 'clsx';

export default function ControlPanelPage() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<'identity' | 'permissions' | 'memories'>('identity');

    return (
        <main className={styles.main}>
            <header className={styles.header}>
                <button onClick={() => router.back()} className={styles.backBtn}>
                    <ChevronLeft size={24} />
                </button>
                <div>
                    <h1>On-Chain Control</h1>
                    <p className={styles.subtitle}>Manage your Sui Objects</p>
                </div>
            </header>

            <div className={styles.tabs}>
                <button
                    className={clsx(styles.tab, activeTab === 'identity' && styles.activeTab)}
                    onClick={() => setActiveTab('identity')}
                >
                    Identity
                </button>
                <button
                    className={clsx(styles.tab, activeTab === 'permissions' && styles.activeTab)}
                    onClick={() => setActiveTab('permissions')}
                >
                    Permissions
                </button>
                <button
                    className={clsx(styles.tab, activeTab === 'memories' && styles.activeTab)}
                    onClick={() => setActiveTab('memories')}
                >
                    Memories
                </button>
            </div>

            <div className={styles.content}>
                {activeTab === 'identity' && <IdentityView />}
                {activeTab === 'permissions' && <PermissionsView />}
                {activeTab === 'memories' && <MemoriesView />}
            </div>
        </main>
    );
}

function IdentityView() {
    return (
        <div className={styles.view}>
            <Card className={styles.objectCard}>
                <div className={styles.cardHeader}>
                    <div className={styles.icon} style={{ background: '#E8F0FE', color: '#4C7EFF' }}><Shield size={24} /></div>
                    <div className={styles.info}>
                        <h3>Minime Identity Object</h3>
                        <p className={styles.objectId}>ID: 0x71...39a2</p>
                    </div>
                    <div className={styles.badge}>Active</div>
                </div>
                <div className={styles.details}>
                    <div className={styles.detailRow}>
                        <span>Owner</span>
                        <span className={styles.mono}>0xUser...Wallet</span>
                    </div>
                    <div className={styles.detailRow}>
                        <span>Created</span>
                        <span>Dec 6, 2025</span>
                    </div>
                    <div className={styles.detailRow}>
                        <span>Trust Level</span>
                        <span>Full Access</span>
                    </div>
                </div>
                <div className={styles.actions}>
                    <Button variant="secondary" size="sm" leftIcon={<ExternalLink size={14} />}>View on Explorer</Button>
                    <Button variant="ghost" size="sm" className={styles.dangerBtn} leftIcon={<Trash2 size={14} />}>Revoke Identity</Button>
                </div>
            </Card>
        </div>
    );
}

function PermissionsView() {
    const perms = [
        { id: '1', name: 'Gmail Permission', scope: 'read, send', hash: '0x8a...2b', app: 'Gmail' },
        { id: '2', name: 'Calendar Permission', scope: 'read, write', hash: '0x3c...9f', app: 'Google Calendar' },
    ];

    return (
        <div className={styles.view}>
            {perms.map(p => (
                <Card key={p.id} className={styles.objectCard}>
                    <div className={styles.cardHeader}>
                        <div className={styles.icon} style={{ background: '#FCE8E6', color: '#EA4335' }}><Key size={24} /></div>
                        <div className={styles.info}>
                            <h3>{p.name}</h3>
                            <p className={styles.objectId}>Hash: {p.hash}</p>
                        </div>
                    </div>
                    <div className={styles.details}>
                        <div className={styles.detailRow}>
                            <span>App</span>
                            <span>{p.app}</span>
                        </div>
                        <div className={styles.detailRow}>
                            <span>Scopes</span>
                            <span className={styles.mono}>{p.scope}</span>
                        </div>
                    </div>
                    <div className={styles.actions}>
                        <Button variant="secondary" size="sm" leftIcon={<ExternalLink size={14} />}>Verify Hash</Button>
                        <Button variant="ghost" size="sm" className={styles.dangerBtn}>Revoke</Button>
                    </div>
                </Card>
            ))}
        </div>
    );
}

function MemoriesView() {
    const memories = [
        { id: '1', type: 'Memory', desc: 'Voice Note: "Buy milk"', hash: '0x1d...44', time: '2h ago' },
        { id: '2', type: 'Automation', desc: 'Email Reminder: Friday', hash: '0x9a...11', time: '1d ago' },
    ];

    return (
        <div className={styles.view}>
            {memories.map(m => (
                <Card key={m.id} className={styles.objectCard}>
                    <div className={styles.cardHeader}>
                        <div className={styles.icon} style={{ background: '#E6F4EA', color: '#34A853' }}>
                            {m.type === 'Memory' ? <Database size={24} /> : <Activity size={24} />}
                        </div>
                        <div className={styles.info}>
                            <h3>{m.type} Object</h3>
                            <p className={styles.objectId}>{m.desc}</p>
                        </div>
                    </div>
                    <div className={styles.details}>
                        <div className={styles.detailRow}>
                            <span>Content Hash</span>
                            <span className={styles.mono}>{m.hash}</span>
                        </div>
                        <div className={styles.detailRow}>
                            <span>Timestamp</span>
                            <span>{m.time}</span>
                        </div>
                    </div>
                    <div className={styles.actions}>
                        <Button variant="secondary" size="sm" leftIcon={<ExternalLink size={14} />}>Verify</Button>
                        <Button variant="ghost" size="sm" className={styles.dangerBtn}>Delete</Button>
                    </div>
                </Card>
            ))}
        </div>
    );
}
