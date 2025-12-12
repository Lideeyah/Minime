'use client';


import React, { useState } from 'react';
import { BottomNav } from '@/components/ui/BottomNav';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import clsx from 'clsx';
import styles from './styles.module.css';

export default function CalendarPage() {
    const [isTidying, setIsTidying] = useState(false);
    const [selectedDate, setSelectedDate] = useState('Today');
    const [showModal, setShowModal] = useState(false);
    const [modalMessage, setModalMessage] = useState('');

    const handleTidyUp = () => {
        setIsTidying(true);
        setTimeout(() => {
            setIsTidying(false);
            setModalMessage("I've optimized your schedule! Moved 'Deep Work' to 10 AM to avoid conflicts.");
            setShowModal(true);
        }, 2000);
    };

    const handleDateClick = (date: string) => {
        setSelectedDate(date);
    };

    return (
        <main className={styles.main}>
            <header className={styles.header}>
                <h1>Calendar</h1>
                <div className={styles.dateSelector}>
                    {['Today', 'Dec 7', 'Dec 8'].map(date => (
                        <span
                            key={date}
                            className={clsx(styles.dateOption, selectedDate === date && styles.activeDate)}
                            onClick={() => handleDateClick(date)}
                        >
                            {date}
                        </span>
                    ))}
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

                {/* Events - Mocked for Today, empty for others for now */}
                <div className={styles.eventsColumn}>
                    {selectedDate === 'Today' ? (
                        <>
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
                        </>
                    ) : (
                        <div style={{ paddingTop: '100px', textAlign: 'center', color: '#999' }}>
                            <p>No events scheduled</p>
                        </div>
                    )}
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

            <Modal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                title="Schedule Optimized"
                type="center"
            >
                <div style={{ padding: '20px', textAlign: 'center' }}>
                    <p style={{ marginBottom: '20px', color: '#666' }}>
                        {modalMessage}
                    </p>
                    <Button variant="primary" onClick={() => setShowModal(false)} fullWidth>
                        Great, thanks!
                    </Button>
                </div>
            </Modal>
        </main>
    );
}
