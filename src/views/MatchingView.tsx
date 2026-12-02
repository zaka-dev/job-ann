import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShieldCheck,
  Check,
  AlertCircle,
  X,
  EyeOff,
  RotateCcw,
  SlidersHorizontal,
  UserPlus,
  LayoutList,
  Columns3,
  Cpu,
  CheckCircle2,
  Clock,
  ChevronRight,
  HelpCircle,
} from 'lucide-react';
import type {
  ExcludedCandidate,
  MatchingCandidate,
  MatchingCriterion,
} from '../types';
import { AvatarBadge, ModalDialog } from '../components/ui/Primitives';

interface MatchingViewProps {
  criteria: MatchingCriterion[];
  candidates: MatchingCandidate[];
  excludedCandidates: ExcludedCandidate[];
  onDecideCandidate: (
    candidateId: string,
    decision: 'proposed' | 'excluded' | 'pending',
    reason?: string
  ) => void;
  onRestoreExcluded: (excludedId: string) => void;
  onToggleCriterion: (criterionId: string) => void;
}

type CriterionMatchStatus = 'verified' | 'to-check' | 'missing';

interface CriterionEvaluation {
  status: CriterionMatchStatus;
  shortNote: string;
}

const PRESET_PROPOSE_REASONS = [
  'Requisiti obbligatori coperti e prove verificate',
  'Pronto per colloquio tecnico con Meccanica Brianza',
  'Proposto con riserva: richiedere prova pratica su inox',
];

const PRESET_EXCLUDE_REASONS = [
  'Manca il patentino EN ISO 9606 richiesto dall’officina',
  'Livello di italiano ancora insufficiente per il reparto',
  'Esperienza su acciaio inox non ancora documentata',
];

const CANDIDATE_CRITERIA_MAP: Record<string, Record<string, CriterionEvaluation>> = {
  mc_1: {
    cr_1: { status: 'verified', shortNote: '6 anni su inox (attestato)' },
    cr_2: { status: 'verified', shortNote: 'Confermata da attestato' },
    cr_3: { status: 'to-check', shortNote: 'Da febbraio (solo a voce)' },
    cr_4: { status: 'to-check', shortNote: 'Caricato · rinnovo da verificare' },
    cr_5: { status: 'to-check', shortNote: 'Corso Art. 23 · esame gennaio' },
  },
  mc_2: {
    cr_1: { status: 'verified', shortNote: '4 anni TIG automotive (verificato)' },
    cr_2: { status: 'verified', shortNote: 'Prova del 14/11 superata' },
    cr_3: { status: 'verified', shortNote: 'Disponibile subito' },
    cr_4: { status: 'missing', shortNote: 'Nessun patentino' },
    cr_5: { status: 'missing', shortNote: 'Attualmente italiano A1' },
  },
  mc_3: {
    cr_1: { status: 'to-check', shortNote: '3 anni su carbonio · inox da provare' },
    cr_2: { status: 'verified', shortNote: 'Verificata in colloquio' },
    cr_3: { status: 'verified', shortNote: 'Disponibile da marzo' },
    cr_4: { status: 'missing', shortNote: 'Nessun patentino' },
    cr_5: { status: 'verified', shortNote: 'Certificato A2 verificato' },
  },
};

function getCriterionEvaluation(
  candidate: MatchingCandidate,
  criterion: MatchingCriterion
): CriterionEvaluation {
  const mapped = CANDIDATE_CRITERIA_MAP[candidate.id]?.[criterion.id];
  if (mapped) return mapped;

  // Fallback for restored excluded candidates
  if (criterion.type === 'mandatory') {
    const gapText = candidate.gaps[0]?.toLowerCase() ?? '';
    if (gapText.includes('tig') && criterion.id === 'cr_1') {
      return { status: 'missing', shortNote: 'Da verificare' };
    }
    if (gapText.includes('disegno') && criterion.id === 'cr_2') {
      return { status: 'missing', shortNote: 'Non superata' };
    }
    if (gapText.includes('disponibil') && criterion.id === 'cr_3') {
      return { status: 'missing', shortNote: 'Oltre marzo 2027' };
    }
    return { status: 'to-check', shortNote: 'Riportato manualmente' };
  }
  return { status: 'missing', shortNote: 'Non documentato' };
}

function getCandidateVerdict(
  candidate: MatchingCandidate,
  activeCriteria: MatchingCriterion[]
): {
  label: string;
  summary: string;
  tone: 'teal' | 'blue' | 'amber';
  mandatoryPassed: number;
  mandatoryTotal: number;
  prefPassed: number;
  prefTotal: number;
  scorePct: number;
} {
  const activeMandatory = activeCriteria.filter((c) => c.type === 'mandatory');
  const activePref = activeCriteria.filter((c) => c.type === 'preferential');

  const countMet = (list: MatchingCriterion[]) =>
    list.filter((cr) => getCriterionEvaluation(candidate, cr).status !== 'missing').length;

  const mandatoryPassed = activeMandatory.length > 0 ? countMet(activeMandatory) : candidate.mandatoryMet;
  const mandatoryTotal = activeMandatory.length;
  const prefPassed = activePref.length > 0 ? countMet(activePref) : 0;
  const prefTotal = activePref.length;

  const hasUnverifiedMandatory = activeMandatory.some(
    (cr) => getCriterionEvaluation(candidate, cr).status === 'to-check'
  );
  const allMandatoryMet = mandatoryPassed === mandatoryTotal && mandatoryTotal > 0;

  const totalActive = mandatoryTotal + prefTotal;
  const scorePct =
    totalActive > 0 ? Math.round(((mandatoryPassed + prefPassed) / totalActive) * 100) : 100;

  if (allMandatoryMet && prefPassed === prefTotal && prefTotal > 0) {
    return {
      label: 'Scelta più completa',
      summary: hasUnverifiedMandatory
        ? 'Copre tutti i requisiti richiesti; resta solo da confermare la data di partenza.'
        : 'Copre tutti i requisiti obbligatori e preferenziali richiesti dall’azienda.',
      tone: 'teal',
      mandatoryPassed,
      mandatoryTotal,
      prefPassed,
      prefTotal,
      scorePct,
    };
  }

  if (allMandatoryMet && !hasUnverifiedMandatory) {
    return {
      label: 'Pronto sui requisiti base',
      summary: 'Tutti gli obbligatori sono già verificati e può partire subito; mancano i titoli extra.',
      tone: 'blue',
      mandatoryPassed,
      mandatoryTotal,
      prefPassed,
      prefTotal,
      scorePct,
    };
  }

  return {
    label: 'Da valutare con riserva',
    summary: 'Ha già l’italiano A2 certificato, ma l’esperienza su acciaio inox va confermata con prova pratica.',
    tone: 'amber',
    mandatoryPassed,
    mandatoryTotal,
    prefPassed,
    prefTotal,
    scorePct,
  };
}

