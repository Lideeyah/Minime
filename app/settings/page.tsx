'use client';


import React, { useState } from 'react';
import { BottomNav } from '@/components/ui/BottomNav';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { User, Mic, Shield, Smartphone, LogOut, ChevronRight, Database } from 'lucide-react';
import styles from './styles.module.css';

export default function SettingsPage() {
    const [showFeatureModal, setShowFeatureModal] = useState(false);
    const [featureName, setFeatureName] = useState('');

    const handleFeatureClick = (name: string) => {
        setFeatureName(name);
        setShowFeatureModal(true);
    };

    return (
        <main className={styles.main}>
            <header className={styles.header}>
                <h1>Settings</h1>
            </header>

            <div className={styles.section}>
                <h2>Account</h2>
                <Card className={styles.card} padding="none">
                    <div className={styles.row} onClick={() => window.location.href = '/settings/integrations'}>
                        <div className={styles.icon}><User size={20} /></div>
                        <div className={styles.info}>
                            <h3>Profile</h3>
                            <p>Alex Doe</p>
                        </div>
                        <ChevronRight size={20} className={styles.arrow} />
                    </div>
                    <div className={styles.divider} />
                    <div className={styles.row} onClick={() => window.location.href = '/settings/integrations'}>
                        <div className={styles.icon}><Shield size={20} /></div>
                        <div className={styles.info}>
                            <h3>Linked Apps</h3>
                            <p>Google, Outlook, Sui</p>
                        </div>
                        <ChevronRight size={20} className={styles.arrow} />
                    </div>
                    <div className={styles.divider} />
                    <div className={styles.row} onClick={() => window.location.href = '/settings/control-panel'}>
                        <div className={styles.icon}><Database size={20} /></div>
                        <div className={styles.info}>
                            <h3>On-Chain Control</h3>
                            <p>Identity, Permissions, Logs</p>
                        </div>
                        <ChevronRight size={20} className={styles.arrow} />
                    </div>
                </Card>
            </div>

            <div className={styles.section}>
                <h2>Preferences</h2>
                <Card className={styles.card} padding="none">
                    <div className={styles.row} onClick={() => handleFeatureClick('Voice Settings')}>
                        <div className={styles.icon}><Mic size={20} /></div>
                        <div className={styles.info}>
                            <h3>Voice Settings</h3>
                            <p>Fast • Female</p>
                        </div>
                        <ChevronRight size={20} className={styles.arrow} />
                    </div>
                    <div className={styles.divider} />
                    <div className={styles.row} onClick={() => handleFeatureClick('App Icon')}>
                        <div className={styles.icon}><Smartphone size={20} /></div>
                        <div className={styles.info}>
                            <h3>App Icon</h3>
                            <p>Default</p>
                        </div>
                        <ChevronRight size={20} className={styles.arrow} />
                    </div>
                </Card>
            </div>

            <div className={styles.section}>
                <Button
                    variant="secondary"
                    className={styles.logoutBtn}
                    leftIcon={<LogOut size={18} />}
                    onClick={() => handleFeatureClick('Log Out')}
                >
                    Log Out
                </Button>
                <p className={styles.version}>Minime v1.0.0 • Built on Sui</p>
            </div>

            <BottomNav />

            <Modal
                isOpen={showFeatureModal}
                onClose={() => setShowFeatureModal(false)}
                title="Coming Soon"
                type="center"
            >
                <div style={{ padding: '20px', textAlign: 'center' }}>
                    <p style={{ marginBottom: '20px', color: '#666' }}>
                        The <strong>{featureName}</strong> feature is currently under development. Stay tuned for updates!
                    </p>
                    <Button variant="primary" onClick={() => setShowFeatureModal(false)} fullWidth>
                        Got it
                    </Button>
                </div>
            </Modal>
        </main>
    );
}
