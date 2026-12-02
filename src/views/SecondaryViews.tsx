import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Send,
  Sparkles,
  Check,
  ArrowRight,
  Building2,
  FileText,
  CalendarDays,
  Cpu,
  UserPlus,
} from 'lucide-react';
import type {
  CalendarDeadlineItem,
  CaseRecord,
  ExternalCandidateRecord,
  JobRequisition,
  RouteView,
  WhatsAppThread,
} from '../types';
import type { CaseFilterTab } from '../lib/domain';
import { filterCases } from '../lib/domain';
import {
  AvatarBadge,
  CompactStageStepper,
  StatusIndicator,
} from '../components/ui/Primitives';

/* =========================================================================
   1. PRATICHE LIST VIEW
   ========================================================================= */
export function CasesListView({
  cases,
  initialFilter = 'all',
  onOpenCase,
  onOpenNewCase,
}: {
  cases: CaseRecord[];
  initialFilter?: CaseFilterTab;
  onOpenCase: (id: string) => void;
  onOpenNewCase: () => void;
}) {
  const [tab, setTab] = useState<CaseFilterTab>(initialFilter);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => filterCases(cases, tab, query), [cases, tab, query]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-display font-semibold text-[#0E1116] dark:text-[#F3F5F8]">
            Pratiche
          </h1>
          <p className="text-sm text-[#4B5361] dark:text-[#94A3B8] mt-0.5">
            Tutte le pratiche attive di ingresso Marocco–Italia ordinate per urgenza e scadenza.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenNewCase}
          className="h-9 px-4 rounded-lg bg-[#0B6E66] hover:bg-[#08564F] text-white text-xs font-medium whitespace-nowrap shrink-0"
        >
          + Nuova pratica
        </button>
      </div>

      <div className="bg-white dark:bg-[#11151B] border border-[#E7E8EB] dark:border-[#1E2530] rounded-xl overflow-hidden">
        <div className="p-4 border-b border-[#ECEDF0] dark:border-[#1E2530] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 p-0.5 rounded-lg bg-[#F3F4F6] dark:bg-[#171D26]">
            {(
              [
                { id: 'all', label: `Tutte (${cases.length})` },
                { id: 'delayed', label: 'In ritardo' },
                { id: 'precomp2027', label: 'Precompilazione 2027' },
                { id: 'quote', label: 'Quote' },
                { id: 'art23', label: 'Art. 23' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTab(opt.id)}
                className={`h-7 px-2.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  tab === opt.id
                    ? 'bg-white dark:bg-[#242D3B] text-[#0E1116] dark:text-white shadow-2xs'
                    : 'text-[#6B7280] dark:text-[#8A94A6] hover:text-[#0E1116] dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cerca candidato, azienda o ID…"
              aria-label="Filtra pratiche per testo"
              className="w-full h-8 pl-8 pr-3 rounded-lg bg-[#F7F8FA] dark:bg-[#161C24] border border-[#E2E4E9] dark:border-[#242D3B] text-xs text-[#0E1116] dark:text-white focus:outline-none focus:border-[#0B6E66]"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#ECEDF0] dark:border-[#1E2530] text-[11px] text-[#6B7280] dark:text-[#7D8798]">
                <th className="py-2.5 pl-4 pr-3 font-medium">Candidato</th>
                <th className="py-2.5 px-3 font-medium">ID Pratica</th>
                <th className="py-2.5 px-3 font-medium">Azienda · Canale</th>
                <th className="py-2.5 px-3 font-medium">Fase</th>
                <th className="py-2.5 pl-3 pr-4 font-medium text-right">Scadenza</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F2F5] dark:divide-[#1A202B]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-xs text-[#6B7280]">
                    Nessuna pratica trovata per i filtri selezionati.
                  </td>
                </tr>
              ) : (
                filtered.map((c) => (
                  <tr
                    key={c.id}
                    className="hover:bg-[#F8F9FB] dark:hover:bg-[#161C25] transition-colors"
                  >
                    <td className="py-3 pl-4 pr-3">
                      <button
                        type="button"
                        onClick={() => onOpenCase(c.id)}
                        className="flex items-center gap-3 text-left group"
                      >
                        <AvatarBadge initials={c.initials} tint={c.avatarTint} size="sm" />
                        <div>
                          <div className="text-[13px] font-semibold text-[#0E1116] dark:text-[#F3F5F8] group-hover:text-[#0B6E66] dark:group-hover:text-[#5EEAD4]">
                            {c.candidateName}
                          </div>
                          <div className="text-xs text-[#6B7280]">{c.role}</div>
                        </div>
                      </button>
                    </td>
                    <td className="py-3 px-3 font-mono text-xs text-[#6B7280]">{c.id}</td>
                    <td className="py-3 px-3">
                      <div className="text-[13px] text-[#1F2937] dark:text-[#D5DCE6]">{c.company}</div>
                      <div className="text-xs text-[#6B7280]">{c.channelLabel}</div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="text-xs font-medium text-[#1F2937] dark:text-[#D5DCE6] mb-1">
                        <span className="font-mono-num">{c.currentStage}/7</span> · {c.stageName}
                      </div>
                      <CompactStageStepper current={c.currentStage} />
                    </td>
                    <td className="py-3 pl-3 pr-4 text-right">
                      <StatusIndicator label={c.nextDeadlineLabel} tone={c.deadlineTone} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   2. CANDIDATES DIRECTORY VIEW
   ========================================================================= */
export function CandidatesDirectoryView({
  cases,
  externalCandidates,
  onOpenArchive,
  onOpenCase,
  onOpenExternalApply,
  onPromoteExternalCandidate,
}: {
  cases: CaseRecord[];
  externalCandidates: ExternalCandidateRecord[];
  onOpenArchive: () => void;
  onOpenCase: (caseId: string) => void;
  onOpenExternalApply: () => void;
  onPromoteExternalCandidate: (externalCandidateId: string) => void;
}) {
  const [sourceFilter, setSourceFilter] = useState<'all' | 'external' | 'cases'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const linkedCaseIds = useMemo(
    () => new Set(externalCandidates.map((e) => e.linkedCaseId).filter(Boolean) as string[]),
    [externalCandidates]
  );

  // Deduplicate: in "all" view, promoted external candidates stay represented by their tagged card (with live case link & stage).
  // In "cases" view, all active cases (including promoted ones) are shown.
  const nonDuplicateCases = useMemo(
    () => cases.filter((c) => !linkedCaseIds.has(c.id)),
    [cases, linkedCaseIds]
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredExternal = useMemo(() => {
    if (!normalizedQuery) return externalCandidates;
    return externalCandidates.filter((ext) =>
      [ext.fullName, ext.role, ext.city, ext.id, ext.acquisitionTag, ext.sourceChannel, ext.notes]
        .join(' ')
        .toLowerCase()
        .includes(normalizedQuery)
    );
  }, [externalCandidates, normalizedQuery]);

  const casesForCurrentFilter = sourceFilter === 'cases' ? cases : nonDuplicateCases;

  const filteredCases = useMemo(() => {
    if (!normalizedQuery) return casesForCurrentFilter;
    return casesForCurrentFilter.filter((c) =>
      [c.candidateName, c.role, c.city, c.company, c.id, c.channelLabel]
        .join(' ')
        .toLowerCase()
        .includes(normalizedQuery)
    );
  }, [casesForCurrentFilter, normalizedQuery]);

  const showExternal = sourceFilter === 'all' || sourceFilter === 'external';
  const showCases = sourceFilter === 'all' || sourceFilter === 'cases';
  const totalUniqueCount = externalCandidates.length + nonDuplicateCases.length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-display font-semibold text-[#0E1116] dark:text-[#F3F5F8]">
            Candidati
          </h1>
          <p className="text-sm text-[#4B5361] dark:text-[#94A3B8] mt-0.5">
            Schede candidati in pratica attiva e candidature spontanee arrivate dal modulo pubblico.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenExternalApply}
          className="h-9 px-3.5 rounded-lg bg-[#0B6E66] hover:bg-[#08564F] text-white text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>Modulo candidatura a freddo</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: 'Tutti', count: totalUniqueCount },
              { id: 'external', label: "Acquisito dall'esterno", count: externalCandidates.length },
              { id: 'cases', label: 'In pratica attiva', count: cases.length },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSourceFilter(opt.id)}
              className={`h-8 px-3 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                sourceFilter === opt.id
                  ? 'bg-[#0E1116] text-white dark:bg-[#F3F5F8] dark:text-[#0E1116]'
                  : 'bg-white dark:bg-[#11151B] border border-[#E5E7EB] dark:border-[#1E2530] text-[#4B5361] dark:text-[#94A3B8] hover:border-[#CBD5E1] dark:hover:border-[#334155]'
              }`}
            >
              {opt.label} <span className="font-mono opacity-75 ml-0.5">{opt.count}</span>
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cerca nome, mestiere o città…"
            aria-label="Cerca candidati"
            className="w-full h-8 pl-8 pr-3 rounded-lg bg-white dark:bg-[#11151B] border border-[#E2E4E9] dark:border-[#242D3B] text-xs text-[#0E1116] dark:text-white focus:outline-none focus:border-[#0B6E66]"
          />
        </div>
      </div>

      {(showExternal ? filteredExternal.length : 0) + (showCases ? filteredCases.length : 0) === 0 ? (
        <div className="bg-white dark:bg-[#11151B] border border-[#E7E8EB] dark:border-[#1E2530] rounded-xl p-10 text-center text-xs text-[#6B7280]">
          Nessun candidato corrisponde alla ricerca «{searchQuery}».
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {/* Externally acquired candidates first so new submissions pop right at the top */}
          {showExternal &&
            filteredExternal.map((ext) => {
              const linkedCase = ext.linkedCaseId
                ? cases.find((c) => c.id === ext.linkedCaseId)
                : undefined;
              return (
                <div
                  key={ext.id}
                  className="bg-white dark:bg-[#11151B] border border-[#C7D2FE] dark:border-[#323870] rounded-xl p-4 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-3 min-w-0">
                        <AvatarBadge initials={ext.initials} tint={ext.avatarTint} size="md" />
                        <div className="min-w-0">
                          <div className="text-sm font-display font-semibold text-[#0E1116] dark:text-white truncate">
                            {ext.fullName}
                          </div>
                          <div className="text-xs text-[#4B5361] dark:text-[#94A3B8]">
                            {ext.role} · {ext.city}
                          </div>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-[#F6F7FF] dark:bg-[#171931] border border-[#D9DDFA] dark:border-[#323870] text-[10px] font-semibold text-[#4F46E5] dark:text-[#A5B4FC] shrink-0">
                        {ext.acquisitionTag}
                      </span>
                    </div>

                    <div className="text-[11px] text-[#6B7280] dark:text-[#8A94A6] space-y-1">
                      <div>
                        {ext.languages.join(' · ')} · <span className="font-mono">{ext.phone}</span>
                      </div>
                      <div>
                        Esperienza: {ext.experienceYears} · Passaporto: {ext.passportStatus}
                      </div>
                      {linkedCase && (
                        <div className="text-[#0B6E66] dark:text-[#5EEAD4] font-medium">
                          Pratica attiva: {linkedCase.company} · Fase {linkedCase.currentStage}/7 ({linkedCase.stageName})
                        </div>
                      )}
                    </div>

                    {ext.notes && (
                      <p className="text-[11px] text-[#4B5361] dark:text-[#94A3B8] line-clamp-2 leading-relaxed">
                        {ext.notes}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-[#F1F2F5] dark:border-[#1A202B] flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono text-[11px] text-[#6B7280]">
                      {linkedCase ? `${linkedCase.id} · ${linkedCase.currentStage}/7` : `${ext.id} · ${ext.createdAt}`}
                    </span>
                    {ext.linkedCaseId ? (
                      <button
                        type="button"
                        onClick={() => onOpenCase(ext.linkedCaseId!)}
                        className="font-medium text-[#0B6E66] dark:text-[#5EEAD4] hover:underline inline-flex items-center gap-1"
                      >
                        <span>Vai alla pratica</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onPromoteExternalCandidate(ext.id)}
                        className="font-medium text-[#4F46E5] dark:text-[#818CF8] hover:underline inline-flex items-center gap-1"
                      >
                        <span>Apri pratica</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

          {/* Existing active agency candidates */}
          {showCases &&
            filteredCases.map((c) => {
              const isYoussef = c.id === 'pr_7Hk2Qm';
              const isPromotedExternal = linkedCaseIds.has(c.id);
              return (
                <div
                  key={c.id}
                  className={`bg-white dark:bg-[#11151B] border rounded-xl p-4 flex flex-col justify-between gap-4 ${
                    isYoussef
                      ? 'border-[#0B6E66]/50 dark:border-[#14B8A6]/45'
                      : 'border-[#E7E8EB] dark:border-[#1E2530]'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-3 min-w-0">
                        <AvatarBadge initials={c.initials} tint={c.avatarTint} size="md" />
                        <div className="min-w-0">
                          <div className="text-sm font-display font-semibold text-[#0E1116] dark:text-white truncate">
                            {c.candidateName}
                          </div>
                          <div className="text-xs text-[#4B5361] dark:text-[#94A3B8]">
                            {c.role} · {c.city}
                          </div>
                        </div>
                      </div>
                      {isPromotedExternal && (
                        <span className="px-2 py-0.5 rounded bg-[#F6F7FF] dark:bg-[#171931] border border-[#D9DDFA] dark:border-[#323870] text-[10px] font-semibold text-[#4F46E5] dark:text-[#A5B4FC] shrink-0">
                          Acquisito dall&apos;esterno
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-[#6B7280] dark:text-[#8A94A6] space-y-1">
                      <div>{c.languages}</div>
                      <div>
                        {c.company} · {c.channelLabel} · Fase {c.currentStage}/7 ({c.stageName})
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#F1F2F5] dark:border-[#1A202B] flex items-center justify-between gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => onOpenCase(c.id)}
                      className="font-mono text-[#6B7280] hover:text-[#0E1116] dark:hover:text-white"
                    >
                      {c.id} · {c.currentStage}/7
                    </button>
                    <button
                      type="button"
                      onClick={isYoussef ? onOpenArchive : () => onOpenCase(c.id)}
                      className="font-medium text-[#0B6E66] dark:text-[#5EEAD4] hover:underline inline-flex items-center gap-1"
                    >
                      <span>{isYoussef ? 'Apri archivio media' : 'Apri pratica'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
        </div>
      )}
    </div>
  );
}

/* =========================================================================
   3. COMPANIES & REQUISITIONS VIEW
   ========================================================================= */
export function CompaniesView({
  requisitions,
  onNavigate,
}: {
  requisitions: JobRequisition[];
  onNavigate: (route: RouteView) => void;
}) {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] font-display font-semibold text-[#0E1116] dark:text-[#F3F5F8]">
          Aziende e fabbisogni
        </h1>
        <p className="text-sm text-[#4B5361] dark:text-[#94A3B8] mt-0.5">
          Posizioni aperte presso aziende italiane partner e stato delle selezioni in corso.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {requisitions.map((r) => (
          <div
            key={r.id}
            className="bg-white dark:bg-[#11151B] border border-[#E7E8EB] dark:border-[#1E2530] rounded-xl p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="w-8 h-8 rounded-lg bg-[#F3F4F6] dark:bg-[#1A212C] text-[#4B5361] dark:text-[#94A3B8] flex items-center justify-center">
                  <Building2 className="w-4 h-4" />
                </span>
                <span className="font-mono text-xs font-semibold text-[#0E1116] dark:text-white">
                  {r.filled}/{r.total} coperti
                </span>
              </div>
              <h2 className="text-base font-display font-semibold text-[#0E1116] dark:text-white">
                {r.title}
              </h2>
              <div className="text-xs text-[#4B5361] dark:text-[#94A3B8]">
                {r.company} · {r.city}
              </div>
              <div className="text-xs text-[#6B7280]">
                {r.ccnl} · {r.channel}
              </div>
            </div>

            <div className="pt-3 border-t border-[#F1F2F5] dark:border-[#1A202B] flex items-center justify-between">
              <span className="text-xs text-[#6B7280]">{r.statusNote}</span>
              {r.hasShortlistToReview && (
                <button
                  type="button"
                  onClick={() => onNavigate('matching')}
                  className="h-8 px-3 rounded-lg bg-[#0B6E66] hover:bg-[#08564F] text-white text-xs font-medium"
                >
                  Apri shortlist
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* =========================================================================
   4. WHATSAPP INBOX VIEW
   ========================================================================= */
export function WhatsAppMessagesView({
  threads,
  onApproveDraft,
  onSendAgencyMessage,
  onSimulateIncoming,
  onMarkThreadRead,
}: {
  threads: WhatsAppThread[];
  onApproveDraft: (threadId: string, messageId: string) => void;
  onSendAgencyMessage: (threadId: string, text: string) => void;
  onSimulateIncoming: () => void;
  onMarkThreadRead?: (threadId: string) => void;
}) {
  const [activeThreadId, setActiveThreadId] = useState(threads[0]?.id ?? 'wa_youssef');
  const [replyText, setReplyText] = useState('');

  const activeThread = threads.find((t) => t.id === activeThreadId) ?? threads[0];

  useEffect(() => {
    if (activeThread && activeThread.unreadCount > 0 && onMarkThreadRead) {
      onMarkThreadRead(activeThread.id);
    }
  }, [activeThread, onMarkThreadRead]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !activeThread) return;
    onSendAgencyMessage(activeThread.id, replyText.trim());
    setReplyText('');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-display font-semibold text-[#0E1116] dark:text-[#F3F5F8]">
            Messaggi WhatsApp
          </h1>
          <p className="text-sm text-[#4B5361] dark:text-[#94A3B8] mt-0.5">
            Traduzione automatica FR/AR ↔ IT e salvataggio allegati nell’archivio candidato.
          </p>
        </div>
        <button
          type="button"
          onClick={onSimulateIncoming}
          className="h-9 px-3.5 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Simula invio file da Youssef</span>
        </button>
      </div>

      <div className="bg-white dark:bg-[#11151B] border border-[#E7E8EB] dark:border-[#1E2530] rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[540px]">
        {/* Thread List */}
        <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#ECEDF0] dark:border-[#1E2530] divide-y divide-[#F1F2F5] dark:divide-[#1A202B]">
          {threads.map((t) => {
            const selected = t.id === activeThread?.id;
            const lastMsg = t.messages[t.messages.length - 1];
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setActiveThreadId(t.id);
                  if (t.unreadCount > 0 && onMarkThreadRead) {
                    onMarkThreadRead(t.id);
                  }
                }}
                className={`w-full p-4 text-left flex items-start gap-3 transition-colors ${
                  selected
                    ? 'bg-[#E6F3F1]/55 dark:bg-[#0F2E2B]/55'
                    : 'hover:bg-[#F8F9FB] dark:hover:bg-[#161C25]'
                }`}
              >
                <AvatarBadge initials={t.initials} tint="teal" size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#0E1116] dark:text-white truncate flex items-center gap-1.5">
                      {t.unreadCount > 0 && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#0B6E66] dark:bg-[#5EEAD4] shrink-0" />
                      )}
                      <span className="truncate">{t.candidateName}</span>
                    </span>
                    <span className="font-mono text-[10px] text-[#6B7280] shrink-0">{t.caseId}</span>
                  </div>
                  <div className="text-[11px] text-[#6B7280] mt-0.5 truncate">
                    {lastMsg?.text}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Conversation */}
        {activeThread && (
          <div className="lg:col-span-8 flex flex-col justify-between">
            <div className="px-5 py-3.5 border-b border-[#ECEDF0] dark:border-[#1E2530] flex items-center justify-between">
              <div>
                <div className="text-sm font-display font-semibold text-[#0E1116] dark:text-white">
                  {activeThread.candidateName}{' '}
                  <span className="font-mono text-xs font-normal text-[#6B7280] ml-1.5">
                    {activeThread.phoneMasked}
                  </span>
                </div>
                <div className="text-xs text-[#6B7280]">{activeThread.languageLabel}</div>
              </div>
              <span className="font-mono text-xs text-[#0B6E66] dark:text-[#5EEAD4]">
                {activeThread.caseId}
              </span>
            </div>

            <div className="flex-1 p-5 space-y-3.5 overflow-y-auto max-h-[400px]">
              {activeThread.messages.map((m) => {
                const isAgentDraft = m.sender === 'agent-draft';
                const isAgency = m.sender === 'agency';

                return (
                  <div
                    key={m.id}
                    className={`flex flex-col ${
                      isAgency || isAgentDraft ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[85%] rounded-xl px-4 py-3 text-xs leading-relaxed ${
                        isAgentDraft
                          ? 'bg-[#F6F7FF] dark:bg-[#171931] border border-[#C7D2FE] dark:border-[#323870] text-[#1E1B4B] dark:text-[#E0E7FF]'
                          : isAgency
                            ? 'bg-[#0B6E66] text-white'
                            : 'bg-[#F3F4F6] dark:bg-[#1A212C] text-[#0E1116] dark:text-[#F3F5F8]'
                      }`}
                    >
                      {isAgentDraft && (
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#4F46E5] dark:text-[#818CF8] mb-1.5">
                          <Cpu className="w-3.5 h-3.5" />
                          <span>Bozza pronta · Agente Documenti (attende approvazione)</span>
                        </div>
                      )}
                      <div>{m.text}</div>
                      {m.translationIt && (
                        <div
                          className={`mt-2 pt-2 border-t text-[11px] ${
                            isAgency
                              ? 'border-white/20 text-white/85'
                              : isAgentDraft
                                ? 'border-[#C7D2FE]/60 dark:border-[#323870] text-[#4F46E5] dark:text-[#A5B4FC]'
                                : 'border-[#E2E5EB] dark:border-[#2A3443] text-[#4B5361] dark:text-[#94A3B8]'
                          }`}
                        >
                          {m.translationIt}
                        </div>
                      )}
                      {m.attachmentLabel && (
                        <div className="mt-2 text-[11px] font-medium text-[#0B6E66] dark:text-[#5EEAD4]">
                          ↗ {m.attachmentLabel}
                        </div>
                      )}
                      {isAgentDraft && (
                        <div className="mt-3 flex justify-end">
                          <button
                            type="button"
                            onClick={() => onApproveDraft(activeThread.id, m.id)}
                            className="h-7 px-3 rounded-md bg-[#0B6E66] hover:bg-[#08564F] text-white text-xs font-medium inline-flex items-center gap-1.5"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Approva e invia su WhatsApp</span>
                          </button>
                        </div>
                      )}
                    </div>
                    <span className="font-mono text-[10px] text-[#9CA3AF] mt-1 px-1">
                      {m.timestamp}
                    </span>
                  </div>
                );
              })}
            </div>

            <form
              onSubmit={handleSend}
              className="p-3.5 border-t border-[#ECEDF0] dark:border-[#1E2530] flex items-center gap-2"
            >
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Scrivi in italiano (inviato con traduzione automatica in francese)…"
                aria-label="Scrivi messaggio WhatsApp"
                className="flex-1 h-9 px-3 rounded-lg bg-[#F7F8FA] dark:bg-[#161C24] border border-[#E2E4E9] dark:border-[#242D3B] text-xs text-[#0E1116] dark:text-white focus:outline-none focus:border-[#0B6E66]"
              />
              <button
                type="submit"
                className="h-9 px-3.5 rounded-lg bg-[#0B6E66] hover:bg-[#08564F] text-white text-xs font-medium inline-flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Invia</span>
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

/* =========================================================================
   5. DOCUMENTS QUEUE, REGULATORY CALENDAR & REPORTS
   ========================================================================= */
export function DocumentsOverviewView({
  cases,
  onOpenCase,
}: {
  cases: CaseRecord[];
  onOpenCase: (caseId: string) => void;
}) {
  const pendingDocs = cases.flatMap((c) =>
    c.documents
      .filter((d) => d.status === 'Mancante' || d.status === 'Da rinnovare' || d.status === 'In attesa')
      .map((d) => ({ ...d, caseId: c.id, candidateName: c.candidateName, company: c.company }))
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] font-display font-semibold text-[#0E1116] dark:text-[#F3F5F8]">
          Documenti da verificare o mancanti
        </h1>
        <p className="text-sm text-[#4B5361] dark:text-[#94A3B8] mt-0.5">
          Elenco trasversale dei documenti bloccanti su tutte le pratiche attive.
        </p>
      </div>

      <div className="bg-white dark:bg-[#11151B] border border-[#E7E8EB] dark:border-[#1E2530] rounded-xl divide-y divide-[#F1F2F5] dark:divide-[#1A202B]">
        {pendingDocs.map((item) => (
          <div
            key={`${item.caseId}_${item.id}`}
            className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <FileText className="w-4 h-4 text-[#9CA3AF] shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#0E1116] dark:text-white">
                  {item.name} ·{' '}
                  <span className="font-normal text-[#4B5361] dark:text-[#94A3B8]">
                    {item.candidateName} ({item.company})
                  </span>
                </div>
                <div className="text-[11px] text-[#6B7280] mt-0.5">{item.sourceNote}</div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <StatusIndicator
                label={item.status}
                tone={item.status === 'Mancante' ? 'danger' : 'warning'}
              />
              <button
                type="button"
                onClick={() => onOpenCase(item.caseId)}
                className="h-7 px-3 rounded-md border border-[#D5D8DD] dark:border-[#2A3443] text-xs font-medium text-[#0E1116] dark:text-white hover:bg-[#F5F6F8] dark:hover:bg-[#1E2530]"
              >
                Apri pratica
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CalendarNormativoView({
  events,
  onNavigate,
}: {
  events: CalendarDeadlineItem[];
  onNavigate: (route: RouteView) => void;
}) {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] font-display font-semibold text-[#0E1116] dark:text-[#F3F5F8]">
          Calendario normativo
        </h1>
        <p className="text-sm text-[#4B5361] dark:text-[#94A3B8] mt-0.5">
          Scadenze Decreto Flussi 2026/2027, finestre Portale ALI, Sportello Unico e Consolato di Casablanca.
        </p>
      </div>

      <div className="bg-white dark:bg-[#11151B] border border-[#E7E8EB] dark:border-[#1E2530] rounded-xl divide-y divide-[#F1F2F5] dark:divide-[#1A202B]">
        {events.map((ev) => (
          <div key={ev.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div
                className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center shrink-0 font-mono ${
                  ev.tone === 'danger'
                    ? 'bg-[#FEF2F2] text-[#B42318] dark:bg-[#2F1515] dark:text-[#F87171]'
                    : ev.tone === 'warning'
                      ? 'bg-[#FEF3E6] text-[#B54708] dark:bg-[#2D1D0D] dark:text-[#FBBF24]'
                      : 'bg-[#F3F4F6] text-[#374151] dark:bg-[#1B222C] dark:text-[#CBD5E1]'
                }`}
              >
                <span className="text-sm font-semibold leading-none">{ev.day}</span>
                <span className="text-[9px] mt-0.5">{ev.month}</span>
              </div>
              <div>
                <div className="text-sm font-display font-semibold text-[#0E1116] dark:text-white">
                  {ev.title}
                </div>
                <div className="text-xs text-[#4B5361] dark:text-[#94A3B8] mt-0.5">
                  {ev.description}
                </div>
                <div className="text-[11px] text-[#6B7280] mt-1 inline-flex items-center gap-1.5">
                  <CalendarDays className="w-3 h-3" />
                  <span>{ev.category} · {ev.linkedCaseCount} pratiche collegate</span>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('cases')}
              className="h-8 px-3 rounded-lg border border-[#D5D8DD] dark:border-[#2A3443] text-xs font-medium text-[#0E1116] dark:text-white hover:bg-[#F5F6F8] dark:hover:bg-[#1E2530] whitespace-nowrap shrink-0"
            >
              Vedi pratiche
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ReportsView({ cases }: { cases: CaseRecord[] }) {
  const stageCounts = [1, 2, 3, 4, 5, 6, 7].map((step) => ({
    step,
    label: ['Selezione', 'Documenti', 'Domanda', 'Nulla osta', 'Visto', 'Ingresso', 'Contratto'][step - 1],
    count: cases.filter((c) => c.currentStage === step).length,
  }));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] font-display font-semibold text-[#0E1116] dark:text-[#F3F5F8]">
          Report operativo
        </h1>
        <p className="text-sm text-[#4B5361] dark:text-[#94A3B8] mt-0.5">
          Distribuzione delle pratiche monitorate per fase e conformità tempi Sportello Unico.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-[#11151B] border border-[#E7E8EB] dark:border-[#1E2530] rounded-xl p-5">
          <div className="text-xs text-[#6B7280]">Tempo medio nulla osta (2026)</div>
          <div className="font-mono-num text-2xl font-semibold text-[#0E1116] dark:text-white mt-1.5">
            54 giorni
          </div>
          <div className="text-xs text-[#067647] dark:text-[#34D399] mt-1">
            Entro il limite normativo di 60 gg
          </div>
        </div>
        <div className="bg-white dark:bg-[#11151B] border border-[#E7E8EB] dark:border-[#1E2530] rounded-xl p-5">
          <div className="text-xs text-[#6B7280]">Documenti letti da Agente Documenti</div>
          <div className="font-mono-num text-2xl font-semibold text-[#4F46E5] dark:text-[#818CF8] mt-1.5">
            98,2%
          </div>
          <div className="text-xs text-[#6B7280] mt-1">
            Accuratezza media MRZ confermata dagli operatori
          </div>
        </div>
        <div className="bg-white dark:bg-[#11151B] border border-[#E7E8EB] dark:border-[#1E2530] rounded-xl p-5">
          <div className="text-xs text-[#6B7280]">Tasso rilascio visto (Casablanca)</div>
          <div className="font-mono-num text-2xl font-semibold text-[#0E1116] dark:text-white mt-1.5">
            96%
          </div>
          <div className="text-xs text-[#6B7280] mt-1">
            Fascicoli verificati prima della convocazione
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-[#11151B] border border-[#E7E8EB] dark:border-[#1E2530] rounded-xl p-5 space-y-4">
        <h2 className="text-[15px] font-display font-semibold text-[#0E1116] dark:text-white">
          Pratiche campionate per fase
        </h2>
        <div className="space-y-3">
          {stageCounts.map((s) => (
            <div key={s.step} className="flex items-center gap-4 text-xs">
              <span className="w-28 text-[#4B5361] dark:text-[#94A3B8] shrink-0">
                <span className="font-mono text-[#6B7280] mr-1.5">{s.step}/7</span>
                {s.label}
              </span>
              <div className="flex-1 h-2 rounded-full bg-[#F1F2F5] dark:bg-[#1B222C] overflow-hidden">
                <div
                  className="h-full bg-[#0B6E66] dark:bg-[#14B8A6] rounded-full"
                  style={{ width: `${Math.max(8, (s.count / Math.max(1, cases.length)) * 100)}%` }}
                />
              </div>
              <span className="font-mono w-6 text-right text-[#0E1116] dark:text-white">
                {s.count}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
