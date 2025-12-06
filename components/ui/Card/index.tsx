import React from 'react';
import clsx from 'clsx';
import styles from './styles.module.css';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
    padding?: 'none' | 'sm' | 'md' | 'lg';
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
    ({ className, padding = 'md', children, ...props }, ref) => {
        return (
            <div
                ref={ref}
                className={clsx(styles.card, styles[`padding-${padding}`], className)}
                {...props}
            >
                {children}
            </div>
        );
    }
);

Card.displayName = 'Card';
