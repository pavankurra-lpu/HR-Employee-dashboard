import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Sparkles, X } from 'lucide-react';
import { cn, getInitials } from '../../utils/helpers';

export const Card: React.FC<{
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
}> = ({ children, className, hover, onClick }) => (
  <div
    onClick={onClick}
    className={cn(
      'panel-surface',
      hover && 'transition-colors duration-150 hover:border-line-strong hover:bg-surface-elevated cursor-pointer',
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
      <div className="flex items-center gap-2.5 flex-wrap">
        <h1 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-ink leading-tight">{title}</h1>
        {badge}
      </div>
      {subtitle && <p className="mt-1 text-sm text-ink-secondary">{subtitle}</p>}
    </div>
    {action && <div className="flex items-center gap-2 flex-wrap shrink-0">{action}</div>}
  </div>
);

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'gradient' | 'accent';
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
    primary: 'bg-evergreen text-[#F4F7F5] hover:bg-evergreen-hover border border-transparent',
    // Legacy alias `gradient` mapped to flat evergreen primary
    gradient: 'bg-evergreen text-[#F4F7F5] hover:bg-evergreen-hover border border-transparent',
    accent: 'bg-marigold text-[#15211E] hover:bg-marigold-hover border border-transparent font-semibold',
    secondary: 'bg-surface border border-line text-ink hover:bg-surface-muted hover:border-line-strong',
    ghost: 'text-ink-secondary hover:bg-surface-muted hover:text-ink border border-transparent',
    danger: 'bg-coral text-white hover:bg-coral-hover border border-transparent',
  };
  const sizes = {
    sm: 'px-3 py-1.5 text-xs font-medium rounded-control gap-1.5',
    md: 'px-3.5 py-2 text-sm font-medium rounded-control gap-2',
    lg: 'px-5 py-2.5 text-sm font-semibold rounded-control gap-2',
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

export const Badge: React.FC<{
  children: React.ReactNode;
  tone?: 'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'cyan';
  dot?: boolean;
  className?: string;
}> = ({ children, tone = 'neutral', dot, className }) => {
  const tones = {
    neutral: 'bg-surface-muted text-ink-secondary border-line',
    brand: 'bg-evergreen-soft text-evergreen dark:text-[#9FD3C5] border-transparent',
    success: 'bg-moss-soft text-moss-ink border-transparent',
    warning: 'bg-marigold-soft text-marigold-ink border-transparent',
    danger: 'bg-coral-soft text-coral-ink border-transparent',
    cyan: 'bg-evergreen-soft text-evergreen dark:text-[#9FD3C5] border-transparent',
  };
  const dots = {
    neutral: 'bg-ink-muted',
    brand: 'bg-evergreen',
    success: 'bg-moss',
    warning: 'bg-marigold',
    danger: 'bg-coral',
    cyan: 'bg-moss',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium leading-4 whitespace-nowrap',
        tones[tone],
        className
      )}
    >
      {dot && <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', dots[tone])} />}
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
}> = ({ firstName, lastName, color = '#1E4E45', size = 'md', status, className }) => {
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
    online: 'bg-[#2FA87E]',
    away: 'bg-marigold',
    offline: 'bg-[#8A9892]',
  };

  return (
    <span className={cn('relative inline-flex shrink-0 align-middle', sizes[size], className)}>
      <span
        style={{ backgroundColor: color }}
        className="flex h-full w-full items-center justify-center rounded-full font-display font-semibold text-[#F4F7F5] select-none"
      >
        {getInitials(firstName, lastName)}
      </span>
      {status && (
        <span
          aria-label={status}
          className={cn(
            'absolute bottom-0 right-0 rounded-full ring-surface',
            dotSizes[size],
            statusColor[status]
          )}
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
        'flex items-center gap-2.5 rounded-control border border-line bg-surface px-3 transition-colors duration-150 focus-within:border-evergreen focus-within:ring-2 focus-within:ring-marigold/35 hover:border-line-strong',
        error && 'border-coral focus-within:border-coral focus-within:ring-coral/25',
        props.disabled && 'opacity-60 bg-surface-muted'
      )}
    >
      {leftIcon && <span className="flex shrink-0 items-center text-ink-muted">{leftIcon}</span>}
      <input
        {...props}
        className={cn(
          'w-full min-w-0 bg-transparent py-2.5 text-sm text-ink placeholder:text-ink-muted focus:outline-none',
          className
        )}
      />
      {rightSlot && <span className="flex shrink-0 items-center">{rightSlot}</span>}
    </div>
    {error && <span className="block text-xs text-coral-ink">{error}</span>}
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
        'w-full rounded-control border border-line bg-surface px-3 py-2 text-sm text-ink transition-colors hover:border-line-strong focus:border-evergreen focus:outline-none focus:ring-2 focus:ring-marigold/35',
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
        'w-full rounded-control border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-muted transition-colors hover:border-line-strong focus:border-evergreen focus:outline-none focus:ring-2 focus:ring-marigold/35 resize-none',
        error && 'border-coral focus:border-coral focus:ring-coral/25',
        className
      )}
    />
    {error && <span className="block text-xs text-coral-ink">{error}</span>}
  </label>
);

