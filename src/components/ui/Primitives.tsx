import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { X, Cpu } from 'lucide-react';
import type { UrgencyTone } from '../../types';

export function AnimatedNumber({ value, className = '' }: { value: number; className?: string }) {
  const [display, setDisplay] = useState(value);
  const prevRef = useRef(value);

  useEffect(() => {
    const start = prevRef.current;
    const end = value;
    if (start === end) return;

    const duration = 380;
    const startTime = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(start + (end - start) * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        prevRef.current = end;
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [value]);

  return <span className={`font-mono-num tabular-nums ${className}`}>{display}</span>;
}

const AVATAR_TINTS: Record<string, string> = {
  teal: 'bg-[#E6F3F1] text-[#0B6E66] dark:bg-[#0D2E2B] dark:text-[#5EEAD4]',
  amber: 'bg-[#FEF3E6] text-[#B54708] dark:bg-[#2F1E0E] dark:text-[#FBBF24]',
  blue: 'bg-[#EAF2FE] text-[#1D4ED8] dark:bg-[#13223D] dark:text-[#93C5FD]',
  indigo: 'bg-[#EEF0FE] text-[#3730A3] dark:bg-[#1E1F42] dark:text-[#A5B4FC]',
  emerald: 'bg-[#E8F6EE] text-[#067647] dark:bg-[#0E2B1E] dark:text-[#6EE7B7]',
  orange: 'bg-[#FFF0E6] text-[#C2410C] dark:bg-[#331B0E] dark:text-[#FDBA74]',
  slate: 'bg-[#ECEEF2] text-[#374151] dark:bg-[#1F242D] dark:text-[#CBD5E1]',
};

export function AvatarBadge({
  initials,
  tint = 'teal',
  size = 'md',
}: {
  initials: string;
  tint?: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const sizes = {
    sm: 'w-7 h-7 text-[11px]',
    md: 'w-9 h-9 text-xs',
    lg: 'w-12 h-12 text-sm',
  };
  return (
    <div
      aria-hidden="true"
      className={`rounded-full font-display font-semibold flex items-center justify-center shrink-0 select-none ${sizes[size]} ${
        AVATAR_TINTS[tint] ?? AVATAR_TINTS.teal
      }`}
    >
      {initials}
    </div>
  );
}

const TONE_DOT: Record<UrgencyTone, string> = {
  danger: 'bg-[#B42318] dark:bg-[#F87171]',
  warning: 'bg-[#B54708] dark:bg-[#F59E0B]',
  success: 'bg-[#067647] dark:bg-[#34D399]',
  neutral: 'bg-[#6B7280] dark:bg-[#94A3B8]',
};

const TONE_TEXT: Record<UrgencyTone, string> = {
  danger: 'text-[#B42318] dark:text-[#FCA5A5]',
  warning: 'text-[#B54708] dark:text-[#FCD34D]',
  success: 'text-[#067647] dark:text-[#6EE7B7]',
  neutral: 'text-[#4B5361] dark:text-[#94A3B8]',
};

export function StatusIndicator({
  label,
  tone = 'neutral',
  className = '',
}: {
  label: string;
  tone?: UrgencyTone;
  className?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${TONE_TEXT[tone]} ${className}`}>
      <span aria-hidden="true" className={`w-1.5 h-1.5 rounded-full shrink-0 ${TONE_DOT[tone]}`} />
      <span>{label}</span>
    </span>
  );
}

export function CompactStageStepper({
  current,
  total = 7,
}: {
  current: number;
  total?: number;
}) {
  return (
    <div className="flex items-center gap-1" aria-label={`Fase ${current} di ${total}`}>
      {Array.from({ length: total }, (_, idx) => {
        const step = idx + 1;
        const isDone = step < current;
        const isCurrent = step === current;
        return (
          <span
            key={step}
            className={`w-2 h-2 rounded-[2px] transition-colors ${
              isCurrent
                ? 'bg-[#0B6E66] dark:bg-[#14B8A6] ring-2 ring-[#0B6E66]/20 dark:ring-[#14B8A6]/30'
                : isDone
                  ? 'bg-[#0B6E66]/40 dark:bg-[#14B8A6]/45'
                  : 'bg-[#E5E7EB] dark:bg-[#252C37]'
            }`}
          />
        );
      })}
    </div>
  );
}

export function AgentIconBox({ active = false }: { active?: boolean }) {
  return (
    <span
      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
        active
          ? 'bg-[#4F46E5] text-white shadow-sm shadow-[#4F46E5]/30'
          : 'bg-[#EEF0FE] text-[#4F46E5] dark:bg-[#1C1E3B] dark:text-[#818CF8]'
      }`}
    >
      <Cpu className="w-3.5 h-3.5" />
    </span>
  );
}

export function ModalDialog({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'max-w-lg',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className="fixed inset-0 z-[80] flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0E1116]/50 dark:bg-black/75 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className={`relative z-10 w-full ${maxWidth} bg-white dark:bg-[#131820] border border-[#E5E7EB] dark:border-[#242C38] rounded-xl shadow-2xl overflow-hidden`}
          >
            <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-[#ECEDF0] dark:border-[#1E2530]">
              <div>
                <h2 className="text-base font-display font-semibold text-[#0E1116] dark:text-[#F3F5F8]">
                  {title}
                </h2>
                {subtitle && (
                  <p className="text-xs text-[#6B7280] dark:text-[#94A3B8] mt-0.5">{subtitle}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Chiudi finestra"
                className="p-1.5 rounded-lg text-[#6B7280] hover:text-[#0E1116] hover:bg-[#F3F4F6] dark:text-[#94A3B8] dark:hover:text-white dark:hover:bg-[#1E2530] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 max-h-[80vh] overflow-y-auto">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
