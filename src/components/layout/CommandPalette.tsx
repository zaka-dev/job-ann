import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  LayoutGrid,
  FolderKanban,
  Users,
  GitCompareArrows,
  Smartphone,
  UserPlus,
  MessageSquare,
  Sparkles,
  Sun,
  Moon,
  RotateCcw,
  ArrowRight,
} from 'lucide-react';
import type { CaseRecord, RouteView, ThemeMode } from '../../types';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  cases: CaseRecord[];
  theme: ThemeMode;
  onNavigate: (route: RouteView, caseId?: string) => void;
  onTriggerWhatsAppSim: () => void;
  onToggleTheme: () => void;
  onResetDemo: () => void;
}

interface CommandItem {
  id: string;
  group: 'Azioni demo' | 'Schermate' | 'Pratiche';
  label: string;
  meta: string;
  icon: React.ComponentType<{ className?: string }>;
  run: () => void;
}

export function CommandPalette({
  open,
  onClose,
  cases,
  theme,
  onNavigate,
  onTriggerWhatsAppSim,
  onToggleTheme,
  onResetDemo,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const items = useMemo<CommandItem[]>(() => {
    const base: CommandItem[] = [
      {
        id: 'act_sim_wa',
        group: 'Azioni demo',
        label: 'Simula arrivo file su WhatsApp (momento wow)',
        meta: 'Archivio Youssef · analisi AI live',
        icon: Sparkles,
        run: () => {
          onNavigate('candidate-archive');
          onTriggerWhatsAppSim();
        },
      },
      {
        id: 'act_external_apply',
        group: 'Azioni demo',
        label: "Modulo candidatura a freddo (Acquisito dall'esterno)",
        meta: 'Form pubblico IT · FR · العربية con aggiunta automatica',
        icon: UserPlus,
        run: () => onNavigate('external-apply'),
      },
      {
        id: 'act_phone',
        group: 'Azioni demo',
        label: 'Apri app candidato su telefono (FR / العربية RTL)',
        meta: 'Anteprima mobile sincronizzata',
        icon: Smartphone,
        run: () => onNavigate('candidate-app'),
      },
      {
        id: 'act_theme',
        group: 'Azioni demo',
        label: theme === 'light' ? 'Passa al tema scuro' : 'Passa al tema chiaro',
        meta: 'Aspetto interfaccia',
        icon: theme === 'light' ? Moon : Sun,
        run: () => onToggleTheme(),
      },
      {
        id: 'act_reset',
        group: 'Azioni demo',
        label: 'Ripristina stato iniziale della demo',
        meta: 'Azzera modifiche locali',
        icon: RotateCcw,
        run: () => onResetDemo(),
      },
      {
        id: 'nav_dash',
        group: 'Schermate',
        label: 'Cruscotto operatore',
        meta: 'Coda proposte e pratiche',
        icon: LayoutGrid,
        run: () => onNavigate('dashboard'),
      },
      {
        id: 'nav_case',
        group: 'Schermate',
        label: 'Pratica Youssef El Amrani',
        meta: 'pr_7Hk2Qm · Nulla osta',
        icon: FolderKanban,
        run: () => onNavigate('case-detail', 'pr_7Hk2Qm'),
      },
      {
        id: 'nav_archive',
        group: 'Schermate',
        label: 'Archivio foto e video · Youssef El Amrani',
        meta: 'Video TIG con momenti cliccabili',
        icon: Users,
        run: () => onNavigate('candidate-archive'),
      },
      {
        id: 'nav_match',
        group: 'Schermate',
        label: 'Abbinamenti · Saldatore TIG',
        meta: 'Meccanica Brianza Srl · AI Act',
        icon: GitCompareArrows,
        run: () => onNavigate('matching'),
      },
      {
        id: 'nav_msg',
        group: 'Schermate',
        label: 'Messaggi WhatsApp',
        meta: 'Conversazioni e bozze agenti',
        icon: MessageSquare,
        run: () => onNavigate('messages'),
      },
    ];

    const caseItems: CommandItem[] = cases.map((c) => ({
      id: `case_${c.id}`,
      group: 'Pratiche',
      label: `${c.candidateName} · ${c.role}`,
      meta: `${c.id} · ${c.company} · ${c.currentStage}/7`,
      icon: FolderKanban,
      run: () => onNavigate('case-detail', c.id),
    }));

    return [...base, ...caseItems];
  }, [cases, onNavigate, onResetDemo, onToggleTheme, onTriggerWhatsAppSim, theme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 10);
    return items.filter(
      (it) => it.label.toLowerCase().includes(q) || it.meta.toLowerCase().includes(q)
    );
  }, [items, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % Math.max(1, filtered.length));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + Math.max(1, filtered.length)) % Math.max(1, filtered.length));
      } else if (e.key === 'Enter' && filtered[activeIndex]) {
        e.preventDefault();
        filtered[activeIndex].run();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, filtered, activeIndex, onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Barra comandi rapida"
          className="fixed inset-0 z-[85] flex items-start justify-center pt-[14vh] px-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0E1116]/50 dark:bg-black/75 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -6 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-xl bg-white dark:bg-[#131820] border border-[#E2E5EB] dark:border-[#242D3B] rounded-xl shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 h-12 border-b border-[#ECEDF0] dark:border-[#1E2530]">
              <Search className="w-4 h-4 text-[#6B7280] shrink-0" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cerca pratica, candidato, schermata o azione demo…"
                aria-label="Cerca nella barra comandi"
                className="flex-1 bg-transparent text-sm text-[#0E1116] dark:text-[#F3F5F8] placeholder:text-[#9CA3AF] focus:outline-none"
              />
              <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#F3F4F6] dark:bg-[#1E2530] text-[#6B7280]">
                ESC
              </kbd>
            </div>
            <div className="max-h-80 overflow-y-auto py-2">
              {filtered.length === 0 ? (
                <div className="py-10 text-center text-xs text-[#6B7280]">
                  Nessun risultato per «{query}». Prova con «Youssef», «WhatsApp» o «arabo».
                </div>
              ) : (
                filtered.map((item, idx) => {
                  const Icon = item.icon;
                  const selected = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => {
                        item.run();
                        onClose();
                      }}
                      className={`w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left transition-colors ${
                        selected
                          ? 'bg-[#E6F3F1]/70 dark:bg-[#0F2E2B]/70'
                          : 'hover:bg-[#F7F8FA] dark:hover:bg-[#19202B]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            item.group === 'Azioni demo'
                              ? 'text-[#4F46E5] dark:text-[#818CF8]'
                              : 'text-[#6B7280] dark:text-[#94A3B8]'
                          }`}
                        />
                        <div className="min-w-0">
                          <div className="text-[13px] font-medium text-[#0E1116] dark:text-[#F3F5F8] truncate">
                            {item.label}
                          </div>
                          <div className="text-[11px] text-[#6B7280] dark:text-[#8A94A6] truncate">
                            {item.meta}
                          </div>
                        </div>
                      </div>
                      <ArrowRight
                        className={`w-3.5 h-3.5 shrink-0 transition-opacity ${
                          selected ? 'opacity-100 text-[#0B6E66] dark:text-[#5EEAD4]' : 'opacity-0'
                        }`}
                      />
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
