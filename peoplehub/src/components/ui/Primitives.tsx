import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';
import { cn, getInitials } from '../../utils/helpers';

// Flat wrapper kept for API compatibility — no spotlight, no glow, no gradients
export const SpotlightPanel: React.FC<{
  children: React.ReactNode;
  className?: string;
  dark?: boolean;
}> = ({ children, className }) => <div className={className}>{children}</div>;

// Clean solid surface — NO heavy shadows, NO borders everywhere
export const Card: React.FC<{
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
}> = ({ children, className, hover, onClick }) => (
  <div
    onClick={onClick}
    className={cn(
      'bg-surface rounded-panel',
      hover && 'transition-colors duration-150 hover:bg-surface-muted cursor-pointer',
      className
    )}
  >
    {children}
  </div>
);

export const SectionHeader: React.FC<{
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  badge?: React.ReactNode;
}> = ({ title, subtitle, action, badge }) => (
  <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-6">
    <div className="min-w-0">
      <div className="flex items-baseline gap-3 flex-wrap">
        <h1 className="text-2xl sm:text-[26px] font-bold text-ink leading-snug">{title}</h1>
        {badge}
      </div>
      {subtitle && <p className="mt-1 text-sm text-ink-secondary">{subtitle}</p>}
    </div>
    {action && <div className="flex items-center gap-2 flex-wrap shrink-0">{action}</div>}
  </div>
);

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'gradient' | 'accent' | 'orchid';
  size?: 'sm' | 'md' | 'lg' | 'icon';
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}) => {
  const variants = {
    primary: 'bg-accent text-white hover:bg-accent-hover font-medium',
    gradient: 'bg-accent text-white hover:bg-accent-hover font-medium',
    accent: 'bg-accent text-white hover:bg-accent-hover font-medium',
    orchid: 'bg-accent text-white hover:bg-accent-hover font-medium',
    secondary: 'bg-surface-muted text-ink hover:bg-line font-medium',
    ghost: 'text-ink-secondary hover:bg-surface-muted hover:text-ink font-medium',
    danger: 'bg-urgent text-white hover:bg-urgent-hover font-medium',
  };
  const sizes = {
    sm: 'px-3 py-1.5 text-xs rounded-control gap-1.5',
    md: 'px-4 py-2 text-sm rounded-control gap-2',
    lg: 'px-5 py-2.5 text-sm rounded-control gap-2',
    icon: 'p-2 rounded-control',
  };
  return (
    <button
      {...props}
      className={cn(
        'inline-flex items-center justify-center whitespace-nowrap transition-colors duration-150 disabled:opacity-50 disabled:pointer-events-none select-none',
        variants[variant],
        sizes[size],
        className
      )}
    >
      {children}
    </button>
  );
};

// Plain text status label — NO pills, NO background capsules, NO borders
export const Badge: React.FC<{
  children: React.ReactNode;
  tone?: 'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'cyan' | 'orchid' | 'apricot';
  dot?: boolean;
  className?: string;
}> = ({ children, tone = 'neutral', className }) => {
  const tones = {
    neutral: 'text-ink-muted',
    brand: 'text-accent-text',
    orchid: 'text-accent-text',
    apricot: 'text-warning-text',
    warning: 'text-warning-text',
    success: 'text-success-text',
    cyan: 'text-success-text',
    danger: 'text-danger-text',
  };
  return (
    <span className={cn('inline-flex items-center gap-1 text-xs font-medium whitespace-nowrap', tones[tone], className)}>
      {children}
    </span>
  );
};

