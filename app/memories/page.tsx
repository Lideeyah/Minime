'use client';

import React, { useState } from 'react';
import { BottomNav } from '@/components/ui/BottomNav';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Search, Mic, CheckCircle, Calendar } from 'lucide-react';
import styles from './styles.module.css';
import clsx from 'clsx';


type MemoryItem = {
    id: string;
    type: 'Task' | 'Event' | 'Memory';
    title: string;
    subtitle: string;
    time: string;
    icon: React.ElementType;
    iconColor: string;
    badge?: string;
    dateCategory: 'Today' | 'Yesterday' | 'Earlier';
};


type FilterType = 'All' | 'Tasks' | 'Events' | 'Memories';

export default function MemoriesPage() {
    const [activeFilter, setActiveFilter] = useState<FilterType>('All');
    const [searchQuery, setSearchQuery] = useState('');
    const filters: FilterType[] = ['All', 'Tasks', 'Events', 'Memories'];

    const items: MemoryItem[] = [
        {
            id: '1',
            type: 'Task',
            title: 'Buy milk and coffee beans',
            subtitle: 'Task',
            time: '2h ago',
            icon: CheckCircle,
            iconColor: '#4BD27F',
            badge: 'Sui',
            dateCategory: 'Today'
        },
        {
            id: '2',
            type: 'Event',
            title: 'Design Review with Team',
            subtitle: 'Event',
            time: '10:00 AM',
            icon: Calendar,
            iconColor: '#4C7EFF',
            dateCategory: 'Today'
        },
        {
            id: '3',
            type: 'Memory',
            title: '"Great idea for the new campaign..."',
            subtitle: 'Memory',
            time: '4:30 PM',
            icon: Mic,
            iconColor: '#F8B84A',
            badge: 'Sui',
            dateCategory: 'Yesterday'
        }
    ];

    const filteredItems = items.filter(item => {
        const matchesFilter = activeFilter === 'All' || item.type + 's' === activeFilter || (activeFilter === 'Memories' && item.type === 'Memory');
        const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) || item.subtitle.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    const groupedItems = {
        Today: filteredItems.filter(i => i.dateCategory === 'Today'),
        Yesterday: filteredItems.filter(i => i.dateCategory === 'Yesterday'),
    };

    return (
        <main className={styles.main}>
            <header className={styles.header}>
                <h1>Memories</h1>
                <div className={styles.searchBar}>
                    <Input
                        placeholder="Search your life..."
                        leftIcon={<Search size={18} />}
                        value={searchQuery}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                    />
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
                {groupedItems.Today.length > 0 && (
                    <>
                        <div className={styles.sectionTitle}>Today</div>
                        {groupedItems.Today.map(item => (
                            <Card key={item.id} className={styles.itemCard}>
                                <div className={styles.itemIcon}><item.icon size={20} color={item.iconColor} /></div>
                                <div className={styles.itemContent}>
                                    <h3>{item.title}</h3>
                                    <p>{item.subtitle} • {item.time}</p>
                                </div>
                                {item.badge && <div className={styles.suiBadge}>{item.badge}</div>}
                            </Card>
                        ))}
                    </>
                )}

                {groupedItems.Yesterday.length > 0 && (
                    <>
                        <div className={styles.sectionTitle}>Yesterday</div>
                        {groupedItems.Yesterday.map(item => (
                            <Card key={item.id} className={styles.itemCard}>
                                <div className={styles.itemIcon}><item.icon size={20} color={item.iconColor} /></div>
                                <div className={styles.itemContent}>
                                    <h3>{item.title}</h3>
                                    <p>{item.subtitle} • {item.time}</p>
                                </div>
                                {item.badge && <div className={styles.suiBadge}>{item.badge}</div>}
                            </Card>
                        ))}
                    </>
                )}

                {filteredItems.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '40px', color: '#888' }}>
                        <p>No items found</p>
                    </div>
                )}
            </div>

            <BottomNav />
        </main>
    );
}
