import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ChevronDown,
  ChevronRight,
  Check,
  FileText,
  Clock,
  FolderKanban,
  Cpu,
  ArrowRight,
  CheckCircle2,
  Edit3,
} from 'lucide-react';
import type { AgentProposal, CaseRecord, JobRequisition, RouteView } from '../types';
import type { CaseFilterTab, DashboardMetrics } from '../lib/domain';
import { filterCases } from '../lib/domain';
import {
  AnimatedNumber,
  AvatarBadge,
  CompactStageStepper,
  StatusIndicator,
} from '../components/ui/Primitives';

interface DashboardViewProps {
  cases: CaseRecord[];
  proposals: AgentProposal[];
  requisitions: JobRequisition[];
  metrics: DashboardMetrics;
  onOpenCase: (caseId: string) => void;
  onNavigate: (route: RouteView) => void;
  onNavigatePrecomp: () => void;
  onResolveProposal: (id: string, action: 'approved' | 'discarded', editedText?: string) => void;
  onBatchApprove: (ids: string[]) => void;
}

export function DashboardView({
  cases,
  proposals,
  requisitions,
  metrics,
  onOpenCase,
  onNavigate,
  onNavigatePrecomp,
  onResolveProposal,
  onBatchApprove,
}: DashboardViewProps) {
  const [filterTab, setFilterTab] = useState<CaseFilterTab>('all');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({ prop_1: true });
  const [selectedProposalIds, setSelectedProposalIds] = useState<string[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftText, setDraftText] = useState('');

  const pendingProposals = useMemo(
    () => proposals.filter((p) => p.status === 'pending'),
    [proposals]
  );

  useEffect(() => {
    const newestExternal = pendingProposals.find((p) => p.id.startsWith('prop_ext_'));
    if (newestExternal) {
      setExpandedIds((prev) =>
        prev[newestExternal.id] ? prev : { ...prev, [newestExternal.id]: true }
      );
    }
  }, [pendingProposals]);

  const visibleCases = useMemo(() => filterCases(cases, filterTab, ''), [cases, filterTab]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleSelectProposal = (id: string) => {
    setSelectedProposalIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBatchApprove = () => {
    const valid = selectedProposalIds.filter((id) =>
      pendingProposals.some((p) => p.id === id && !p.isLinkAction)
    );
    if (valid.length === 0) return;
    onBatchApprove(valid);
    setSelectedProposalIds([]);
  };

  const startEditing = (p: AgentProposal) => {
    setEditingId(p.id);
    setDraftText(p.proposalText);
    setExpandedIds((prev) => ({ ...prev, [p.id]: true }));
  };

  const kpiCards = [
    {
      label: 'Pratiche attive',
      value: metrics.activeCases,
      note: '12 in attesa di nulla osta',
      icon: FolderKanban,
      accent: 'text-[#0E1116] dark:text-[#F3F5F8]',
      iconBg: 'bg-[#E6F3F1] text-[#0B6E66] dark:bg-[#0F2E2B] dark:text-[#5EEAD4]',
      onClick: () => onNavigate('cases'),
    },
    {
      label: 'Scadenze entro 7 giorni',
      value: metrics.expiringWithin7Days,
      note: '2 scadono domani',
      icon: Clock,
      accent: 'text-[#B42318] dark:text-[#F87171]',
      iconBg: 'bg-[#FEF2F2] text-[#B42318] dark:bg-[#2F1515] dark:text-[#F87171]',
      onClick: () => onNavigate('calendar'),
    },
    {
      label: 'Documenti mancanti',
      value: metrics.missingDocuments,
      note: 'su 11 candidati',
      icon: FileText,
      accent: 'text-[#0E1116] dark:text-[#F3F5F8]',
      iconBg: 'bg-[#FEF3E6] text-[#B54708] dark:bg-[#2D1D0D] dark:text-[#FBBF24]',
      onClick: () => onNavigate('documents'),
    },
    {
      label: 'Proposte degli agenti',
      value: metrics.pendingProposals,
      note: 'nessuna azione parte senza di te',
      icon: Cpu,
      accent: 'text-[#4F46E5] dark:text-[#818CF8]',
      iconBg: 'bg-[#EEF0FE] text-[#4F46E5] dark:bg-[#1C1E3B] dark:text-[#818CF8]',
      onClick: () => {
        const el = document.getElementById('approval-queue-section');
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      },
    },
  ];

  return (
    <div className="space-y-6">
      {/* Greeting Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-display font-semibold tracking-tight text-[#0E1116] dark:text-[#F3F5F8]">
            Buongiorno, Giulia
          </h1>
          <p className="text-sm text-[#4B5361] dark:text-[#94A3B8] mt-0.5">
            Questa settimana scadono{' '}
            <span className="font-mono-num font-medium text-[#0E1116] dark:text-white">
              {metrics.expiringWithin7Days}
            </span>{' '}
            termini.{' '}
            {metrics.pendingProposals > 0 ? (
              <>
                Gli agenti hanno{' '}
                <span className="font-mono-num font-medium text-[#4F46E5] dark:text-[#818CF8]">
                  {metrics.pendingProposals}
                </span>{' '}
                {metrics.pendingProposals === 1 ? 'proposta che aspetta' : 'proposte che aspettano'} te.
              </>
            ) : (
              'Tutte le proposte degli agenti sono state gestite.'
            )}
          </p>
        </div>
      </div>

      {/* Regulatory Alert Strip */}
      <div className="bg-white dark:bg-[#11151B] border border-[#E7E8EB] dark:border-[#1E2530] rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-lg bg-[#FEF3E6] dark:bg-[#2B1C0E] border border-[#F9DFC0] dark:border-[#4A2E14] flex flex-col items-center justify-center shrink-0">
            <span className="font-mono text-sm font-semibold leading-none text-[#B54708] dark:text-[#FBBF24]">
              07
            </span>
            <span className="font-mono text-[9px] font-semibold tracking-wider text-[#B54708]/80 dark:text-[#FBBF24]/80 mt-0.5">
              DIC
            </span>
          </div>
          <div className="min-w-0">
            <div className="text-[14px] font-display font-semibold text-[#0E1116] dark:text-[#F3F5F8]">
              Precompilazione flussi 2027 sul Portale ALI
            </div>
            <div className="text-xs text-[#4B5361] dark:text-[#94A3B8] mt-0.5">
              Chiude tra 7 giorni.{' '}
              <span className="font-mono-num font-medium text-[#0E1116] dark:text-[#E2E8F0]">
                {metrics.unprecompiled2027} pratiche
              </span>{' '}
              non sono ancora precompilate.
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onNavigatePrecomp}
          className="h-8 px-3.5 rounded-lg border border-[#D5D8DD] dark:border-[#2A3443] bg-white dark:bg-[#161C24] hover:bg-[#F5F6F8] dark:hover:bg-[#1E2632] text-xs font-medium text-[#0E1116] dark:text-[#E2E8F0] transition-colors whitespace-nowrap shrink-0"
        >
          Vedi le {metrics.unprecompiled2027} pratiche
        </button>
      </div>

      {/* 4 KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              type="button"
              onClick={kpi.onClick}
              className="text-left bg-white dark:bg-[#11151B] border border-[#E7E8EB] dark:border-[#1E2530] hover:border-[#CFD4DC] dark:hover:border-[#2F3B4D] rounded-xl p-4 transition-colors group"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#4B5361] dark:text-[#94A3B8]">
                  {kpi.label}
                </span>
                <span className={`w-7 h-7 rounded-lg flex items-center justify-center ${kpi.iconBg}`}>
                  <Icon className="w-3.5 h-3.5" />
                </span>
              </div>
              <div className={`text-[28px] font-display font-semibold leading-tight mt-2 ${kpi.accent}`}>
                <AnimatedNumber value={kpi.value} />
              </div>
              <div className="text-xs text-[#6B7280] dark:text-[#7D8798] mt-1">{kpi.note}</div>
            </button>
          );
        })}
      </div>

      {/* Main Split: Left (Cases + Open Requisitions) / Right (Approval Queue) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left 8 columns */}
        <div className="xl:col-span-8 space-y-5 min-w-0">
          {/* Active Cases Table Card */}
          <section className="bg-white dark:bg-[#11151B] border border-[#E7E8EB] dark:border-[#1E2530] rounded-xl overflow-hidden">
            <div className="px-4 py-3.5 border-b border-[#ECEDF0] dark:border-[#1E2530] flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-[15px] font-display font-semibold text-[#0E1116] dark:text-[#F3F5F8]">
                Pratiche in corso
              </h2>

              <div
                role="tablist"
                aria-label="Filtra pratiche"
                className="flex items-center gap-1 p-0.5 rounded-lg bg-[#F3F4F6] dark:bg-[#171D26]"
              >
                {(
                  [
                    { id: 'all', label: `Tutte ${metrics.activeCases}` },
                    { id: 'delayed', label: `In ritardo ${metrics.expiringWithin7Days}` },
                    { id: 'quote', label: 'Quote' },
                    { id: 'art23', label: 'Art. 23' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={filterTab === tab.id}
                    onClick={() => setFilterTab(tab.id)}
                    className={`h-7 px-2.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                      filterTab === tab.id
                        ? 'bg-white dark:bg-[#242D3B] text-[#0E1116] dark:text-white shadow-2xs'
                        : 'text-[#6B7280] dark:text-[#8A94A6] hover:text-[#0E1116] dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#ECEDF0] dark:border-[#1E2530] text-[11px] font-medium text-[#6B7280] dark:text-[#7D8798]">
                    <th className="py-2.5 pl-4 pr-3 font-medium">Candidato</th>
                    <th className="py-2.5 px-3 font-medium">Azienda · Canale</th>
                    <th className="py-2.5 px-3 font-medium">Fase</th>
                    <th className="py-2.5 pl-3 pr-4 font-medium text-right">Prossima scadenza</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F2F5] dark:divide-[#1A202B]">
                  {visibleCases.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-10 text-center text-xs text-[#6B7280]">
                        Nessuna pratica corrisponde a questo filtro.
                      </td>
                    </tr>
                  ) : (
                    visibleCases.map((c) => (
                      <tr
                        key={c.id}
                        className="hover:bg-[#F8F9FB] dark:hover:bg-[#161C25] transition-colors group"
                      >
                        <td className="py-3 pl-4 pr-3">
                          <button
                            type="button"
                            onClick={() => onOpenCase(c.id)}
                            className="flex items-center gap-3 text-left w-full focus-visible:outline-none focus-visible:underline"
                          >
                            <AvatarBadge initials={c.initials} tint={c.avatarTint} size="sm" />
                            <div className="min-w-0">
                              <div className="text-[13px] font-semibold text-[#0E1116] dark:text-[#F3F5F8] group-hover:text-[#0B6E66] dark:group-hover:text-[#5EEAD4] transition-colors truncate">
                                {c.candidateName}
                              </div>
                              <div className="text-xs text-[#6B7280] dark:text-[#8A94A6] truncate">
                                {c.role}
                              </div>
                            </div>
                          </button>
                        </td>
                        <td className="py-3 px-3">
                          <div className="text-[13px] text-[#1F2937] dark:text-[#D5DCE6] truncate">
                            {c.company}
                          </div>
                          <div className="text-xs text-[#6B7280] dark:text-[#8A94A6] truncate">
                            {c.channelLabel}
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <div className="text-xs font-medium text-[#1F2937] dark:text-[#D5DCE6] mb-1.5 whitespace-nowrap">
                            <span className="font-mono-num">{c.currentStage}/7</span> · {c.stageName}
                          </div>
                          <CompactStageStepper current={c.currentStage} />
                        </td>
                        <td className="py-3 pl-3 pr-4 text-right">
                          <div className="inline-flex items-center justify-end gap-2.5">
                            <StatusIndicator label={c.nextDeadlineLabel} tone={c.deadlineTone} />
                            <span className="font-mono text-[11px] text-[#9CA3AF] dark:text-[#64748B]">
                              {c.ownerInitials}
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="px-4 py-2.5 bg-[#FBFBFD] dark:bg-[#0E1218] border-t border-[#ECEDF0] dark:border-[#1E2530] flex items-center justify-between text-xs text-[#6B7280] dark:text-[#8A94A6]">
              <span>
                <span className="font-mono-num">{visibleCases.length}</span> di{' '}
                <span className="font-mono-num">{metrics.activeCases}</span> · ordinate per scadenza
              </span>
              <button
                type="button"
                onClick={() => onNavigate('cases')}
                className="font-medium text-[#0B6E66] dark:text-[#5EEAD4] hover:underline inline-flex items-center gap-1"
              >
                <span>Tutte le pratiche</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </section>

          {/* Open Requisitions */}
          <section className="bg-white dark:bg-[#11151B] border border-[#E7E8EB] dark:border-[#1E2530] rounded-xl p-4">
            <div className="flex items-center justify-between mb-3.5">
              <h2 className="text-[15px] font-display font-semibold text-[#0E1116] dark:text-[#F3F5F8]">
                Fabbisogni aperti
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('companies')}
                className="text-xs font-medium text-[#6B7280] hover:text-[#0E1116] dark:text-[#94A3B8] dark:hover:text-white transition-colors"
              >
                Tutte le aziende
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {requisitions.map((req) => {
                const ratio = Math.round((req.filled / req.total) * 100);
                return (
                  <div
                    key={req.id}
                    className="p-3.5 rounded-lg border border-[#ECEDF0] dark:border-[#1E2530] bg-[#FBFBFD] dark:bg-[#141A22] flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-[13px] font-semibold text-[#0E1116] dark:text-[#F3F5F8] truncate">
                          {req.title}
                        </span>
                        <span className="font-mono text-xs text-[#6B7280] dark:text-[#94A3B8] shrink-0">
                          {req.filled}/{req.total}
                        </span>
                      </div>
                      <div className="text-xs text-[#6B7280] dark:text-[#8A94A6] mt-0.5 truncate">
                        {req.company} · {req.city}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="h-1.5 w-full rounded-full bg-[#E5E7EB] dark:bg-[#232B37] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#0B6E66] dark:bg-[#14B8A6] transition-all duration-300"
                          style={{ width: `${ratio}%` }}
                        />
                      </div>
                      {req.hasShortlistToReview ? (
                        <button
                          type="button"
                          onClick={() => onNavigate('matching')}
                          className="text-xs font-medium text-[#0B6E66] dark:text-[#5EEAD4] hover:underline inline-flex items-center gap-1"
                        >
                          <span>{req.statusNote}</span>
                        </button>
                      ) : (
                        <div className="text-xs text-[#6B7280] dark:text-[#8A94A6]">
                          {req.statusNote}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right 4 columns: Agent Approval Queue */}
        <section
          id="approval-queue-section"
          aria-label="Coda di approvazione degli agenti"
          className="xl:col-span-4 bg-white dark:bg-[#11151B] border border-[#E7E8EB] dark:border-[#1E2530] rounded-xl overflow-hidden"
        >
          <div className="px-4 py-3.5 border-b border-[#ECEDF0] dark:border-[#1E2530] flex items-center justify-between gap-2">
            <h2 className="text-[15px] font-display font-semibold text-[#0E1116] dark:text-[#F3F5F8]">
              Coda di approvazione
            </h2>
            <span className="font-mono text-xs font-medium text-[#4F46E5] dark:text-[#818CF8]">
              <AnimatedNumber value={pendingProposals.length} /> in attesa
            </span>
          </div>

          {pendingProposals.length > 0 && (
            <div className="px-4 py-2.5 bg-[#FBFBFD] dark:bg-[#0E1218] border-b border-[#ECEDF0] dark:border-[#1E2530] flex items-center justify-between gap-2">
              <span className="text-[11px] text-[#6B7280] dark:text-[#8A94A6]">
                {selectedProposalIds.length > 0
                  ? `${selectedProposalIds.length} selezionate`
                  : 'Seleziona più proposte per approvarle insieme'}
              </span>
              <button
                type="button"
                disabled={selectedProposalIds.length === 0}
                onClick={handleBatchApprove}
                className={`h-7 px-2.5 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  selectedProposalIds.length > 0
                    ? 'bg-[#0B6E66] text-white hover:bg-[#08564F]'
                    : 'bg-[#ECEEF2] dark:bg-[#1D2430] text-[#9CA3AF] dark:text-[#525E70] cursor-not-allowed'
                }`}
              >
                Approva selezionate
              </button>
            </div>
          )}

          <div className="divide-y divide-[#ECEDF0] dark:divide-[#1E2530]">
            <AnimatePresence mode="popLayout">
              {pendingProposals.length === 0 ? (
                <motion.div
                  key="empty-queue"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="px-5 py-12 text-center"
                >
                  <div className="w-10 h-10 rounded-full bg-[#E6F3F1] dark:bg-[#0F2E2B] text-[#0B6E66] dark:text-[#5EEAD4] flex items-center justify-center mx-auto mb-3">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div className="text-sm font-display font-semibold text-[#0E1116] dark:text-[#F3F5F8]">
                    Nessuna proposta in attesa
                  </div>
                  <p className="text-xs text-[#6B7280] dark:text-[#8A94A6] mt-1 max-w-[240px] mx-auto leading-relaxed">
                    Tutte le azioni approvate sono state eseguite e registrate nei fascicoli delle pratiche.
                  </p>
                </motion.div>
              ) : (
                pendingProposals.map((p) => {
                  const isExpanded = !!expandedIds[p.id];
                  const isSelected = selectedProposalIds.includes(p.id);
                  const isEditing = editingId === p.id;

                  return (
                    <motion.div
                      key={p.id}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: 28, scale: 0.98 }}
                      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                      className="p-4"
                    >
                      <div className="flex items-start gap-2.5">
                        {!p.isLinkAction ? (
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleSelectProposal(p.id)}
                            aria-label={`Seleziona proposta ${p.title}`}
                            className="mt-1 w-3.5 h-3.5 rounded border-[#D1D5DB] text-[#0B6E66] focus:ring-[#0B6E66] cursor-pointer"
                          />
                        ) : (
                          <span className="w-3.5 shrink-0" />
                        )}

                        <span className="w-7 h-7 rounded-lg bg-[#EEF0FE] dark:bg-[#1C1E3B] text-[#4F46E5] dark:text-[#818CF8] flex items-center justify-center shrink-0 mt-0.5">
                          <Cpu className="w-3.5 h-3.5" />
                        </span>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => toggleExpand(p.id)}
                              aria-expanded={isExpanded}
                              className="text-left min-w-0 flex-1 group"
                            >
                              <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5">
                                <span className="text-[13px] font-semibold text-[#0E1116] dark:text-[#F3F5F8] group-hover:text-[#4F46E5] dark:group-hover:text-[#818CF8] transition-colors">
                                  {p.title}
                                </span>
                                <span className="font-mono text-[11px] text-[#6B7280] dark:text-[#7D8798]">
                                  {p.refCode}
                                </span>
                              </div>
                              <div className="text-[11px] text-[#6B7280] dark:text-[#8A94A6] mt-0.5">
                                Agente {p.agent} · {p.timeAgo}
                              </div>
                            </button>

                            <button
                              type="button"
                              onClick={() => toggleExpand(p.id)}
                              aria-label={isExpanded ? `Comprimi ${p.title}` : `Espandi ${p.title}`}
                              className="p-1 text-[#9CA3AF] hover:text-[#4B5361] dark:hover:text-white transition-colors"
                            >
                              {isExpanded ? (
                                <ChevronDown className="w-4 h-4" />
                              ) : (
                                <ChevronRight className="w-4 h-4" />
                              )}
                            </button>
                          </div>

                          {/* Expandable Details */}
                          <AnimatePresence initial={false}>
                            {isExpanded && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.18 }}
                                className="overflow-hidden"
                              >
                                <p className="text-xs text-[#374151] dark:text-[#CBD5E1] leading-relaxed mt-2.5">
                                  {p.description}
                                </p>

                                {isEditing ? (
                                  <div className="mt-2.5 space-y-2">
                                    <label className="sr-only" htmlFor={`edit-${p.id}`}>
                                      Modifica proposta
                                    </label>
                                    <textarea
                                      id={`edit-${p.id}`}
                                      rows={3}
                                      value={draftText}
                                      onChange={(e) => setDraftText(e.target.value)}
                                      className="w-full p-2.5 rounded-lg bg-white dark:bg-[#0D1117] border border-[#4F46E5]/50 text-xs text-[#0E1116] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/25"
                                    />
                                    <div className="flex items-center gap-2">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          onResolveProposal(p.id, 'approved', draftText);
                                          setEditingId(null);
                                        }}
                                        className="h-7 px-3 rounded-md bg-[#0B6E66] hover:bg-[#08564F] text-white text-xs font-medium"
                                      >
                                        Salva e approva
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setEditingId(null)}
                                        className="h-7 px-2.5 rounded-md text-xs text-[#6B7280] hover:text-[#0E1116] dark:hover:text-white"
                                      >
                                        Annulla
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="mt-2.5 p-2.5 rounded-lg bg-[#F6F7FF] dark:bg-[#161933] border border-[#E2E5FB] dark:border-[#343A73] text-xs text-[#3730A3] dark:text-[#C7D2FE] leading-relaxed">
                                    <span className="font-semibold">Proposta · </span>
                                    {p.proposalText}
                                  </div>
                                )}

                                {p.confidence !== undefined && (
                                  <div className="mt-2.5 flex items-center gap-2 text-[11px] text-[#6B7280] dark:text-[#8A94A6]">
                                    <div className="w-12 h-1.5 rounded-full bg-[#E5E7EB] dark:bg-[#232B37] overflow-hidden shrink-0">
                                      <div
                                        className="h-full bg-[#067647] dark:bg-[#34D399]"
                                        style={{ width: `${p.confidence}%` }}
                                      />
                                    </div>
                                    <span className="font-mono-num font-medium text-[#0E1116] dark:text-[#E2E8F0] shrink-0">
                                      {p.confidence}%
                                    </span>
                                    <span className="leading-tight">{p.confidenceNote}</span>
                                  </div>
                                )}
                              </motion.div>
                            )}
                          </AnimatePresence>

                          {/* Action Buttons */}
                          {!isEditing && (
                            <div className="mt-3 flex items-center gap-1.5 flex-wrap sm:flex-nowrap">
                              {p.isLinkAction ? (
                                <button
                                  type="button"
                                  onClick={() => onNavigate(p.targetRoute)}
                                  className="h-8 px-3 rounded-lg bg-[#FEF3E6] hover:bg-[#FCE6CC] dark:bg-[#2F1E0E] dark:hover:bg-[#3E2712] border border-[#F5D3A8] dark:border-[#5C3A19] text-xs font-medium text-[#B54708] dark:text-[#FBBF24] transition-colors whitespace-nowrap"
                                >
                                  {p.primaryActionLabel}
                                </button>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onResolveProposal(p.id, 'approved');
                                      setSelectedProposalIds((prev) =>
                                        prev.filter((item) => item !== p.id)
                                      );
                                    }}
                                    className="h-8 px-2.5 rounded-lg bg-[#0B6E66] hover:bg-[#08564F] text-white text-xs font-medium inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
                                  >
                                    <Check className="w-3.5 h-3.5 shrink-0" />
                                    <span>{p.primaryActionLabel}</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => startEditing(p)}
                                    className="h-8 px-2.5 rounded-lg border border-[#D5D8DD] dark:border-[#2A3443] bg-white dark:bg-[#161C24] hover:bg-[#F5F6F8] dark:hover:bg-[#1E2632] text-xs font-medium text-[#374151] dark:text-[#CBD5E1] inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
                                  >
                                    <Edit3 className="w-3 h-3 shrink-0" />
                                    <span>Modifica</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onResolveProposal(p.id, 'discarded');
                                      setSelectedProposalIds((prev) =>
                                        prev.filter((item) => item !== p.id)
                                      );
                                    }}
                                    className="h-8 px-2 text-xs font-medium text-[#6B7280] hover:text-[#B42318] dark:text-[#8A94A6] dark:hover:text-[#F87171] transition-colors whitespace-nowrap shrink-0"
                                  >
                                    Scarta
                                  </button>
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </AnimatePresence>
          </div>

          <div className="px-4 py-3 bg-[#FBFBFD] dark:bg-[#0E1218] border-t border-[#ECEDF0] dark:border-[#1E2530] text-[11px] text-[#6B7280] dark:text-[#8A94A6] leading-relaxed">
            Gli agenti preparano il lavoro; messaggi, avvisi e decisioni partono solo con la tua approvazione e restano nel registro della pratica.
          </div>
        </section>
      </div>
    </div>
  );
}