export const Avatar: React.FC<{
  firstName: string;
  lastName: string;
  color?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  status?: 'online' | 'away' | 'offline';
  className?: string;
}> = ({ firstName, lastName, size = 'md', status, className }) => {
  const sizes = {
    xs: 'h-6 w-6 text-[10px]',
    sm: 'h-8 w-8 text-[11px]',
    md: 'h-9 w-9 text-xs',
    lg: 'h-12 w-12 text-sm',
    xl: 'h-16 w-16 text-lg',
  };
  const dotSizes = {
    xs: 'h-2 w-2 ring-[1.5px]',
    sm: 'h-2.5 w-2.5 ring-2',
    md: 'h-2.5 w-2.5 ring-2',
    lg: 'h-3 w-3 ring-2',
    xl: 'h-3.5 w-3.5 ring-2',
  };
  const statusColor = {
    online: 'bg-[#16A34A]',
    away: 'bg-[#D97706]',
    offline: 'bg-[#9CA3AF]',
  };
  return (
    <span className={cn('relative inline-flex shrink-0 align-middle', sizes[size], className)}>
      <span className="flex h-full w-full items-center justify-center rounded-full bg-surface-muted text-ink font-semibold select-none">
        {getInitials(firstName, lastName)}
      </span>
      {status && (
        <span
          aria-label={status}
          className={cn('absolute bottom-0 right-0 rounded-full ring-surface', dotSizes[size], statusColor[status])}
        />
      )}
    </span>
  );
};

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightSlot?: React.ReactNode;
  dark?: boolean;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  leftIcon,
  rightSlot,
  className,
  ...props
}) => (
  <label className="block space-y-1.5">
    {label && <span className="block text-xs font-medium text-ink-secondary">{label}</span>}
    <div
      className={cn(
        'flex items-center gap-2 rounded-control border bg-surface px-3 transition-colors duration-150',
        error ? 'border-urgent' : 'border-line hover:border-line-strong focus-within:border-accent',
        props.disabled && 'opacity-60 bg-surface-muted'
      )}
    >
      {leftIcon && <span className="flex shrink-0 items-center text-ink-muted">{leftIcon}</span>}
      <input
        {...props}
        className={cn('w-full min-w-0 bg-transparent py-2 text-sm text-ink placeholder:text-ink-muted focus:outline-none', className)}
      />
      {rightSlot && <span className="flex shrink-0 items-center">{rightSlot}</span>}
    </div>
    {error && <span className="block text-xs text-danger-text">{error}</span>}
  </label>
);

export const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string }> = ({
  label,
  className,
  children,
  ...props
}) => (
  <label className="block space-y-1.5">
    {label && <span className="block text-xs font-medium text-ink-secondary">{label}</span>}
    <select
      {...props}
      className={cn(
        'w-full rounded-control border border-line bg-surface px-3 py-2 text-sm text-ink transition-colors hover:border-line-strong focus:border-accent focus:outline-none',
        className
      )}
    >
      {children}
    </select>
  </label>
);

export const Textarea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; error?: string }> = ({
  label,
  error,
  className,
  ...props
}) => (
  <label className="block space-y-1.5">
    {label && <span className="block text-xs font-medium text-ink-secondary">{label}</span>}
    <textarea
      {...props}
      className={cn(
        'w-full rounded-control border bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-muted transition-colors focus:outline-none resize-none',
        error ? 'border-urgent' : 'border-line hover:border-line-strong focus:border-accent',
        className
      )}
    />
    {error && <span className="block text-xs text-danger-text">{error}</span>}
  </label>
);

export const Toggle: React.FC<{ checked: boolean; onChange: (v: boolean) => void; label?: string }> = ({
  checked,
  onChange,
  label,
}) => (
  <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="inline-flex items-center gap-2.5 text-sm text-ink">
    <span className={cn('relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-150', checked ? 'bg-accent' : 'bg-line-strong')}>
      <span className={cn('inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform duration-150', checked ? 'translate-x-[18px]' : 'translate-x-1')} />
    </span>
    {label && <span>{label}</span>}
  </button>
);

export const ProgressBar: React.FC<{ value: number; color?: string; className?: string; height?: string }> = ({
  value,
  className,
  height = 'h-1.5',
}) => (
  <div className={cn('w-full overflow-hidden rounded-full bg-surface-muted', height, className)}>
    <div
      style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      className="h-full rounded-full bg-accent transition-all duration-200"
    />
  </div>
);

