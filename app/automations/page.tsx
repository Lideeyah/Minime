'use client';

import React, { useState } from 'react';
import { BottomNav } from '@/components/ui/BottomNav';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Plus, Mail, MessageSquare, Bell, Phone } from 'lucide-react';
import styles from './styles.module.css';
import clsx from 'clsx';

const templates = [
    { id: 1, icon: <Mail size={24} />, title: 'Email Reminder', desc: 'Send email reminder every Friday', active: true, color: '#E3F2FD', iconColor: '#2196F3' },
    { id: 2, icon: <MessageSquare size={24} />, title: 'Daily Check-in', desc: 'Ask me how my day went at 8PM', active: false, color: '#E8F5E9', iconColor: '#4CAF50' },
    { id: 3, icon: <Bell size={24} />, title: 'Missed Meeting', desc: 'Notify me if I miss a meeting', active: true, color: '#FFF3E0', iconColor: '#FF9800' },
    { id: 4, icon: <Phone size={24} />, title: 'Call Summary', desc: 'Summarize all my calls this week', active: false, color: '#F3E5F5', iconColor: '#9C27B0' },
];

export default function AutomationsPage() {
    const [automations, setAutomations] = useState(templates);

    const toggleAutomation = (id: number) => {
        // Mock check for integration
        if (id === 1 || id === 2) { // Email automations
            const isConnected = confirm("Minime needs access to your Email to enable this. Connect now?");
            if (!isConnected) return;
        }
        setAutomations(automations.map(a => a.id === id ? { ...a, active: !a.active } : a));
    };

    return (
        <main className={styles.main}>
            <header className={styles.header}>
                <h1>Automations</h1>
                <Button size="sm" leftIcon={<Plus size={16} />}>New</Button>
            </header>

            <div className={styles.grid}>
                {automations.map(auto => (
                    <Card key={auto.id} className={styles.card}>
                        <div className={styles.cardHeader}>
                            <div className={styles.icon} style={{ background: auto.color, color: auto.iconColor }}>
                                {auto.icon}
                            </div>
                            <div
                                className={clsx(styles.toggle, auto.active && styles.active)}
                                onClick={() => toggleAutomation(auto.id)}
                            >
                                <div className={styles.toggleKnob} />
                            </div>
                        </div>
                        <h3 className={styles.title}>{auto.title}</h3>
                        <p className={styles.desc}>{auto.desc}</p>
                    </Card>
                ))}
            </div>

            <BottomNav />
        </main>
    );
}
