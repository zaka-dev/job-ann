import React from 'react';
import {
  LayoutGrid,
  FolderKanban,
  Users,
  Building2,
  GitCompareArrows,
  MessageSquare,
  FileCheck2,
  CalendarDays,
  BarChart3,
  Search,
  Smartphone,
  UserPlus,
  Sun,
  Moon,
  RotateCcw,
} from 'lucide-react';
import type { RouteView, ThemeMode } from '../../types';
import { AvatarBadge } from '../ui/Primitives';

interface SidebarProps {
  activeRoute: RouteView;
  onNavigate: (route: RouteView) => void;
  onOpenCommand: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onResetDemo: () => void;
  activeCasesCount: number;
  pendingProposalsCount: number;
  pendingShortlistCount: number;
  unreadMessagesCount: number;
  externalCandidatesCount: number;
  isAgentScanning: boolean;
}

export function Sidebar({
  activeRoute,
  onNavigate,
  onOpenCommand,
  theme,
  onToggleTheme,
  onResetDemo,
  activeCasesCount,
  pendingProposalsCount,
  pendingShortlistCount,
  unreadMessagesCount,
  externalCandidatesCount,
  isAgentScanning,
}: SidebarProps) {
  const workItems: {
    id: RouteView;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
    highlight?: boolean;
  }[] = [
    { id: 'dashboard', label: 'Cruscotto', icon: LayoutGrid },
    { id: 'cases', label: 'Pratiche', icon: FolderKanban, count: activeCasesCount },
    { id: 'candidates', label: 'Candidati', icon: Users },
    { id: 'companies', label: 'Aziende e fabbisogni', icon: Building2 },
    {
      id: 'matching',
      label: 'Abbinamenti',
      icon: GitCompareArrows,
      count: pendingShortlistCount > 0 ? pendingShortlistCount : undefined,
      highlight: pendingShortlistCount > 0,
    },
    {
      id: 'messages',
      label: 'Messaggi WhatsApp',
      icon: MessageSquare,
      count: unreadMessagesCount > 0 ? unreadMessagesCount : undefined,
    },
  ];

  const manageItems: {
    id: RouteView;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'documents', label: 'Documenti', icon: FileCheck2 },
    { id: 'calendar', label: 'Calendario normativo', icon: CalendarDays },
    { id: 'reports', label: 'Report', icon: BarChart3 },
  ];

  const isNavActive = (id: RouteView) => {
    if (id === 'cases' && activeRoute === 'case-detail') return true;
    if (id === 'candidates' && activeRoute === 'candidate-archive') return true;
    return activeRoute === id;
  };

  const agentStatuses = [
    {
      name: 'Documenti',
      status: isAgentScanning ? 'in analisi…' : 'al lavoro',
      tone: isAgentScanning ? 'indigo' : 'teal',
    },
    { name: 'Scadenze', status: 'attivo', tone: 'teal' },
    {
      name: 'Messaggi',
      status: pendingProposalsCount > 0 ? 'attende te' : 'in ascolto',
      tone: pendingProposalsCount > 0 ? 'amber' : 'neutral',
    },
    {
      name: 'Abbinamento',
      status: pendingShortlistCount > 0 ? 'attende te' : 'aggiornato',
      tone: pendingShortlistCount > 0 ? 'amber' : 'neutral',
    },
  ];

  return (
    <aside className="w-[244px] shrink-0 bg-[#FBFBFD] dark:bg-[#0D1116] border-r border-[#E7E8EC] dark:border-[#1B222C] flex flex-col h-screen sticky top-0 select-none">
      {/* Brand Header */}
      <div className="px-4 pt-4 pb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="flex items-center gap-2.5 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B6E66] rounded-xl"
        >
          <span className="w-11 h-11 rounded-xl bg-white border border-[#E2E5EB] dark:border-white/15 p-1 flex items-center justify-center shrink-0 shadow-2xs overflow-hidden">
            <img
              src="/assets/aistudio/Progetto_senza_titolo__2___1__abe23a49.png"
              alt="Economia Politica · Jobåån"
              className="w-full h-full object-contain"
            />
          </span>
          <div>
            <div className="text-sm font-display font-semibold text-[#0E1116] dark:text-[#F3F5F8] leading-tight">
              Riva
            </div>
            <div className="text-[11px] text-[#6B7280] dark:text-[#8A94A6] leading-tight">
              Marocco → Italia
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'light' ? 'Attiva tema scuro' : 'Attiva tema chiaro'}
          title={theme === 'light' ? 'Tema scuro' : 'Tema chiaro'}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-[#6B7280] hover:text-[#0E1116] hover:bg-[#ECEEF2] dark:text-[#94A3B8] dark:hover:text-white dark:hover:bg-[#19202A] transition-colors"
        >
          {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
        </button>
      </div>

      {/* Global Search / Command Bar Trigger */}
      <div className="px-3 pb-3">
        <button
          type="button"
          onClick={onOpenCommand}
          className="w-full h-9 px-2.5 rounded-lg bg-white dark:bg-[#131820] border border-[#E2E4E9] dark:border-[#222B38] text-xs text-[#6B7280] dark:text-[#8A94A6] hover:border-[#C7CCD4] dark:hover:border-[#344154] flex items-center justify-between transition-colors"
        >
          <span className="flex items-center gap-2">
            <Search className="w-3.5 h-3.5" />
            <span>Cerca o comanda</span>
          </span>
          <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#F3F4F6] dark:bg-[#1E2530] text-[#4B5361] dark:text-[#94A3B8]">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Main Nav */}
      <nav aria-label="Navigazione principale" className="flex-1 overflow-y-auto px-3 space-y-5 pb-4">
        <div>
          <div className="px-2.5 mb-1.5 text-[11px] font-medium text-[#6B7280] dark:text-[#7D8798]">
            Lavoro
          </div>
          <div className="space-y-0.5">
            {workItems.map((item) => {
              const Icon = item.icon;
              const active = isNavActive(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`w-full h-8.5 px-2.5 rounded-lg text-[13px] font-medium flex items-center justify-between transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#E6F3F1] text-[#0B6E66] dark:bg-[#0F2E2B] dark:text-[#5EEAD4]'
                      : 'text-[#3F4754] hover:bg-[#F1F2F5] hover:text-[#0E1116] dark:text-[#B4BECC] dark:hover:bg-[#161C25] dark:hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.count !== undefined && (
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        item.highlight
                          ? 'text-[#B54708] dark:text-[#FBBF24] font-semibold'
                          : active
                            ? 'text-[#0B6E66] dark:text-[#5EEAD4]'
                            : 'text-[#6B7280] dark:text-[#7D8798]'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="px-2.5 mb-1.5 text-[11px] font-medium text-[#6B7280] dark:text-[#7D8798]">
            Gestione
          </div>
          <div className="space-y-0.5">
            {manageItems.map((item) => {
              const Icon = item.icon;
              const active = isNavActive(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`w-full h-8.5 px-2.5 rounded-lg text-[13px] font-medium flex items-center gap-2.5 transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#E6F3F1] text-[#0B6E66] dark:bg-[#0F2E2B] dark:text-[#5EEAD4]'
                      : 'text-[#3F4754] hover:bg-[#F1F2F5] hover:text-[#0E1116] dark:text-[#B4BECC] dark:hover:bg-[#161C25] dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Direct Candidate Experience Entries */}
        <div>
          <div className="px-2.5 mb-1.5 text-[11px] font-medium text-[#6B7280] dark:text-[#7D8798]">
            Esperienza candidato
          </div>
          <div className="space-y-0.5">
            <button
              type="button"
              onClick={() => onNavigate('external-apply')}
              className={`w-full h-8.5 px-2.5 rounded-lg text-[13px] font-medium flex items-center justify-between transition-colors whitespace-nowrap ${
                activeRoute === 'external-apply'
                  ? 'bg-[#E6F3F1] text-[#0B6E66] dark:bg-[#0F2E2B] dark:text-[#5EEAD4]'
                  : 'text-[#3F4754] hover:bg-[#F1F2F5] hover:text-[#0E1116] dark:text-[#B4BECC] dark:hover:bg-[#161C25] dark:hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <UserPlus className="w-4 h-4 shrink-0" />
                <span className="truncate">Candidatura esterna</span>
              </span>
              {externalCandidatesCount > 0 && (
                <span className="font-mono text-[11px] tabular-nums text-[#4F46E5] dark:text-[#818CF8]">
                  {externalCandidatesCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('candidate-app')}
              className={`w-full h-8.5 px-2.5 rounded-lg text-[13px] font-medium flex items-center justify-between transition-colors whitespace-nowrap ${
                activeRoute === 'candidate-app'
                  ? 'bg-[#E6F3F1] text-[#0B6E66] dark:bg-[#0F2E2B] dark:text-[#5EEAD4]'
                  : 'text-[#3F4754] hover:bg-[#F1F2F5] hover:text-[#0E1116] dark:text-[#B4BECC] dark:hover:bg-[#161C25] dark:hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Smartphone className="w-4 h-4 shrink-0" />
                <span>App telefono</span>
              </span>
              <span className="font-mono text-[10px] text-[#6B7280] dark:text-[#8A94A6]">FR · AR</span>
            </button>
          </div>
        </div>

        {/* Agents live summary */}
        <div className="pt-2 border-t border-[#ECEDF0] dark:border-[#1B222C]">
          <div className="px-2.5 mb-2 flex items-center justify-between">
            <span className="text-[11px] font-medium text-[#6B7280] dark:text-[#7D8798]">
              Agenti
            </span>
            {pendingProposalsCount > 0 && (
              <span className="font-mono text-[10px] text-[#4F46E5] dark:text-[#818CF8]">
                {pendingProposalsCount} in coda
              </span>
            )}
          </div>
          <div className="space-y-1.5 px-2.5">
            {agentStatuses.map((ag) => (
              <div key={ag.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-[#3F4754] dark:text-[#CBD5E1]">
                  <span
                    aria-hidden="true"
                    className={`w-1.5 h-1.5 rounded-full ${
                      ag.tone === 'indigo'
                        ? 'bg-[#4F46E5] dark:bg-[#818CF8]'
                        : ag.tone === 'teal'
                          ? 'bg-[#067647] dark:bg-[#34D399]'
                          : ag.tone === 'amber'
                            ? 'bg-[#B54708] dark:bg-[#F59E0B]'
                            : 'bg-[#9CA3AF] dark:bg-[#475569]'
                    }`}
                  />
                  <span>{ag.name}</span>
                </span>
                <span
                  className={`text-[11px] ${
                    ag.tone === 'indigo'
                      ? 'text-[#4F46E5] dark:text-[#818CF8] font-medium'
                      : 'text-[#6B7280] dark:text-[#7D8798]'
                  }`}
                >
                  {ag.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </nav>

      {/* Operator Footer + Discreet Demo Reset */}
      <div className="p-3 border-t border-[#ECEDF0] dark:border-[#1B222C] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <AvatarBadge initials="GR" tint="teal" size="sm" />
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[#0E1116] dark:text-[#F3F5F8] truncate">
              Giulia R.
            </div>
            <div className="text-[11px] text-[#6B7280] dark:text-[#8A94A6] truncate">
              Operatrice pratiche
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onResetDemo}
          aria-label="Ripristina stato iniziale demo"
          title="Ripristina stato iniziale demo"
          className="p-1.5 rounded-md text-[#9CA3AF] hover:text-[#0E1116] hover:bg-[#ECEEF2] dark:text-[#525E70] dark:hover:text-white dark:hover:bg-[#19202A] transition-colors opacity-60 hover:opacity-100"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>
    </aside>
  );
}
