'use client';

import { cn } from '@/lib/utils';
import { forwardRef } from 'react';

interface GlassInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const GlassInput = forwardRef<HTMLInputElement, GlassInputProps>(
  ({ className, label, error, id, ...props }, ref) => {
    return (
      <div className="space-y-1.5">
        {label && (
          <label
            htmlFor={id}
            className="text-sm font-medium text-purple-900"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={id}
          className={cn(
            'flex h-10 w-full rounded-xl px-4 text-sm transition-all duration-200',
            'bg-white/60 backdrop-blur-sm border border-purple-200/40',
            'placeholder:text-purple-300',
            'focus:outline-none focus:ring-2 focus:ring-purple-500/40 focus:border-purple-400',
            'disabled:cursor-not-allowed disabled:opacity-50',
            error && 'border-red-400 focus:ring-red-400/40',
            className
          )}
          {...props}
        />
        {error && <p className="text-xs text-red-500">{error}</p>}
      </div>
    );
  }
);

GlassInput.displayName = 'GlassInput';
