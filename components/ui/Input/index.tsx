import React from 'react';
import clsx from 'clsx';
import styles from './styles.module.css';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    leftIcon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
    ({ className, label, error, leftIcon, ...props }, ref) => {
        return (
            <div className={clsx(styles.container, className)}>
                {label && <label className={styles.label}>{label}</label>}
                <div className={styles.inputWrapper}>
                    {leftIcon && <span className={styles.iconLeft}>{leftIcon}</span>}
                    <input
                        ref={ref}
                        className={clsx(styles.input, leftIcon && styles.hasIcon, error && styles.hasError)}
                        {...props}
                    />
                </div>
                {error && <span className={styles.error}>{error}</span>}
            </div>
        );
    }
);

Input.displayName = 'Input';
