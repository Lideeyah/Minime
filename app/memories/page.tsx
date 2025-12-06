'use client';

import React, { useState } from 'react';
import { BottomNav } from '@/components/ui/BottomNav';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Search, Mic, CheckCircle, Calendar } from 'lucide-react';
import styles from './styles.module.css';
import clsx from 'clsx';

type FilterType = 'All' | 'Tasks' | 'Events' | 'Memories';

export default function MemoriesPage() {
    const [activeFilter, setActiveFilter] = useState<FilterType>('All');
    const filters: FilterType[] = ['All', 'Tasks', 'Events', 'Memories'];

    return (
        <main className={styles.main}>
            <header className={styles.header}>
                <h1>Memories</h1>
                <div className={styles.searchBar}>
                    <Input placeholder="Search your life..." leftIcon={<Search size={18} />} />
                </div>
                <div className={styles.filters}>
                    {filters.map(f => (
                        <button
                            key={f}
                            className={clsx(styles.filterChip, activeFilter === f && styles.active)}
                            onClick={() => setActiveFilter(f)}
                        >
                            {f}
                        </button>
                    ))}
                </div>
            </header>

            <div className={styles.list}>
                <div className={styles.sectionTitle}>Today</div>

                <Card className={styles.itemCard}>
                    <div className={styles.itemIcon}><CheckCircle size={20} color="#4BD27F" /></div>
                    <div className={styles.itemContent}>
                        <h3>Buy milk and coffee beans</h3>
                        <p>Task • 2h ago</p>
                    </div>
                    <div className={styles.suiBadge}>Sui</div>
                </Card>

                <Card className={styles.itemCard}>
                    <div className={styles.itemIcon}><Calendar size={20} color="#4C7EFF" /></div>
                    <div className={styles.itemContent}>
                        <h3>Design Review with Team</h3>
                        <p>Event • 10:00 AM</p>
                    </div>
                </Card>

                <div className={styles.sectionTitle}>Yesterday</div>

                <Card className={styles.itemCard}>
                    <div className={styles.itemIcon}><Mic size={20} color="#F8B84A" /></div>
                    <div className={styles.itemContent}>
                        <h3>&quot;Great idea for the new campaign...&quot;</h3>
                        <p>Memory • 4:30 PM</p>
                    </div>
                    <div className={styles.suiBadge}>Sui</div>
                </Card>
            </div>

            <BottomNav />
        </main>
    );
}
