'use client';

import React, { useState } from 'react';
import { Mic, Calendar as CalendarIcon, Zap, MoreHorizontal } from 'lucide-react';
import { BottomNav } from '@/components/ui/BottomNav';
import { Card } from '@/components/ui/Card';
import { Waveform } from '@/components/ui/Waveform';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import styles from './home.module.css';


export default function HomePage() {
    const [isListening, setIsListening] = useState(false);
    const [showCapture, setShowCapture] = useState(false);
    const [aiResult, setAiResult] = useState<string | null>(null);

    const handleMicClick = () => {
        setShowCapture(true);
        setIsListening(true);
        // Simulate AI processing
        setTimeout(() => {
            setIsListening(false);
            // Simulate missing calendar integration
            setAiResult("I can schedule that, but I need access to your calendar first.");
        }, 3000);
    };

    const handleCloseCapture = () => {
        setShowCapture(false);
        setAiResult(null);
        setIsListening(false);
    };

    return (
        <main className={styles.main}>
            <header className={styles.header}>
                <div>
                    <h1 className={styles.greeting}>Good Afternoon, Alex</h1>
                    <p className={styles.date}>Tuesday, Dec 6</p>
                </div>
                <div className={styles.avatar}>A</div>
            </header>

            {/* Today's Schedule */}
            <section className={styles.section}>
                <div className={styles.sectionHeader}>
                    <h2>Today</h2>
                    <Button variant="ghost" size="sm">See all</Button>
                </div>
                <div className={styles.scheduleList}>
                    <Card className={styles.eventCard}>
                        <div className={styles.eventTime}>10:00 AM</div>
                        <div className={styles.eventInfo}>
                            <h3>Design Review</h3>
                            <p>Zoom • 1h</p>
                        </div>
                        <div className={styles.eventStatus} />
                    </Card>
                    <Card className={styles.eventCard}>
                        <div className={styles.eventTime}>2:00 PM</div>
                        <div className={styles.eventInfo}>
                            <h3>Client Call</h3>
                            <p>Google Meet • 45m</p>
                        </div>
                        <div className={styles.eventStatus} />
                    </Card>
                </div>
            </section>

            {/* Quick Automations */}
            <section className={styles.section}>
                <div className={styles.sectionHeader}>
                    <h2>Quick Actions</h2>
                </div>
                <div className={styles.automationGrid}>
                    <Card className={styles.automationCard} padding="sm">
                        <div className={styles.autoIcon} style={{ background: '#E3F2FD', color: '#2196F3' }}><Zap size={20} /></div>
                        <span>Email Summary</span>
                    </Card>
                    <Card className={styles.automationCard} padding="sm">
                        <div className={styles.autoIcon} style={{ background: '#E8F5E9', color: '#4CAF50' }}><CalendarIcon size={20} /></div>
                        <span>Block Focus</span>
                    </Card>
                    <Card className={styles.automationCard} padding="sm">
                        <div className={styles.autoIcon} style={{ background: '#FFF3E0', color: '#FF9800' }}><MoreHorizontal size={20} /></div>
                        <span>More</span>
                    </Card>
                </div>
            </section>

            {/* Activity Feed */}
            <section className={styles.section}>
                <div className={styles.sectionHeader}>
                    <h2>Recent Memory</h2>
                </div>
                <Card className={styles.memoryCard}>
                    <div className={styles.memoryHeader}>
                        <span className={styles.memoryTag}>Voice Note</span>
                        <span className={styles.memoryTime}>2h ago</span>
                    </div>
                    <p className={styles.memoryText}>&quot;Remember to buy milk and coffee beans on the way home.&quot;</p>
                    <div className={styles.suiBadge}>
                        <div className={styles.suiDot} /> Anchored on Sui
                        <span className={styles.objectId}>ID: 0x1d...44</span>
                    </div>
                </Card>
            </section>

            {/* Floating Mic Button */}
            <button className={styles.micButton} onClick={handleMicClick}>
                <Mic size={32} />
            </button>

            <BottomNav />

            {/* Voice Capture Modal */}
            <Modal
                isOpen={showCapture}
                onClose={handleCloseCapture}
                type="bottom-sheet"
                title={aiResult ? "AI Suggestion" : "Listening..."}
            >
                <div className={styles.captureContent}>
                    {!aiResult ? (
                        <div className={styles.listeningState}>
                            <Waveform isListening={isListening} />
                            <p className={styles.listeningText}>Go ahead, I&apos;m listening...</p>
                        </div>
                    ) : (
                        <div className={styles.resultState}>
                            <p className={styles.aiText}>{aiResult}</p>
                            <div className={styles.confirmActions}>
                                {aiResult?.includes("need access") ? (
                                    <>
                                        <Button variant="secondary" onClick={handleCloseCapture}>Skip</Button>
                                        <Button variant="primary" onClick={() => window.location.href = '/settings/integrations'}>Connect Calendar</Button>
                                    </>
                                ) : (
                                    <>
                                        <Button variant="secondary" onClick={handleCloseCapture}>Cancel</Button>
                                        <Button variant="primary" onClick={handleCloseCapture}>Confirm</Button>
                                    </>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </Modal>
        </main>
    );
}
