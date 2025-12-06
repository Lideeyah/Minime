'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Mic, Bell, Wallet, ArrowRight, Shield } from 'lucide-react';
import styles from './styles.module.css';
import clsx from 'clsx';

type Step = 'splash' | 'name' | 'permissions' | 'apps' | 'wallet' | 'complete';

export default function OnboardingPage() {
    const router = useRouter();
    const [step, setStep] = useState<Step>('splash');
    const [name, setName] = useState('');
    const [permissions, setPermissions] = useState({ mic: false, notifs: false });
    const [walletConnected, setWalletConnected] = useState(false);

    const nextStep = (next: Step) => {
        setStep(next);
    };

    const handleComplete = () => {
        // Save state/auth here
        router.push('/');
    };

    return (
        <div className={styles.container}>
            {/* Splash Screen */}
            {step === 'splash' && (
                <div className={clsx(styles.step, styles.splash)}>
                    <div className={styles.logo}>M</div>
                    <h1 className={styles.title}>Minime</h1>
                    <p className={styles.tagline}>Your life, remembered.<br />Your tasks, automated.</p>
                    <Button className={styles.cta} onClick={() => nextStep('name')} rightIcon={<ArrowRight size={18} />}>
                        Get Started
                    </Button>
                </div>
            )}

            {/* Name Screen */}
            {step === 'name' && (
                <div className={clsx(styles.step, styles.fadeIn)}>
                    <h2 className={styles.heading}>What should Minime call you?</h2>
                    <Input
                        placeholder="Your name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        autoFocus
                    />
                    <div className={styles.actions}>
                        <Button disabled={!name} onClick={() => nextStep('permissions')}>
                            Continue
                        </Button>
                    </div>
                </div>
            )}

            {/* Permissions Screen */}
            {step === 'permissions' && (
                <div className={clsx(styles.step, styles.fadeIn)}>
                    <h2 className={styles.heading}>Enable Powers</h2>
                    <p className={styles.subtext}>Minime needs access to help you better.</p>

                    <div className={styles.permissionList}>
                        <div className={styles.permissionItem}>
                            <div className={styles.permIcon}><Mic size={24} /></div>
                            <div className={styles.permInfo}>
                                <h3>Microphone</h3>
                                <p>To hear your commands and memories.</p>
                            </div>
                            <Button
                                variant={permissions.mic ? 'primary' : 'secondary'}
                                size="sm"
                                onClick={() => setPermissions(p => ({ ...p, mic: !p.mic }))}
                            >
                                {permissions.mic ? 'Allowed' : 'Allow'}
                            </Button>
                        </div>

                        <div className={styles.permissionItem}>
                            <div className={styles.permIcon}><Bell size={24} /></div>
                            <div className={styles.permInfo}>
                                <h3>Notifications</h3>
                                <p>To remind you of tasks and events.</p>
                            </div>
                            <Button
                                variant={permissions.notifs ? 'primary' : 'secondary'}
                                size="sm"
                                onClick={() => setPermissions(p => ({ ...p, notifs: !p.notifs }))}
                            >
                                {permissions.notifs ? 'Allowed' : 'Allow'}
                            </Button>
                        </div>
                    </div>

                    <div className={styles.actions}>
                        <Button onClick={() => nextStep('apps')}>
                            Continue
                        </Button>
                    </div>
                </div>
            )}

            {/* Connect Apps Screen */}
            {step === 'apps' && (
                <div className={clsx(styles.step, styles.fadeIn)}>
                    <h2 className={styles.heading}>Connect Your Apps</h2>
                    <p className={styles.subtext}>Unlock Minime&apos;s full power by linking your accounts.</p>

                    <div className={styles.permissionList}>
                        <div className={styles.permissionItem}>
                            <div className={styles.permIcon} style={{ color: '#EA4335', background: '#FCE8E6' }}>G</div>
                            <div className={styles.permInfo}>
                                <h3>Google</h3>
                                <p>Calendar, Gmail, Drive</p>
                            </div>
                            <Button variant="secondary" size="sm">Connect</Button>
                        </div>

                        <div className={styles.permissionItem}>
                            <div className={styles.permIcon} style={{ color: '#0078D4', background: '#E6F3FC' }}>O</div>
                            <div className={styles.permInfo}>
                                <h3>Outlook</h3>
                                <p>Calendar, Email</p>
                            </div>
                            <Button variant="secondary" size="sm">Connect</Button>
                        </div>

                        <div className={styles.permissionItem}>
                            <div className={styles.permIcon} style={{ color: '#000', background: '#F0F0F0' }}></div>
                            <div className={styles.permInfo}>
                                <h3>Apple</h3>
                                <p>Calendar, iCloud</p>
                            </div>
                            <Button variant="secondary" size="sm">Connect</Button>
                        </div>
                    </div>

                    <div className={styles.actions}>
                        <Button onClick={() => nextStep('wallet')}>
                            Continue
                        </Button>
                    </div>
                </div>
            )}

            {/* Wallet Screen */}
            {step === 'wallet' && (
                <div className={clsx(styles.step, styles.fadeIn)}>
                    <h2 className={styles.heading}>Connect Memory</h2>
                    <p className={styles.subtext}>Store your memories securely on Sui.</p>

                    <div className={clsx(styles.walletCard, walletConnected && styles.connected)}>
                        <div className={styles.walletIcon}><Wallet size={32} /></div>
                        {walletConnected ? (
                            <>
                                <h3>Identity Created</h3>
                                <p className={styles.address}>0x71...39a2</p>
                                <div className={styles.suiObjectBadge}>
                                    <Shield size={12} className={styles.badgeIcon} />
                                    <span className={styles.badgeValue}>Identity Secured on Sui</span>
                                </div>
                            </>
                        ) : (
                            <>
                                <h3>Sui Wallet</h3>
                                <Button variant="secondary" onClick={() => setWalletConnected(true)}>
                                    Connect Wallet
                                </Button>
                            </>
                        )}
                    </div>

                    <div className={styles.actions}>
                        <Button onClick={handleComplete}>
                            {walletConnected ? 'Finish Setup' : 'Skip for Now'}
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
