import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const hubButtonStyles = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-control text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-55',
  {
    variants: {
      tone: {
        cobalt: 'bg-cobalt text-white hover:bg-cobalt-hover',
        navy: 'bg-navy text-white hover:bg-navy-soft',
        muted: 'bg-surface-muted text-ink hover:bg-line',
        outline: 'border border-line bg-surface text-ink hover:bg-surface-muted',
        plain: 'text-ink-secondary hover:bg-surface-muted hover:text-ink',
        danger: 'bg-urgent text-white hover:bg-urgent-hover',
      },
      height: {
        standard: 'h-12 px-5',
        compact: 'h-9 px-3.5 text-xs',
        square: 'h-10 w-10 p-0',
      },
    },
    defaultVariants: {
      tone: 'cobalt',
      height: 'standard',
    },
  }
);

export interface HubButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof hubButtonStyles> {
  asChild?: boolean;
}

export const HubButton = React.forwardRef<HTMLButtonElement, HubButtonProps>(
  ({ className, tone, height, asChild = false, ...rest }, ref) => {
    const Element = asChild ? Slot : 'button';
    return <Element ref={ref} className={cn(hubButtonStyles({ tone, height }), className)} {...rest} />;
  }
);
HubButton.displayName = 'HubButton';
