import React from 'react';
import clsx from 'clsx';
import styles from './styles.module.css';

interface WaveformProps {
    isListening: boolean;
    className?: string;
}

export const Waveform: React.FC<WaveformProps> = ({ isListening, className }) => {
    return (
        <div className={clsx(styles.container, className)}>
            <div className={clsx(styles.bar, isListening && styles.animate, styles.bar1)} />
            <div className={clsx(styles.bar, isListening && styles.animate, styles.bar2)} />
            <div className={clsx(styles.bar, isListening && styles.animate, styles.bar3)} />
            <div className={clsx(styles.bar, isListening && styles.animate, styles.bar4)} />
            <div className={clsx(styles.bar, isListening && styles.animate, styles.bar5)} />
        </div>
    );
};
