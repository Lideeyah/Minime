'use client';

import React from 'react';
import { ArrowUpRight, ArrowDownLeft, Wallet, PieChart, CreditCard, Send } from 'lucide-react';
import { BottomNav } from '@/components/ui/BottomNav';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import styles from './styles.module.css';

export default function FinancePage() {
    return (
        <main className={styles.main}>
            <header className={styles.header}>
                <h1>Finance</h1>
                <div className={styles.balanceCard}>
                    <span className={styles.balanceLabel}>Safe to Spend</span>
                    <div className={styles.balanceAmount}>$420.00</div>
                    <div className={styles.balanceContext}>
                        <span>Income: $5,200</span>
                        <span className={styles.divider}>•</span>
                        <span>Bills: -$3,800</span>
                    </div>
                </div>
            </header>

            {/* Quick Actions */}
            <section className={styles.actionsGrid}>
                <button className={styles.actionBtn}>
                    <div className={styles.actionIcon} style={{ background: '#E8F5E9', color: '#4CAF50' }}>
                        <ArrowDownLeft size={24} />
                    </div>
                    <span>Add Money</span>
                </button>
                <button className={styles.actionBtn}>
                    <div className={styles.actionIcon} style={{ background: '#E3F2FD', color: '#2196F3' }}>
                        <Send size={24} />
                    </div>
                    <span>Pay Friend</span>
                </button>
                <button className={styles.actionBtn}>
                    <div className={styles.actionIcon} style={{ background: '#FFF3E0', color: '#FF9800' }}>
                        <PieChart size={24} />
                    </div>
                    <span>Budget</span>
                </button>
                <button className={styles.actionBtn}>
                    <div className={styles.actionIcon} style={{ background: '#F3E5F5', color: '#9C27B0' }}>
                        <CreditCard size={24} />
                    </div>
                    <span>Cards</span>
                </button>
            </section>

            {/* Recent Activity */}
            <section className={styles.section}>
                <div className={styles.sectionHeader}>
                    <h2>Recent Activity</h2>
                    <Button variant="ghost" size="sm">See all</Button>
                </div>
                <div className={styles.activityList}>
                    <Card className={styles.activityCard}>
                        <div className={styles.activityIcon} style={{ background: '#FFEBEE', color: '#F44336' }}>
                            <Wallet size={20} />
                        </div>
                        <div className={styles.activityInfo}>
                            <h3>Netflix Subscription</h3>
                            <p>Today, 9:00 AM</p>
                        </div>
                        <div className={styles.activityAmount}>-$15.99</div>
                    </Card>
                    <Card className={styles.activityCard}>
                        <div className={styles.activityIcon} style={{ background: '#E8F5E9', color: '#4CAF50' }}>
                            <ArrowDownLeft size={20} />
                        </div>
                        <div className={styles.activityInfo}>
                            <h3>Salary Deposit</h3>
                            <p>Yesterday</p>
                        </div>
                        <div className={styles.activityAmount} style={{ color: '#4CAF50' }}>+$2,600.00</div>
                    </Card>
                    <Card className={styles.activityCard}>
                        <div className={styles.activityIcon} style={{ background: '#E3F2FD', color: '#2196F3' }}>
                            <Send size={20} />
                        </div>
                        <div className={styles.activityInfo}>
                            <h3>Sent to Sarah</h3>
                            <p>Dec 4</p>
                        </div>
                        <div className={styles.activityAmount}>-$50.00</div>
                    </Card>
                </div>
            </section>

            {/* Savings Goals */}
            <section className={styles.section}>
                <div className={styles.sectionHeader}>
                    <h2>Savings Goals</h2>
                </div>
                <div className={styles.goalsList}>
                    <Card className={styles.goalCard}>
                        <div className={styles.goalHeader}>
                            <h3>Emergency Fund</h3>
                            <span>$5,000 / $10,000</span>
                        </div>
                        <div className={styles.progressBar}>
                            <div className={styles.progressFill} style={{ width: '50%' }} />
                        </div>
                    </Card>
                    <Card className={styles.goalCard}>
                        <div className={styles.goalHeader}>
                            <h3>New Laptop</h3>
                            <span>$1,200 / $2,000</span>
                        </div>
                        <div className={styles.progressBar}>
                            <div className={styles.progressFill} style={{ width: '60%', background: '#FF9800' }} />
                        </div>
                    </Card>
                </div>
            </section>

            <BottomNav />
        </main>
    );
}
