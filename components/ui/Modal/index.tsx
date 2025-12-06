import React, { useEffect } from 'react';
import clsx from 'clsx';
import { X } from 'lucide-react';
import styles from './styles.module.css';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    children: React.ReactNode;
    type?: 'center' | 'bottom-sheet';
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, type = 'center' }) => {
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <div className={styles.overlay} onClick={onClose}>
            <div
                className={clsx(styles.modal, type === 'bottom-sheet' ? styles.bottomSheet : styles.center)}
                onClick={(e) => e.stopPropagation()}
            >
                <div className={styles.header}>
                    {title && <h3 className={styles.title}>{title}</h3>}
                    <button className={styles.closeButton} onClick={onClose}>
                        <X size={20} />
                    </button>
                </div>
                <div className={styles.content}>
                    {children}
                </div>
            </div>
        </div>
    );
};
