'use client';

import React, { useState } from 'react';
import { BottomNav } from '@/components/ui/BottomNav';
import { Card } from '@/components/ui/Card';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import styles from './styles.module.css';

export default function CalendarPage() {
    const [isTidying, setIsTidying] = useState(false);

    const handleTidyUp = () => {
        setIsTidying(true);
        setTimeout(() => {
            setIsTidying(false);
            alert("I've optimized your schedule! Moved 'Deep Work' to 10 AM to avoid conflicts.");
        }, 2000);
    };

    return (
        <main className={styles.main}>
            <header className={styles.header}>
                <h1>Calendar</h1>
                <div className={styles.dateSelector}>
                    <span className={styles.activeDate}>Today</span>
                    <span>Dec 7</span>
                    <span>Dec 8</span>
                </div>
            </header>

            <div className={styles.timeline}>
                {/* Time Indicators */}
                <div className={styles.timeColumn}>
                    <span>9 AM</span>
                    <span>10 AM</span>
                    <span>11 AM</span>
                    <span>12 PM</span>
                    <span>1 PM</span>
                    <span>2 PM</span>
                    <span>3 PM</span>
                </div>

                {/* Events */}
                <div className={styles.eventsColumn}>
                    <Card className={styles.eventCard} style={{ top: '60px', height: '60px', background: '#E3F2FD' }}>
                        <h3>Team Sync</h3>
                        <p>9:00 - 10:00</p>
                    </Card>
                    <Card className={styles.eventCard} style={{ top: '140px', height: '90px', background: '#FFF3E0' }}>
                        <h3>Deep Work</h3>
                        <p>10:30 - 12:00</p>
                    </Card>
                    <Card className={styles.eventCard} style={{ top: '300px', height: '60px', background: '#E8F5E9' }}>
                        <h3>Lunch with Sarah</h3>
                        <p>1:00 - 2:00</p>
                    </Card>
                </div>
            </div>

            {/* Tidy Up FAB */}
            <button className={styles.tidyBtn} onClick={handleTidyUp} disabled={isTidying}>
                {isTidying ? (
                    <div className={styles.spinner} />
                ) : (
                    <>
                        <Sparkles size={20} />
                        <span>Tidy Up</span>
                    </>
                )}
            </button>

            <BottomNav />
        </main>
    );
}
