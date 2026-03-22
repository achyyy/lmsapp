'use client';
import { ReactNode } from 'react';

interface AlertProps {
  type?: 'info' | 'success' | 'error' | 'warning';
  children: ReactNode;
  className?: string;
}

export default function Alert({ type = 'info', children, className = '' }: AlertProps) {
  const styles: Record<string, string> = {
    info: 'bg-[var(--accent-primary-light)] text-[var(--accent-secondary)] border-[var(--accent-primary)]',
    success: 'bg-[var(--success-bg)] text-[var(--success)] border-[var(--success)]',
    error: 'bg-[var(--error-bg)] text-[var(--error)] border-[var(--error)]',
    warning: 'bg-[var(--accent-primary-light)] text-[var(--accent-secondary)] border-amber-400',
  };

  return (
    <div className={`rounded-lg border px-4 py-3 text-sm ${styles[type]} ${className}`}>
      {children}
    </div>
  );
}
