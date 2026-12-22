import * as React from 'react';
import * as CheckboxRadix from '@radix-ui/react-checkbox';
import { Check } from 'lucide-react';
import { cn } from '../../lib/utils';

export const HubCheckbox = React.forwardRef<
  React.ElementRef<typeof CheckboxRadix.Root>,
  React.ComponentPropsWithoutRef<typeof CheckboxRadix.Root>
>(({ className, ...rest }, ref) => (
  <CheckboxRadix.Root
    ref={ref}
    className={cn(
      'flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] border border-line-strong bg-surface transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt focus-visible:ring-offset-2 data-[state=checked]:border-cobalt data-[state=checked]:bg-cobalt data-[state=checked]:text-white',
      className
    )}
    {...rest}
  >
    <CheckboxRadix.Indicator className="flex items-center justify-center">
      <Check className="h-3 w-3 stroke-[3]" />
    </CheckboxRadix.Indicator>
  </CheckboxRadix.Root>
));
HubCheckbox.displayName = 'HubCheckbox';
