import * as React from 'react';
import * as LabelRadix from '@radix-ui/react-label';
import { cn } from '../../lib/utils';

export const HubLabel = React.forwardRef<
  React.ElementRef<typeof LabelRadix.Root>,
  React.ComponentPropsWithoutRef<typeof LabelRadix.Root>
>(({ className, ...rest }, ref) => (
  <LabelRadix.Root
    ref={ref}
    className={cn('block text-[13px] font-semibold text-ink', className)}
    {...rest}
  />
));
HubLabel.displayName = 'HubLabel';