export const Tabs: React.FC<{
  tabs: { id: string; label: string; count?: number; icon?: React.ReactNode }[];
  active: string;
  onChange: (id: string) => void;
  className?: string;
}> = ({ tabs, active, onChange, className }) => (
  <div className={cn('inline-flex items-center gap-1 overflow-x-auto max-w-full', className)}>
    {tabs.map((tab) => {
      const isActive = tab.id === active;
      return (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-control px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors duration-150',
            isActive ? 'bg-accent-soft text-accent-text' : 'text-ink-secondary hover:bg-surface-muted hover:text-ink'
          )}
        >
          {tab.icon}
          <span>{tab.label}</span>
          {typeof tab.count === 'number' && (
            <span className="text-xs text-ink-muted tabular-nums">({tab.count})</span>
          )}
        </button>
      );
    })}
  </div>
);

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  children: React.ReactNode;
}> = ({ open, onClose, title, subtitle, size = 'md', children }) => {
  const widths = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' };
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} onClick={onClose} className="absolute inset-0 bg-black/45" />
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.16 }}
            className={cn('relative z-10 w-full rounded-panel bg-surface border border-line max-h-[90vh] flex flex-col overflow-hidden', widths[size])}
          >
            <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-line">
              <div>
                <h3 className="text-lg font-semibold text-ink">{title}</h3>
                {subtitle && <p className="mt-0.5 text-xs text-ink-secondary">{subtitle}</p>}
              </div>
              <button onClick={onClose} aria-label="Close modal" className="rounded-control p-1.5 text-ink-muted hover:bg-surface-muted hover:text-ink transition-colors">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="overflow-y-auto px-6 py-5">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export const Drawer: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  width?: string;
  children: React.ReactNode;
}> = ({ open, onClose, title, subtitle, width = 'max-w-xl', children }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} onClick={onClose} className="absolute inset-0 bg-black/40" />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className={cn('relative z-10 flex h-full w-full flex-col bg-surface border-l border-line', width)}
          >
            <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-line">
              <div>
                <h3 className="text-lg font-semibold text-ink">{title}</h3>
                {subtitle && <p className="mt-0.5 text-xs text-ink-secondary">{subtitle}</p>}
              </div>
              <button onClick={onClose} aria-label="Close drawer" className="rounded-control p-1.5 text-ink-muted hover:bg-surface-muted hover:text-ink transition-colors">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export const ConfirmDialog: React.FC<{
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  danger?: boolean;
}> = ({ open, onClose, onConfirm, title, description, confirmLabel = 'Confirm', danger = true }) => (
  <Modal open={open} onClose={onClose} title={title} size="sm">
    <div className="flex gap-3">
      <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-surface-muted', danger ? 'text-danger-text' : 'text-accent-text')}>
        {danger ? <AlertTriangle className="h-5 w-5" /> : <CheckCircle2 className="h-5 w-5" />}
      </div>
      <p className="text-sm text-ink-secondary leading-relaxed">{description}</p>
    </div>
    <div className="mt-6 flex justify-end gap-2">
      <Button variant="secondary" onClick={onClose}>Cancel</Button>
      <Button variant={danger ? 'danger' : 'primary'} onClick={() => { onConfirm(); onClose(); }}>
        {confirmLabel}
      </Button>
    </div>
  </Modal>
);

export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center rounded-panel bg-surface px-6 py-12 text-center">
    <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-control bg-surface-muted text-ink-secondary">
      {icon}
    </div>
    <h4 className="text-sm font-semibold text-ink">{title}</h4>
    <p className="mt-1 max-w-sm text-xs text-ink-secondary">{description}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export const SkeletonBlock: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cn('rounded-control bg-surface-muted animate-pulse', className)} />
);

export const CountUp: React.FC<{
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  duration?: number;
  onceKey?: string;
}> = ({ value, prefix = '', suffix = '', decimals = 0 }) => {
  const formatted = decimals > 0 ? value.toFixed(decimals) : Math.round(value).toLocaleString('en-US');
  return <span className="tabular-nums">{prefix}{formatted}{suffix}</span>;
};

export const CelebrationBurst: React.FC<{ trigger: number; message: string | null; onDone: () => void }> = ({
  trigger,
  message,
  onDone,
}) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!trigger) return;
    setVisible(true);
    const t = window.setTimeout(() => { setVisible(false); onDone(); }, 2200);
    return () => window.clearTimeout(t);
  }, [trigger, onDone]);

  if (!visible) return null;
  const colors = ['#2563EB', '#15803D', '#D97706', '#6B7280'];

  return (
    <>
      <div className="pointer-events-none fixed inset-0 z-[9998] overflow-hidden">
        {Array.from({ length: 18 }).map((_, i) => (
          <span
            key={`${trigger}-${i}`}
            className="confetti-piece rounded-[2px]"
            style={{
              left: `${(i * 5 + 6) % 92}%`,
              width: '7px',
              height: '9px',
              backgroundColor: colors[i % colors.length],
              animationDelay: `${(i % 5) * 0.05}s`,
            }}
          />
        ))}
      </div>
      {message && (
        <div className="fixed bottom-20 lg:bottom-5 left-1/2 z-[9999] -translate-x-1/2 rounded-control bg-ink text-surface px-4 py-2.5 text-sm font-medium whitespace-nowrap">
          {message}
        </div>
      )}
    </>
  );
};

// Suppress unused ref warning
export { useRef };
