import * as React from 'react';
import { cn } from '../../lib/utils';

export interface HubInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export const HubInput = React.forwardRef<HTMLInputElement, HubInputProps>(
  ({ className, hasError, ...rest }, ref) => (
    <input
      ref={ref}
      aria-invalid={hasError || undefined}
      className={cn(
        'block h-12 w-full rounded-control border bg-surface px-4 text-[15px] text-ink placeholder:text-ink-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-60',
        hasError
          ? 'border-urgent focus-visible:ring-urgent/40'
          : 'border-line hover:border-line-strong focus-visible:border-cobalt focus-visible:ring-cobalt/30',
        className
      )}
      {...rest}
    />
  )
);
HubInput.displayName = 'HubInput';
