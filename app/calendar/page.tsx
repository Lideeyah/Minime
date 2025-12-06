'use client';

import React from 'react';
import { BottomNav } from '@/components/ui/BottomNav';
import { Card } from '@/components/ui/Card';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import styles from './styles.module.css';

export default function CalendarPage() {
    const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    const dates = Array.from({ length: 31 }, (_, i) => i + 1);

    return (
        <main className={styles.main}>
            <header className={styles.header}>
                <h1>Calendar</h1>
                <div className={styles.monthNav}>
                    <button><ChevronLeft size={24} /></button>
                    <span>December 2025</span>
                    <button><ChevronRight size={24} /></button>
                </div>
            </header>

            <div className={styles.calendarGrid}>
                {days.map(day => (
                    <div key={day} className={styles.dayLabel}>{day}</div>
                ))}
                {/* Offset for Dec 1st 2025 (Monday) */}
                <div />
                {dates.map(date => (
                    <div key={date} className={styles.dateCell}>
                        <span className={date === 6 ? styles.today : ''}>{date}</span>
                        {date === 6 && <div className={styles.dot} />}
                        {date === 10 && <div className={styles.dot} />}
                        {date === 25 && <div className={styles.dot} style={{ background: '#F8B84A' }} />}
                    </div>
                ))}
            </div>

            <div className={styles.timeline}>
                <h2>Upcoming</h2>
                <Card className={styles.eventCard}>
                    <div className={styles.time}>10:00 AM</div>
                    <div className={styles.details}>
                        <h3>Design Review</h3>
                        <p>Today • Zoom</p>
                    </div>
                </Card>
                <Card className={styles.eventCard}>
                    <div className={styles.time}>Dec 10</div>
                    <div className={styles.details}>
                        <h3>Project Launch</h3>
                        <p>All Day • Office</p>
                    </div>
                </Card>
            </div>

            <BottomNav />
        </main>
    );
}
