'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Calendar, Zap, Layers, Wallet, Settings } from 'lucide-react';
import clsx from 'clsx';
import styles from './styles.module.css';

export const BottomNav = () => {
    const pathname = usePathname();

    const isActive = (path: string) => pathname === path;

    return (
        <nav className={styles.nav}>
            <Link href="/" className={clsx(styles.item, isActive('/') && styles.active)}>
                <Home size={24} />
            </Link>
            <Link href="/calendar" className={clsx(styles.item, isActive('/calendar') && styles.active)}>
                <Calendar size={24} />
            </Link>
            <div className={styles.spacer} /> {/* Space for Mic Button */}
            <Link href="/finance" className={clsx(styles.item, isActive('/finance') && styles.active)}>
                <Wallet size={24} />
            </Link>
            <Link href="/automations" className={clsx(styles.item, isActive('/automations') && styles.active)}>
                <Zap size={24} />
            </Link>
            <Link href="/memories" className={clsx(styles.item, isActive('/memories') && styles.active)}>
                <Layers size={24} />
            </Link>
        </nav>
    );
};
