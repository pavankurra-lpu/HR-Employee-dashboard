import * as React from 'react';
import * as DialogRadix from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { cn } from '../../lib/utils';

export const HubDialog = DialogRadix.Root;
export const HubDialogTrigger = DialogRadix.Trigger;
export const HubDialogClose = DialogRadix.Close;

export const HubDialogContent = React.forwardRef<
  React.ElementRef<typeof DialogRadix.Content>,
  React.ComponentPropsWithoutRef<typeof DialogRadix.Content> & { title: string; description?: string }
>(({ className, children, title, description, ...rest }, ref) => (
  <DialogRadix.Portal>
    <DialogRadix.Overlay className="fixed inset-0 z-50 bg-navy/55" />
    <DialogRadix.Content
      ref={ref}
      className={cn(
        'fixed left-1/2 top-1/2 z-50 w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-panel bg-surface p-6 shadow-overlay focus:outline-none',
        className
      )}
      {...rest}
    >
      <div className="flex items-start justify-between gap-4 mb-5">
        <div className="space-y-1">
          <DialogRadix.Title className="text-lg font-bold text-ink">{title}</DialogRadix.Title>
          {description && (
            <DialogRadix.Description className="text-sm text-ink-secondary">{description}</DialogRadix.Description>
          )}
        </div>
        <DialogRadix.Close
          aria-label="Close dialog"
          className="rounded-control p-1.5 text-ink-muted hover:bg-surface-muted hover:text-ink transition-colors"
        >
          <X className="h-4 w-4" />
        </DialogRadix.Close>
      </div>
      {children}
    </DialogRadix.Content>
  </DialogRadix.Portal>
));
HubDialogContent.displayName = 'HubDialogContent';