function StatusIcon({ status }: { status: CriterionMatchStatus }) {
  if (status === 'verified') {
    return (
      <span className="w-5 h-5 rounded-full bg-[#E6F3F1] dark:bg-[#0F2E2B] text-[#0B6E66] dark:text-[#5EEAD4] flex items-center justify-center shrink-0">
        <Check className="w-3 h-3" />
      </span>
    );
  }
  if (status === 'to-check') {
    return (
      <span className="w-5 h-5 rounded-full bg-[#FEF3E6] dark:bg-[#2F1E0E] text-[#B54708] dark:text-[#FBBF24] flex items-center justify-center shrink-0">
        <Clock className="w-3 h-3" />
      </span>
    );
  }
  return (
    <span className="w-5 h-5 rounded-full bg-[#FEF2F2] dark:bg-[#2F1515] text-[#B42318] dark:text-[#F87171] flex items-center justify-center shrink-0">
      <X className="w-3 h-3" />
    </span>
  );
}

export function MatchingView({
  criteria,
  candidates,
  excludedCandidates,
  onDecideCandidate,
  onRestoreExcluded,
  onToggleCriterion,
}: MatchingViewProps) {
  const [viewMode, setViewMode] = useState<'cards' | 'compare'>('cards');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'decided'>('all');
  const [howAgentOpen, setHowAgentOpen] = useState(false);
  const [excludedOpen, setExcludedOpen] = useState(false);
  const [criteriaModalOpen, setCriteriaModalOpen] = useState(false);

  // Inline decision confirmation state (no modal covering candidate evidence!)
  const [activeDecision, setActiveDecision] = useState<{
    candidateId: string;
    action: 'proposed' | 'excluded';
  } | null>(null);
  const [decisionReason, setDecisionReason] = useState('');
  const [reasonError, setReasonError] = useState('');

  const activeCriteria = useMemo(() => criteria.filter((c) => c.active), [criteria]);
  const mandatoryCriteria = useMemo(
    () => criteria.filter((c) => c.type === 'mandatory'),
    [criteria]
  );
  const preferentialCriteria = useMemo(
    () => criteria.filter((c) => c.type === 'preferential'),
    [criteria]
  );

  const totalAnalyzed = candidates.length + excludedCandidates.length;
  const proposedCount = candidates.filter((c) => c.decision === 'proposed').length;
  const decidedCount = candidates.filter((c) => c.decision !== 'pending').length;
  const remainingSlots = Math.max(0, 2 - proposedCount);
  const allDecided = candidates.length > 0 && decidedCount === candidates.length;

  const visibleCandidates = useMemo(() => {
    if (statusFilter === 'pending') return candidates.filter((c) => c.decision === 'pending');
    if (statusFilter === 'decided') return candidates.filter((c) => c.decision !== 'pending');
    return candidates;
  }, [candidates, statusFilter]);

  const startInlineDecision = (candidate: MatchingCandidate, action: 'proposed' | 'excluded') => {
    setActiveDecision({ candidateId: candidate.id, action });
    if (action === 'proposed') {
      const defaultReason =
        candidate.id === 'mc_3'
          ? PRESET_PROPOSE_REASONS[2]
          : PRESET_PROPOSE_REASONS[0];
      setDecisionReason(defaultReason);
    } else {
      const defaultReason =
        candidate.id === 'mc_2'
          ? PRESET_EXCLUDE_REASONS[0]
          : candidate.id === 'mc_3'
            ? PRESET_EXCLUDE_REASONS[2]
            : PRESET_EXCLUDE_REASONS[1];
      setDecisionReason(defaultReason);
    }
    setReasonError('');
  };

  const confirmInlineDecision = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDecision) return;
    if (!decisionReason.trim()) {
      setReasonError('Seleziona o scrivi un breve motivo (richiesto per il registro AI Act).');
      return;
    }
    onDecideCandidate(activeDecision.candidateId, activeDecision.action, decisionReason);
    setActiveDecision(null);
    setReasonError('');
  };

  return (
    <div className="space-y-5 pb-12">
      {/* Top Header: Job Position + Clear View Mode Switch */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4F46E5] dark:text-[#818CF8]">
            <Cpu className="w-3.5 h-3.5" />
            <span>Revisione shortlist · Agente Abbinamento</span>
          </div>
          <h1 className="text-[22px] font-display font-semibold tracking-tight text-[#0E1116] dark:text-[#F3F5F8] mt-0.5">
            Saldatore TIG · Meccanica Brianza Srl
          </h1>
          <p className="text-sm text-[#4B5361] dark:text-[#94A3B8] mt-0.5">
            Monza · CCNL metalmeccanico ·{' '}
            {remainingSlots === 0 ? (
              <strong className="font-semibold text-[#0B6E66] dark:text-[#5EEAD4]">
                Fabbisogno completato (3/3 posti coperti).
              </strong>
            ) : remainingSlots === 1 ? (
              <>
                Serve{' '}
                <strong className="font-semibold text-[#0E1116] dark:text-white">
                  1 candidato
                </strong>{' '}
                per completare i 3 posti richiesti (2/3 coperti).
              </>
            ) : (
              <>
                Servono{' '}
                <strong className="font-semibold text-[#0E1116] dark:text-white">
                  {remainingSlots} candidati
                </strong>{' '}
                per completare i 3 posti richiesti (1/3 coperto).
              </>
            )}
          </p>
        </div>

        {/* View Toggle: Guided Cards vs Side-by-Side Matrix */}
        <div className="flex items-center gap-2 shrink-0">
          <div
            role="tablist"
            aria-label="Modalità di visualizzazione abbinamenti"
            className="inline-flex items-center p-1 rounded-xl bg-white dark:bg-[#11151B] border border-[#E5E7EB] dark:border-[#1E2530]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'cards'}
              onClick={() => setViewMode('cards')}
              className={`h-8 px-3 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                viewMode === 'cards'
                  ? 'bg-[#0E1116] text-white dark:bg-[#F3F5F8] dark:text-[#0E1116]'
                  : 'text-[#4B5361] dark:text-[#94A3B8] hover:text-[#0E1116] dark:hover:text-white'
              }`}
            >
              <LayoutList className="w-3.5 h-3.5" />
              <span>Valuta uno per uno</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'compare'}
              onClick={() => setViewMode('compare')}
              className={`h-8 px-3 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                viewMode === 'compare'
                  ? 'bg-[#0E1116] text-white dark:bg-[#F3F5F8] dark:text-[#0E1116]'
                  : 'text-[#4B5361] dark:text-[#94A3B8] hover:text-[#0E1116] dark:hover:text-white'
              }`}
            >
              <Columns3 className="w-3.5 h-3.5" />
              <span>Confronta tutti</span>
            </button>
          </div>
        </div>
      </div>

      {/* Simple 3-Step Visual Funnel Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="bg-white dark:bg-[#11151B] border border-[#E7E8EB] dark:border-[#1E2530] rounded-xl p-4 flex items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-medium text-[#6B7280] dark:text-[#8A94A6]">
              1. Profili analizzati dall’agente
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-mono text-xl font-semibold text-[#0E1116] dark:text-white">
                {totalAnalyzed}
              </span>
              <span className="text-xs text-[#6B7280] dark:text-[#8A94A6]">
                candidati nel database
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setExcludedOpen(true)}
            className="h-8 px-2.5 rounded-lg border border-[#E2E5EB] dark:border-[#242D3B] hover:border-[#0B6E66] text-xs font-medium text-[#4B5361] dark:text-[#CBD5E1] hover:text-[#0B6E66] dark:hover:text-[#5EEAD4] inline-flex items-center gap-1 transition-colors shrink-0"
          >
            <span>{excludedCandidates.length} esclusi</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="bg-white dark:bg-[#11151B] border border-[#E7E8EB] dark:border-[#1E2530] rounded-xl p-4 flex items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-medium text-[#6B7280] dark:text-[#8A94A6]">
              2. Shortlist pronta per te
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-mono text-xl font-semibold text-[#4F46E5] dark:text-[#818CF8]">
                {candidates.length}
              </span>
              <span className="text-xs text-[#6B7280] dark:text-[#8A94A6]">
                ordinati per prove oggettive
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setCriteriaModalOpen(true)}
            className="h-8 px-2.5 rounded-lg border border-[#E2E5EB] dark:border-[#242D3B] hover:border-[#4F46E5] text-xs font-medium text-[#4B5361] dark:text-[#CBD5E1] inline-flex items-center gap-1.5 transition-colors shrink-0"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#818CF8]" />
            <span>{activeCriteria.length} criteri</span>
          </button>
        </div>

        <div
          className={`rounded-xl p-4 border flex items-center justify-between gap-3 transition-colors ${
            allDecided
              ? 'bg-[#E8F6EE]/70 dark:bg-[#0D271C] border-[#B7E4C7] dark:border-[#1E4D35]'
              : 'bg-white dark:bg-[#11151B] border-[#E7E8EB] dark:border-[#1E2530]'
          }`}
        >
          <div>
            <div className="text-[11px] font-medium text-[#6B7280] dark:text-[#8A94A6]">
              3. Le tue decisioni
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-mono text-xl font-semibold text-[#0B6E66] dark:text-[#5EEAD4]">
                {decidedCount}/{candidates.length}
              </span>
              <span className="text-xs text-[#4B5361] dark:text-[#94A3B8]">
                {proposedCount === 1
                  ? '1 proposto all’azienda'
                  : `${proposedCount} proposti all’azienda`}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0" aria-hidden="true">
            {candidates.map((c) => (
              <span
                key={c.id}
                className={`w-4 h-2 rounded-full transition-colors ${
                  c.decision === 'proposed'
                    ? 'bg-[#0B6E66] dark:bg-[#14B8A6]'
                    : c.decision === 'excluded'
                      ? 'bg-[#B42318] dark:bg-[#F87171]'
                      : 'bg-[#E5E7EB] dark:bg-[#252D3A]'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Compact, Calm AI Act Transparency Bar */}
      <div className="rounded-xl px-4 py-2.5 bg-[#FAFBFD] dark:bg-[#11151B] border border-[#E7E8EB] dark:border-[#1E2530] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
        <div className="flex items-start sm:items-center gap-2.5 text-[#4B5361] dark:text-[#94A3B8]">
          <ShieldCheck className="w-4 h-4 text-[#B54708] dark:text-[#FBBF24] shrink-0 mt-0.5 sm:mt-0" />
          <span>
            <strong className="font-semibold text-[#0E1116] dark:text-white">
              Decidi sempre tu (AI Act):
            </strong>{' '}
            l’agente confronta solo documenti e prove di lavoro — mai età, genere, foto o origine. Ogni scelta salva il motivo nel registro.
          </span>
        </div>
        <button
          type="button"
          onClick={() => setHowAgentOpen(true)}
          className="text-xs font-medium text-[#0B6E66] dark:text-[#5EEAD4] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
        >
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Come ordina l’agente</span>
        </button>
      </div>

      {/* Completion Banner when all shortlisted candidates are decided */}
      <AnimatePresence>
        {allDecided && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, height: 0 }}
            className="rounded-xl p-4 bg-[#E8F6EE]/80 dark:bg-[#0E281C] border border-[#B7E4C7] dark:border-[#1E4D35] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start sm:items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#067647] dark:text-[#34D399] shrink-0 mt-0.5 sm:mt-0" />
              <div className="text-xs">
                <div className="font-semibold text-[#067647] dark:text-[#6EE7B7]">
                  Revisione shortlist completata · {proposedCount} candidati pronti per Meccanica Brianza Srl
                </div>
                <div className="text-[#065F46] dark:text-[#A7F3D0] mt-0.5">
                  Tutte le decisioni e le motivazioni sono salvate nel registro AI Act. Puoi sempre rivedere una scelta qui sotto.
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =====================================================================
          MODE A: SIDE-BY-SIDE COMPARISON MATRIX ("Confronta tutti")
         ===================================================================== */}
      {viewMode === 'compare' && (
        <section className="bg-white dark:bg-[#11151B] border border-[#E7E8EB] dark:border-[#1E2530] rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#ECEDF0] dark:border-[#1E2530] flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[15px] font-display font-semibold text-[#0E1116] dark:text-white">
                Confronto diretto sui {activeCriteria.length} criteri attivi
              </h2>
              <p className="text-xs text-[#6B7280] dark:text-[#8A94A6] mt-0.5">
                Verde = prova verificata · Ambra = da confermare · Rosso = requisito mancante.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCriteriaModalOpen(true)}
              className="h-8 px-3 rounded-lg border border-[#D5D8DD] dark:border-[#2A3443] text-xs font-medium text-[#374151] dark:text-[#CBD5E1] hover:bg-[#F5F6F8] dark:hover:bg-[#1E2530] inline-flex items-center gap-1.5"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Attiva / disattiva criteri</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[760px]">
              <thead>
                <tr className="border-b border-[#ECEDF0] dark:border-[#1E2530] bg-[#FAFBFD] dark:bg-[#0E131A]">
                  <th className="py-3.5 px-4 text-xs font-medium text-[#6B7280] dark:text-[#8A94A6] w-[26%]">
                    Requisito azienda
                  </th>
                  {candidates.map((cand, idx) => {
                    const verdict = getCandidateVerdict(cand, activeCriteria);
                    return (
                      <th key={cand.id} className="py-3.5 px-4 align-top">
                        <div className="flex items-center gap-2.5">
                          <AvatarBadge initials={cand.initials} tint={cand.avatarTint} size="sm" />
                          <div className="min-w-0">
                            <div className="text-xs font-display font-semibold text-[#0E1116] dark:text-white truncate">
                              #{idx + 1} {cand.name}
                            </div>
                            <div className="text-[11px] font-normal text-[#6B7280] dark:text-[#8A94A6]">
                              {cand.city} · {verdict.label}
                            </div>
                          </div>
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F2F5] dark:divide-[#1A202B] text-xs">
                {activeCriteria.map((cr) => (
                  <tr key={cr.id} className="hover:bg-[#FAFBFD] dark:hover:bg-[#151B23]">
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-[#0E1116] dark:text-[#F3F5F8]">{cr.label}</div>
                      <div className="text-[11px] text-[#6B7280] dark:text-[#8A94A6] mt-0.5">
                        {cr.type === 'mandatory' ? 'Obbligatorio' : 'Preferenziale (extra)'}
                      </div>
                    </td>
                    {candidates.map((cand) => {
                      const ev = getCriterionEvaluation(cand, cr);
                      return (
                        <td key={cand.id} className="py-3.5 px-4">
                          <div className="flex items-start gap-2">
                            <StatusIcon status={ev.status} />
                            <span
                              className={`leading-snug ${
                                ev.status === 'verified'
                                  ? 'text-[#0E1116] dark:text-[#E2E8F0] font-medium'
                                  : ev.status === 'to-check'
                                    ? 'text-[#92400E] dark:text-[#FCD34D]'
                                    : 'text-[#6B7280] dark:text-[#8A94A6]'
                              }`}
                            >
                              {ev.shortNote}
                            </span>
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}

                {/* Decision Action Row */}
                <tr className="bg-[#FAFBFD] dark:bg-[#0E131A]">
                  <td className="py-4 px-4 text-xs font-semibold text-[#0E1116] dark:text-white">
                    La tua scelta
                  </td>
                  {candidates.map((cand) => (
                    <td key={cand.id} className="py-4 px-4">
                      {cand.decision === 'pending' ? (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setViewMode('cards');
                              startInlineDecision(cand, 'proposed');
                            }}
                            className="h-8 px-3 rounded-lg bg-[#0B6E66] hover:bg-[#08564F] text-white text-xs font-medium transition-colors"
                          >
                            Proponi
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setViewMode('cards');
                              startInlineDecision(cand, 'excluded');
                            }}
                            className="h-8 px-2.5 rounded-lg border border-[#D5D8DD] dark:border-[#2A3443] bg-white dark:bg-[#161C24] text-xs font-medium text-[#4B5361] dark:text-[#CBD5E1]"
                          >
                            Escludi
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-1">
                          <div
                            className={`text-xs font-semibold ${
                              cand.decision === 'proposed'
                                ? 'text-[#067647] dark:text-[#34D399]'
                                : 'text-[#B42318] dark:text-[#F87171]'
                            }`}
                          >
                            {cand.decision === 'proposed' ? 'Proposto all’azienda' : 'Escluso'}
                          </div>
                          <button
                            type="button"
                            onClick={() => onDecideCandidate(cand.id, 'pending')}
                            className="text-[11px] text-[#6B7280] hover:text-[#0E1116] dark:hover:text-white underline"
                          >
                            Cambia scelta
                          </button>
                        </div>
                      )}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* =====================================================================
          MODE B: GUIDED CANDIDATE CARDS ("Valuta uno per uno")
         ===================================================================== */}
      {viewMode === 'cards' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Left 4 columns: Interactive Criteria Controls & Excluded Drawer Trigger */}
          <div className="xl:col-span-4 space-y-4">
            <section className="bg-white dark:bg-[#11151B] border border-[#E7E8EB] dark:border-[#1E2530] rounded-xl p-4 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-[14px] font-display font-semibold text-[#0E1116] dark:text-[#F3F5F8]">
                    Cosa cerca l’azienda
                  </h2>
                  <p className="text-[11px] text-[#6B7280] dark:text-[#8A94A6] mt-0.5">
                    Spunta o rimuovi un criterio per aggiornare i punteggi in diretta.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <div className="text-[11px] font-semibold text-[#0B6E66] dark:text-[#5EEAD4] mb-2">
                    Obbligatori (indispensabili)
                  </div>
                  <div className="space-y-1.5">
                    {mandatoryCriteria.map((cr) => (
                      <label
                        key={cr.id}
                        className="flex items-start gap-2.5 p-2 rounded-lg hover:bg-[#F7F8FA] dark:hover:bg-[#161C25] cursor-pointer text-xs transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={cr.active}
                          onChange={() => onToggleCriterion(cr.id)}
                          className="mt-0.5 w-3.5 h-3.5 rounded accent-[#0B6E66] dark:accent-[#14B8A6] focus:ring-[#0B6E66] cursor-pointer"
                        />
                        <span
                          className={
                            cr.active
                              ? 'text-[#0E1116] dark:text-[#E2E8F0] font-medium'
                              : 'text-[#9CA3AF] line-through'
                          }
                        >
                          {cr.label}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-[#F1F2F5] dark:border-[#1A202B]">
                  <div className="text-[11px] font-semibold text-[#6B7280] dark:text-[#8A94A6] mb-2">
                    Preferenziali (punti in più)
                  </div>
                  <div className="space-y-1.5">
                    {preferentialCriteria.map((cr) => (
                      <label
                        key={cr.id}
                        className="flex items-start gap-2.5 p-2 rounded-lg hover:bg-[#F7F8FA] dark:hover:bg-[#161C25] cursor-pointer text-xs transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={cr.active}
                          onChange={() => onToggleCriterion(cr.id)}
                          className="mt-0.5 w-3.5 h-3.5 rounded accent-[#0B6E66] dark:accent-[#14B8A6] focus:ring-[#0B6E66] cursor-pointer"
                        />
                        <span
                          className={
                            cr.active
                              ? 'text-[#374151] dark:text-[#CBD5E1]'
                              : 'text-[#9CA3AF] line-through'
                          }
                        >
                          {cr.label}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-[#ECEDF0] dark:border-[#1E2530] flex items-start gap-2 text-[11px] text-[#6B7280] dark:text-[#8A94A6] leading-relaxed">
                <EyeOff className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>
                  <strong className="font-medium text-[#374151] dark:text-[#CBD5E1]">
                    Esclusi dal calcolo:
                  </strong>{' '}
                  età, genere, foto, voce, religione e stato civile.
                </span>
              </div>
            </section>

            {/* Excluded Candidates Card */}
            <section className="bg-white dark:bg-[#11151B] border border-[#E7E8EB] dark:border-[#1E2530] rounded-xl p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-[14px] font-display font-semibold text-[#0E1116] dark:text-[#F3F5F8]">
                  Altri profili esclusi
                </h2>
                <span className="font-mono text-xs font-semibold text-[#6B7280] dark:text-[#8A94A6]">
                  {excludedCandidates.length}
                </span>
              </div>
              <p className="text-xs text-[#6B7280] dark:text-[#8A94A6] leading-relaxed">
                Non soddisfano un requisito obbligatorio. Puoi comunque leggere il motivo esatto e riportare chi vuoi in shortlist.
              </p>
              <button
                type="button"
                onClick={() => setExcludedOpen(true)}
                className="text-xs font-medium text-[#0B6E66] dark:text-[#5EEAD4] hover:underline inline-flex items-center gap-1"
              >
                <span>Apri elenco e motivi ({excludedCandidates.length})</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </section>
          </div>

          {/* Right 8 columns: Clean, Immediately Readable Shortlist Cards */}
          <div className="xl:col-span-8 space-y-4">
            {/* Simple Status Filter */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {(
                  [
                    { id: 'all', label: `Tutti (${candidates.length})` },
                    { id: 'pending', label: `Da decidere (${candidates.length - decidedCount})` },
                    { id: 'decided', label: `Decisi (${decidedCount})` },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setStatusFilter(f.id)}
                    className={`h-8 px-3 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      statusFilter === f.id
                        ? 'bg-[#0E1116] text-white dark:bg-[#F3F5F8] dark:text-[#0E1116]'
                        : 'bg-white dark:bg-[#11151B] border border-[#E5E7EB] dark:border-[#1E2530] text-[#4B5361] dark:text-[#94A3B8]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <span className="text-[11px] text-[#6B7280] dark:text-[#8A94A6]">
                Ordinati dal più completo al profilo con riserva
              </span>
            </div>

            {visibleCandidates.length === 0 ? (
              <div className="bg-white dark:bg-[#11151B] border border-[#E7E8EB] dark:border-[#1E2530] rounded-xl p-10 text-center space-y-2">
                <div className="text-sm font-display font-semibold text-[#0E1116] dark:text-white">
                  Nessun candidato in questo filtro
                </div>
                <p className="text-xs text-[#6B7280] dark:text-[#8A94A6]">
                  Seleziona «Tutti» per rivedere l’intera shortlist.
                </p>
              </div>
            ) : (
              visibleCandidates.map((cand) => {
                const rank = candidates.findIndex((c) => c.id === cand.id) + 1;
                const verdict = getCandidateVerdict(cand, activeCriteria);
                const isProposed = cand.decision === 'proposed';
                const isExcluded = cand.decision === 'excluded';
                const isConfirmingHere = activeDecision?.candidateId === cand.id;

                return (
                  <motion.article
                    key={cand.id}
                    layout
                    className={`bg-white dark:bg-[#11151B] border rounded-xl overflow-hidden transition-colors ${
                      isProposed
                        ? 'border-[#0B6E66] dark:border-[#14B8A6] ring-1 ring-[#0B6E66]/15'
                        : isExcluded
                          ? 'border-[#E7E8EB] dark:border-[#1E2530] opacity-75'
                          : 'border-[#E7E8EB] dark:border-[#1E2530]'
                    }`}
                  >
                    {/* Card Header: Rank + Name + Human-Readable Verdict + Score */}
                    <div className="px-5 py-4 border-b border-[#F1F2F5] dark:border-[#1A202B] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="relative">
                          <AvatarBadge initials={cand.initials} tint={cand.avatarTint} size="md" />
                          <span className="absolute -top-1.5 -left-1.5 w-5 h-5 rounded-md bg-[#0E1116] dark:bg-white text-white dark:text-[#0E1116] font-mono text-[10px] font-bold flex items-center justify-center shadow-2xs">
                            #{rank}
                          </span>
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-[16px] font-display font-semibold text-[#0E1116] dark:text-[#F3F5F8]">
                              {cand.name}
                            </h3>
                            <span
                              className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                                verdict.tone === 'teal'
                                  ? 'bg-[#E6F3F1] text-[#0B6E66] dark:bg-[#0F2E2B] dark:text-[#5EEAD4]'
                                  : verdict.tone === 'blue'
                                    ? 'bg-[#EAF2FE] text-[#1D4ED8] dark:bg-[#13223D] dark:text-[#93C5FD]'
                                    : 'bg-[#FEF3E6] text-[#B54708] dark:bg-[#2F1E0E] dark:text-[#FBBF24]'
                              }`}
                            >
                              {verdict.label}
                            </span>
                          </div>
                          <div className="text-xs text-[#6B7280] dark:text-[#8A94A6] mt-0.5">
                            {cand.city} · {cand.availability}
                          </div>
                        </div>
                      </div>

                      {/* Clear Numeric Match Readout */}
                      <div className="flex items-center gap-4 shrink-0 sm:text-right">
                        <div>
                          <div className="text-[11px] text-[#6B7280] dark:text-[#8A94A6]">
                            Obbligatori
                          </div>
                          <div className="font-mono text-sm font-semibold text-[#0E1116] dark:text-white">
                            {verdict.mandatoryPassed}/{verdict.mandatoryTotal}
                          </div>
                        </div>
                        <div className="h-7 w-px bg-[#ECEDF0] dark:bg-[#1E2530]" />
                        <div>
                          <div className="text-[11px] text-[#6B7280] dark:text-[#8A94A6]">
                            Extra
                          </div>
                          <div className="font-mono text-sm font-semibold text-[#0E1116] dark:text-white">
                            {verdict.prefPassed}/{verdict.prefTotal}
                          </div>
                        </div>
                        <div className="h-7 w-px bg-[#ECEDF0] dark:bg-[#1E2530]" />
                        <div>
                          <div className="text-[11px] text-[#6B7280] dark:text-[#8A94A6]">
                            Copertura
                          </div>
                          <div
                            className={`font-mono text-sm font-semibold ${
                              verdict.scorePct >= 80
                                ? 'text-[#0B6E66] dark:text-[#5EEAD4]'
                                : 'text-[#B54708] dark:text-[#FBBF24]'
                            }`}
                          >
                            {verdict.scorePct}%
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Plain-Italian 1-line synthesis */}
                    <div className="px-5 pt-3.5 pb-1">
                      <p className="text-xs text-[#374151] dark:text-[#CBD5E1] leading-relaxed">
                        <strong className="font-semibold text-[#0E1116] dark:text-white">
                          In sintesi:
                        </strong>{' '}
                        {verdict.summary}
                      </p>
                    </div>

                    {/* At-a-glance Criteria Checklist Grid */}
                    <div className="px-5 py-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {activeCriteria.map((cr) => {
                          const ev = getCriterionEvaluation(cand, cr);
                          return (
                            <div
                              key={cr.id}
                              className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[#F9FAFB] dark:bg-[#151B24] border border-[#ECEDF0] dark:border-[#1E2530]"
                            >
                              <StatusIcon status={ev.status} />
                              <div className="min-w-0">
                                <div className="text-xs font-medium text-[#0E1116] dark:text-[#F3F5F8] leading-snug">
                                  {cr.label}
                                </div>
                                <div
                                  className={`text-[11px] mt-0.5 ${
                                    ev.status === 'verified'
                                      ? 'text-[#067647] dark:text-[#6EE7B7]'
                                      : ev.status === 'to-check'
                                        ? 'text-[#B54708] dark:text-[#FBBF24]'
                                        : 'text-[#6B7280] dark:text-[#8A94A6]'
                                  }`}
                                >
                                  {ev.shortNote}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Points to Watch (only if gaps exist) */}
                    {cand.gaps.length > 0 && (
                      <div className="px-5 pb-3.5">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#92400E] dark:text-[#FCD34D] bg-[#FFFBF2] dark:bg-[#241B0D] border border-[#F5DFB0] dark:border-[#4A3617] rounded-lg px-3 py-2">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span className="font-semibold">Da notare:</span>
                          <span>{cand.gaps.join(' · ')}</span>
                        </div>
                      </div>
                    )}

                    {/* Decision Footer with Inline Reason Capture */}
                    <div className="px-5 py-3.5 bg-[#FAFBFD] dark:bg-[#0E1218] border-t border-[#ECEDF0] dark:border-[#1E2530]">
                      {cand.decision !== 'pending' ? (
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="text-xs space-y-0.5">
                            <div
                              className={`font-semibold inline-flex items-center gap-1.5 ${
                                isProposed
                                  ? 'text-[#067647] dark:text-[#34D399]'
                                  : 'text-[#B42318] dark:text-[#F87171]'
                              }`}
                            >
                              {isProposed ? (
                                <CheckCircle2 className="w-4 h-4" />
                              ) : (
                                <X className="w-4 h-4" />
                              )}
                              <span>
                                {isProposed
                                  ? 'Proposto a Meccanica Brianza Srl'
                                  : 'Escluso dalla shortlist'}
                              </span>
                              <span className="font-mono font-normal text-[#6B7280] ml-1">
                                · {cand.decidedAt}
                              </span>
                            </div>
                            <div className="text-[11px] text-[#6B7280] dark:text-[#8A94A6]">
                              Motivo salvato: {cand.decisionReason}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onDecideCandidate(cand.id, 'pending')}
                            className="h-8 px-3 rounded-lg border border-[#D5D8DD] dark:border-[#2A3443] text-xs font-medium text-[#4B5361] dark:text-[#CBD5E1] hover:bg-[#F3F4F6] dark:hover:bg-[#1E2530] inline-flex items-center gap-1.5"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Cambia scelta</span>
                          </button>
                        </div>
                      ) : isConfirmingHere && activeDecision ? (
                        <motion.form
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          onSubmit={confirmInlineDecision}
                          className="space-y-3"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[#0E1116] dark:text-white">
                              {activeDecision.action === 'proposed'
                                ? `Scegli il motivo per proporre ${cand.name}:`
                                : `Scegli il motivo per non proporre ${cand.name}:`}
                            </span>
                            <button
                              type="button"
                              onClick={() => setActiveDecision(null)}
                              className="text-xs text-[#6B7280] hover:text-[#0E1116] dark:hover:text-white"
                            >
                              Annulla
                            </button>
                          </div>

                          <div className="flex flex-wrap gap-1.5">
                            {(activeDecision.action === 'proposed'
                              ? PRESET_PROPOSE_REASONS
                              : PRESET_EXCLUDE_REASONS
                            ).map((preset) => (
                              <button
                                key={preset}
                                type="button"
                                onClick={() => {
                                  setDecisionReason(preset);
                                  setReasonError('');
                                }}
                                className={`px-2.5 py-1.5 rounded-lg border text-xs transition-colors text-left ${
                                  decisionReason === preset
                                    ? 'bg-[#E6F3F1] border-[#0B6E66] text-[#0B6E66] dark:bg-[#0F2E2B] dark:border-[#14B8A6] dark:text-[#5EEAD4] font-medium'
                                    : 'bg-white dark:bg-[#151B24] border-[#E2E5EB] dark:border-[#242D3B] text-[#4B5361] dark:text-[#CBD5E1]'
                                }`}
                              >
                                {preset}
                              </button>
                            ))}
                          </div>

                          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                            <input
                              type="text"
                              value={decisionReason}
                              onChange={(e) => {
                                setDecisionReason(e.target.value);
                                setReasonError('');
                              }}
                              aria-label="Motivo della decisione"
                              placeholder="Oppure scrivi una breve nota…"
                              className="flex-1 h-9 px-3 rounded-lg bg-white dark:bg-[#11151B] border border-[#D5D8DD] dark:border-[#2A3443] text-xs text-[#0E1116] dark:text-white focus:outline-none focus:border-[#0B6E66]"
                            />
                            <button
                              type="submit"
                              className={`h-9 px-4 rounded-lg text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                                activeDecision.action === 'proposed'
                                  ? 'bg-[#0B6E66] hover:bg-[#08564F]'
                                  : 'bg-[#B42318] hover:bg-[#991B1B]'
                              }`}
                            >
                              {activeDecision.action === 'proposed'
                                ? 'Conferma e proponi'
                                : 'Conferma esclusione'}
                            </button>
                          </div>

                          {reasonError && (
                            <div className="text-xs text-[#B42318] dark:text-[#F87171]">
                              {reasonError}
                            </div>
                          )}
                        </motion.form>
                      ) : (
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <span className="text-xs text-[#6B7280] dark:text-[#8A94A6]">
                            In attesa della tua decisione
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => startInlineDecision(cand, 'excluded')}
                              className="h-8.5 px-3.5 rounded-lg border border-[#D5D8DD] dark:border-[#2A3443] bg-white dark:bg-[#161C24] hover:bg-[#F5F6F8] dark:hover:bg-[#1E2632] text-xs font-medium text-[#374151] dark:text-[#CBD5E1] transition-colors whitespace-nowrap"
                            >
                              Non proporre
                            </button>
                            <button
                              type="button"
                              onClick={() => startInlineDecision(cand, 'proposed')}
                              className="h-8.5 px-4 rounded-lg bg-[#0B6E66] hover:bg-[#08564F] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Proponi all’azienda</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.article>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* How Agent Decides Modal */}
      <ModalDialog
        open={howAgentOpen}
        onClose={() => setHowAgentOpen(false)}
        title="Come ordina i candidati l’Agente Abbinamento"
        subtitle="Trasparenza algoritmica · Regolamento UE AI Act (Allegato III — selezione del personale)"
      >
        <div className="space-y-3 text-xs text-[#374151] dark:text-[#CBD5E1] leading-relaxed">
          <p>
            L’agente confronta esclusivamente i criteri lavorativi oggettivi concordati con Meccanica Brianza Srl (versione <span className="font-mono">criteri v3</span>) con le prove presenti nel fascicolo di ciascun candidato: attestati verificati, prove pratiche video, certificati linguistici e disponibilità.
          </p>
          <p>
            Nessun punteggio opaco: ogni requisito mostra esattamente se è <strong className="text-[#067647] dark:text-[#34D399]">verificato</strong>, <strong className="text-[#B54708] dark:text-[#FBBF24]">da confermare</strong> o <strong className="text-[#B42318] dark:text-[#F87171]">mancante</strong>.
          </p>
          <div className="p-3 rounded-lg bg-[#F7F8FA] dark:bg-[#151B24] border border-[#E7E8EB] dark:border-[#1E2530]">
            <strong className="text-[#0E1116] dark:text-white">Attributi esclusi a livello di modello:</strong>{' '}
            età, genere, religione, stato civile, immagini del volto, voce, origine regionale e nazionalità.
          </div>
        </div>
      </ModalDialog>

      {/* Excluded Candidates Modal */}
      <ModalDialog
        open={excludedOpen}
        onClose={() => setExcludedOpen(false)}
        title={`Profili non proposti (${excludedCandidates.length})`}
        subtitle="Ognuno indica quale requisito obbligatorio manca. Puoi riportare chi vuoi nella shortlist."
        maxWidth="max-w-2xl"
      >
        <div className="divide-y divide-[#F1F2F5] dark:divide-[#1A202B]">
          {excludedCandidates.map((ex) => (
            <div key={ex.id} className="py-3 flex items-center justify-between gap-4">
              <div className="flex items-start gap-3 min-w-0">
                <AvatarBadge initials={ex.initials} tint="slate" size="sm" />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#0E1116] dark:text-white">
                    {ex.name}{' '}
                    <span className="font-normal text-[#6B7280]">
                      · {ex.city} · {ex.experienceYears} anni esp.
                    </span>
                  </div>
                  <div className="text-xs text-[#4B5361] dark:text-[#94A3B8] mt-0.5">
                    {ex.reason}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onRestoreExcluded(ex.id)}
                className="h-8 px-3 rounded-lg border border-[#D5D8DD] dark:border-[#2A3443] hover:bg-[#E6F3F1] hover:border-[#0B6E66] hover:text-[#0B6E66] dark:hover:bg-[#0F2E2B] dark:hover:text-[#5EEAD4] text-xs font-medium text-[#374151] dark:text-[#CBD5E1] inline-flex items-center gap-1.5 shrink-0 transition-colors"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Riporta in shortlist</span>
              </button>
            </div>
          ))}
        </div>
      </ModalDialog>

      {/* Edit Criteria Modal (used from Compare view & Funnel card) */}
      <ModalDialog
        open={criteriaModalOpen}
        onClose={() => setCriteriaModalOpen(false)}
        title="Attiva o disattiva criteri"
        subtitle="Le modifiche aggiornano in tempo reale la copertura dei candidati."
      >
        <div className="space-y-2.5">
          {criteria.map((cr) => (
            <label
              key={cr.id}
              className="flex items-center justify-between p-3 rounded-lg border border-[#E7E8EB] dark:border-[#1E2530] cursor-pointer hover:bg-[#F8F9FA] dark:hover:bg-[#171D26]"
            >
              <div>
                <div className="text-xs font-medium text-[#0E1116] dark:text-white">{cr.label}</div>
                <div className="text-[11px] text-[#6B7280]">
                  {cr.type === 'mandatory' ? 'Obbligatorio' : 'Preferenziale'}
                </div>
              </div>
              <input
                type="checkbox"
                checked={cr.active}
                onChange={() => onToggleCriterion(cr.id)}
                className="w-4 h-4 rounded accent-[#0B6E66] dark:accent-[#14B8A6] focus:ring-[#0B6E66] cursor-pointer"
              />
            </label>
          ))}
        </div>
      </ModalDialog>
    </div>
  );
}
