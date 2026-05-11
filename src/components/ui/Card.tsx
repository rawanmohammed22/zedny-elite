import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({
    children,
    className = '',
    ...props
}) => {
    return (
        <div
            className={`bg-secondary-800/50 backdrop-blur-sm border border-secondary-700/50 rounded-xl p-6 shadow-lg transition-all duration-200 ${className}`}
            {...props}
        >
            {children}
        </div>
    );
};
