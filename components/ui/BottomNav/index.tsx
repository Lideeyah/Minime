'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Calendar, Zap, Layers, Wallet, Mic, Settings } from 'lucide-react';
import clsx from 'clsx';
import styles from './styles.module.css';
import { useUI } from '@/context/UIContext';

export const BottomNav = () => {
    const pathname = usePathname();
    const { isAgentOpen, openAgent, closeAgent } = useUI();

    const isActive = (path: string) => pathname === path;

    return (
        <>
            <nav className={styles.nav}>
                <Link href="/home" className={clsx(styles.item, isActive('/home') && styles.active)}>
                    <Home size={24} />
                    <span className={styles.label}>Home</span>
                </Link>
                <Link href="/calendar" className={clsx(styles.item, isActive('/calendar') && styles.active)}>
                    <Calendar size={24} />
                    <span className={styles.label}>Calendar</span>
                </Link>

                <div className={styles.fabContainer}>
                    <button className={styles.fab} onClick={openAgent}>
                        <Mic size={28} />
                    </button>
                </div>

                <Link href="/finance" className={clsx(styles.item, isActive('/finance') && styles.active)}>
                    <Wallet size={24} />
                    <span className={styles.label}>Money</span>
                </Link>
                <Link href="/settings" className={clsx(styles.item, isActive('/settings') && styles.active)}>
                    <Settings size={24} />
                    <span className={styles.label}>Settings</span>
                </Link>
            </nav>
        </>
    );
};