export const Toggle: React.FC<{ checked: boolean; onChange: (v: boolean) => void; label?: string }> = ({
  checked,
  onChange,
  label,
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    className="inline-flex items-center gap-2.5 text-sm text-ink"
  >
    <span
      className={cn(
        'relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-200',
        checked ? 'bg-evergreen' : 'bg-line-strong'
      )}
    >
      <span
        className={cn(
          'inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform duration-200',
          checked ? 'translate-x-[18px]' : 'translate-x-1'
        )}
      />
    </span>
    {label && <span>{label}</span>}
  </button>
);

export const ProgressBar: React.FC<{ value: number; color?: string; className?: string; height?: string }> = ({
  value,
  color = 'bg-evergreen',
  className,
  height = 'h-1.5',
}) => (
  <div className={cn('w-full overflow-hidden rounded-full bg-surface-muted', height, className)}>
    <motion.div
      initial={{ width: 0 }}
      animate={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className={cn('h-full rounded-full', color === 'accent-gradient' ? 'bg-evergreen' : color)}
    />
  </div>
);

export const Tabs: React.FC<{
  tabs: { id: string; label: string; count?: number; icon?: React.ReactNode }[];
  active: string;
  onChange: (id: string) => void;
  className?: string;
}> = ({ tabs, active, onChange, className }) => (
  <div className={cn('inline-flex items-center gap-1 rounded-control bg-surface-muted p-1 border border-line overflow-x-auto max-w-full', className)}>
    {tabs.map((tab) => {
      const isActive = tab.id === active;
      return (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={cn(
            'relative inline-flex items-center gap-1.5 rounded-[4px] px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors duration-150',
            isActive ? 'text-ink' : 'text-ink-muted hover:text-ink'
          )}
        >
          {isActive && (
            <motion.span
              layoutId="active-tab-pill"
              transition={{ type: 'spring', stiffness: 460, damping: 36 }}
              className="absolute inset-0 rounded-[4px] bg-surface border border-line"
            />
          )}
          <span className="relative z-10 flex items-center gap-1.5">
            {tab.icon}
            {tab.label}
            {typeof tab.count === 'number' && (
              <span className={cn('rounded-full px-1.5 text-[10px] tabular-nums', isActive ? 'bg-marigold-soft text-marigold-ink' : 'bg-surface-muted text-ink-muted')}>
                {tab.count}
              </span>
            )}
          </span>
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
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#0A1412]/50"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 6 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              'relative z-10 w-full rounded-panel bg-surface border border-line shadow-overlay max-h-[90vh] flex flex-col overflow-hidden',
              widths[size]
            )}
          >
            <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
              <div>
                <h3 className="font-display text-lg font-bold text-ink">{title}</h3>
                {subtitle && <p className="mt-0.5 text-xs text-ink-secondary">{subtitle}</p>}
              </div>
              <button
                onClick={onClose}
                aria-label="Close modal"
                className="rounded-control p-1.5 text-ink-muted hover:bg-surface-muted hover:text-ink transition-colors"
              >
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
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#0A1412]/45"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 36 }}
            className={cn('relative z-10 flex h-full w-full flex-col bg-surface border-l border-line shadow-drawer', width)}
          >
            <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
              <div>
                <h3 className="font-display text-lg font-bold text-ink">{title}</h3>
                {subtitle && <p className="mt-0.5 text-xs text-ink-secondary">{subtitle}</p>}
              </div>
              <button
                onClick={onClose}
                aria-label="Close drawer"
                className="rounded-control p-1.5 text-ink-muted hover:bg-surface-muted hover:text-ink transition-colors"
              >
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
      <div
        className={cn(
          'flex h-10 w-10 shrink-0 items-center justify-center rounded-control',
          danger ? 'bg-coral-soft text-coral-ink' : 'bg-evergreen-soft text-evergreen'
        )}
      >
        {danger ? <AlertTriangle className="h-5 w-5" /> : <CheckCircle2 className="h-5 w-5" />}
      </div>
      <p className="text-sm text-ink-secondary leading-relaxed">{description}</p>
    </div>
    <div className="mt-6 flex justify-end gap-2">
      <Button variant="secondary" onClick={onClose}>Cancel</Button>
      <Button
        variant={danger ? 'danger' : 'primary'}
        onClick={() => {
          onConfirm();
          onClose();
        }}
      >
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
  <div className="flex flex-col items-center justify-center rounded-panel border border-dashed border-line-strong bg-surface-muted/40 px-6 py-10 text-center">
    <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-panel bg-surface text-evergreen border border-line">
      {icon}
    </div>
    <h4 className="font-display text-sm font-bold text-ink">{title}</h4>
    <p className="mt-1 max-w-sm text-xs text-ink-secondary">{description}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export const SkeletonBlock: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cn('rounded-control bg-surface-muted animate-pulse', className)} />
);

// Animates once on first mount for a given session key (so revisiting doesn't replay noisily)
const animatedOnceKeys = new Set<string>();

export const CountUp: React.FC<{
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  duration?: number;
  onceKey?: string;
}> = ({ value, prefix = '', suffix = '', decimals = 0, duration = 550, onceKey }) => {
  const alreadyRan = onceKey ? animatedOnceKeys.has(onceKey) : false;
  const [display, setDisplay] = useState(alreadyRan ? value : 0);
  const startedRef = useRef(alreadyRan);

  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || startedRef.current) {
      setDisplay(value);
      return;
    }
    startedRef.current = true;
    if (onceKey) animatedOnceKeys.add(onceKey);

    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(value * eased);
      if (progress < 1) frame = requestAnimationFrame(tick);
      else setDisplay(value);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, duration, onceKey]);

  const formatted = decimals > 0
    ? display.toFixed(decimals)
    : Math.round(display).toLocaleString('en-US');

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
    const t = window.setTimeout(() => {
      setVisible(false);
      onDone();
    }, 2800);
    return () => window.clearTimeout(t);
  }, [trigger, onDone]);

  if (!visible) return null;
  const colors = ['#123C35', '#F2B33D', '#2D6A5B', '#E4604E', '#C9D6CF'];

  return (
    <>
      <div className="pointer-events-none fixed inset-0 z-[9998] overflow-hidden">
        {Array.from({ length: 24 }).map((_, i) => (
          <span
            key={`${trigger}-${i}`}
            className="confetti-piece rounded-[2px]"
            style={{
              left: `${(i * 4 + 3) % 94}%`,
              width: `${6 + (i % 3) * 2}px`,
              height: `${8 + (i % 3) * 3}px`,
              backgroundColor: colors[i % colors.length],
              animationDelay: `${(i % 6) * 0.07}s`,
              ['--dur' as string]: `${1.8 + (i % 4) * 0.25}s`,
            }}
          />
        ))}
      </div>
      {message && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          className="fixed top-20 left-1/2 z-[9999] -translate-x-1/2 flex items-center gap-2 rounded-panel bg-evergreen px-4 py-2.5 text-sm font-medium text-[#F4F7F5] shadow-overlay border border-white/10 whitespace-nowrap"
        >
          <Sparkles className="h-4 w-4 text-marigold shrink-0" />
          <span>{message}</span>
        </motion.div>
      )}
    </>
  );
};
