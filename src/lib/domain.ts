import type {
  ArchiveCategory,
  ArchiveFile,
  CaseChannelType,
  CaseRecord,
  DemoState,
  ExternalCandidateRecord,
  ShareLinkPackage,
} from '../types';

export type CaseFilterTab = 'all' | 'delayed' | 'quote' | 'art23' | 'precomp2027';

export interface DashboardMetrics {
  activeCases: number;
  expiringWithin7Days: number;
  missingDocuments: number;
  pendingProposals: number;
  unprecompiled2027: number;
}

export function filterCases(
  cases: CaseRecord[],
  tab: CaseFilterTab,
  query: string
): CaseRecord[] {
  const normalized = query.trim().toLowerCase();
  return cases.filter((c) => {
    if (tab === 'delayed' && !c.isDelayed) return false;
    if (tab === 'quote' && c.channelType !== 'quote' && c.channelType !== 'stagionale') return false;
    if (tab === 'art23' && c.channelType !== 'art23') return false;
    if (tab === 'precomp2027' && !c.needsPrecompilation2027) return false;

    if (!normalized) return true;
    const haystack = [
      c.candidateName,
      c.role,
      c.company,
      c.id,
      c.channelLabel,
      c.stageName,
      c.nextDeadlineLabel,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalized);
  });
}

export function computeDashboardMetrics(state: DemoState): DashboardMetrics {
  const pendingProposals = state.proposals.filter((p) => p.status === 'pending').length;
  const extraCases = Math.max(0, state.cases.length - 7);
  const activeCases = state.totalActiveCasesBase + extraCases;

  const youssef = state.cases.find((c) => c.id === 'pr_7Hk2Qm');
  const youssefMissingOrRenew = youssef
    ? youssef.documents.filter((d) => d.status === 'Mancante' || d.status === 'Da rinnovare').length
    : 2;

  const missingDocuments = Math.max(0, state.missingDocumentsBaseOffset + youssefMissingOrRenew);
  const delayedCount = state.cases.filter((c) => c.isDelayed).length;
  const expiringWithin7Days = Math.max(delayedCount, 3 + delayedCount); // starts at 6 with 3 delayed
  const unprecompiled2027 = state.cases.filter((c) => c.needsPrecompilation2027).length;

  return {
    activeCases,
    expiringWithin7Days,
    missingDocuments,
    pendingProposals,
    unprecompiled2027,
  };
}

export function resolveProposal(
  state: DemoState,
  proposalId: string,
  action: 'approved' | 'discarded',
  editedProposalText?: string
): DemoState {
  const target = state.proposals.find((p) => p.id === proposalId);
  if (!target || target.status !== 'pending') return state;

  const finalProposalText = editedProposalText?.trim() || target.proposalText;
  const updatedProposals = state.proposals.map((p) =>
    p.id === proposalId ? { ...p, status: action, proposalText: finalProposalText } : p
  );

  let updatedCases = state.cases;
  let updatedThreads = state.whatsappThreads;

  if (action === 'approved' && target.targetId) {
    updatedCases = state.cases.map((c) => {
      if (c.id !== target.targetId) return c;
      const newEntry = {
        id: `log_${Date.now()}_${proposalId}`,
        actorType: 'AGENTE' as const,
        actorName: `Agente ${target.agent}`,
        timestamp: 'adesso',
        message: `Approvato da Giulia R.: ${finalProposalText}`,
      };
      const updatedDocs =
        proposalId === 'prop_4'
          ? c.documents.map((d) =>
              d.name.toLowerCase().includes('casellario')
                ? { ...d, status: 'Caricata' as const, sourceNote: 'Confermato da WhatsApp · Giulia R.' }
                : d
            )
          : c.documents;

      return {
        ...c,
        documents: updatedDocs,
        isDelayed: proposalId === 'prop_4' ? false : c.isDelayed,
        activityLog: [newEntry, ...c.activityLog],
      };
    });

    if (proposalId === 'prop_1') {
      updatedThreads = state.whatsappThreads.map((t) => {
        if (t.id !== 'wa_youssef') return t;
        return {
          ...t,
          messages: t.messages.map((m) =>
            m.sender === 'agent-draft'
              ? { ...m, sender: 'agency' as const, approved: true, timestamp: 'inviato adesso' }
              : m
          ),
        };
      });
    }
  }

  if (action === 'approved' && proposalId.startsWith('prop_ext_')) {
    const extCand = state.externalCandidates.find((c) => c.id === target.refCode);
    if (extCand) {
      const threadId = `wa_${extCand.id}`;
      const exists = updatedThreads.some((t) => t.id === threadId);
      if (!exists) {
        const welcomeThread = {
          id: threadId,
          candidateId: extCand.id,
          caseId: extCand.linkedCaseId ?? extCand.id,
          candidateName: extCand.fullName,
          initials: extCand.initials,
          role: extCand.role,
          phoneMasked: extCand.phone,
          languageLabel: `${extCand.languages.slice(0, 2).join(' · ') || 'FR · darija'} · traduzione automatica`,
          unreadCount: 0,
          messages: [
            {
              id: `wa_ext_msg_${Date.now()}`,
              sender: 'agency' as const,
              text: `Bonjour ${extCand.fullName.split(' ')[0]}, merci pour votre candidature (${extCand.role}). Pourriez-vous nous envoyer une photo de votre passeport et une courte vidéo de démonstration ?`,
              translationIt: `Approvato da Giulia R. · ${finalProposalText}`,
              timestamp: 'inviato adesso',
              approved: true,
            },
          ],
        };
        updatedThreads = [welcomeThread, ...updatedThreads];
      }
    }
  }

  return {
    ...state,
    proposals: updatedProposals,
    cases: updatedCases,
    whatsappThreads: updatedThreads,
  };
}

export function batchApproveProposals(state: DemoState, proposalIds: string[]): DemoState {
  return proposalIds.reduce(
    (acc, id) => resolveProposal(acc, id, 'approved'),
    state
  );
}

export function confirmPassportField(
  state: DemoState,
  caseId: string,
  fieldKey: CaseRecord['passportFields'][number]['key']
): DemoState {
  return {
    ...state,
    cases: state.cases.map((c) => {
      if (c.id !== caseId) return c;
      const field = c.passportFields.find((f) => f.key === fieldKey);
      if (!field || field.confirmed) return c;
      return {
        ...c,
        passportFields: c.passportFields.map((f) =>
          f.key === fieldKey ? { ...f, confirmed: true } : f
        ),
        activityLog: [
          {
            id: `log_mrz_${fieldKey}_${Date.now()}`,
            actorType: 'PERSONA',
            actorName: 'Giulia R.',
            timestamp: 'adesso',
            message: `Confermato campo passaporto ${field.label}: ${field.value}.`,
          },
          ...c.activityLog,
        ],
      };
    }),
  };
}

export function toggleRevealPassportNumber(state: DemoState, caseId: string): DemoState {
  return {
    ...state,
    cases: state.cases.map((c) => {
      if (c.id !== caseId) return c;
      const nextRevealed = !c.passportNumberRevealed;
      return {
        ...c,
        passportNumberRevealed: nextRevealed,
        activityLog: nextRevealed
          ? [
              {
                id: `log_reveal_${Date.now()}`,
                actorType: 'SISTEMA',
                actorName: 'Audit sicurezza',
                timestamp: 'adesso',
                message: 'Giulia R. ha visualizzato il numero passaporto in chiaro (registrato ai fini GDPR).',
              },
              ...c.activityLog,
            ]
          : c.activityLog,
      };
    }),
  };
}

export function sendPecSollecito(state: DemoState, caseId: string, customText?: string): DemoState {
  return {
    ...state,
    cases: state.cases.map((c) => {
      if (c.id !== caseId) return c;
      return {
        ...c,
        pecReminderSent: true,
        pecDraftText: customText ?? c.pecDraftText,
        activityLog: [
          {
            id: `log_pec_${Date.now()}`,
            actorType: 'PERSONA',
            actorName: 'Giulia R.',
            timestamp: 'adesso',
            message: 'Inviato sollecito PEC allo Sportello Unico di Monza (bozza preparata da Agente Scadenze).',
          },
          ...c.activityLog,
        ],
      };
    }),
  };
}

export function registerCaseOutcome(
  state: DemoState,
  caseId: string,
  nextStage: number,
  note: string
): DemoState {
  const clamped = Math.max(1, Math.min(7, nextStage));
  return {
    ...state,
    cases: state.cases.map((c) => {
      if (c.id !== caseId) return c;
      const targetStageObj = c.stages.find((s) => s.step === clamped);
      return {
        ...c,
        currentStage: clamped,
        stageName: targetStageObj?.label ?? c.stageName,
        isDelayed: clamped > 4 ? false : c.isDelayed,
        nextDeadlineLabel: clamped === 5 ? 'Consolato Casablanca' : clamped === 6 ? 'Volo da prenotare' : c.nextDeadlineLabel,
        deadlineTone: clamped > 4 ? 'success' : c.deadlineTone,
        activityLog: [
          {
            id: `log_stage_${Date.now()}`,
            actorType: 'PERSONA',
            actorName: 'Giulia R.',
            timestamp: 'adesso',
            message: `Esito registrato — fase aggiornata a ${clamped}/7 (${targetStageObj?.label ?? ''}). ${note.trim()}`,
          },
          ...c.activityLog,
        ],
      };
    }),
  };
}

export function confirmArchivePendingPhotos(state: DemoState): DemoState {
  return {
    ...state,
    archiveBatchConfirmed: true,
    archiveFiles: state.archiveFiles.map((f) =>
      f.needsConfirmation
        ? {
            ...f,
            needsConfirmation: false,
            statusTags: ['Verificato', 'Collegato al video'],
          }
        : f
    ),
    cases: state.cases.map((c) =>
      c.id === 'pr_7Hk2Qm'
        ? {
            ...c,
            activityLog: [
              {
                id: `log_arc_batch_${Date.now()}`,
                actorType: 'PERSONA',
                actorName: 'Giulia R.',
                timestamp: 'adesso',
                message: 'Confermata classificazione di 2 foto prova pratica del 14/11 nell’archivio candidato.',
              },
              ...c.activityLog,
            ],
          }
        : c
    ),
  };
}

export function createSimulatedWhatsAppArchiveFile(simIndex: number): ArchiveFile {
  const isVideo = simIndex % 2 === 1;
  if (isVideo) {
    return {
      id: `arc_sim_${Date.now()}_${simIndex}`,
      candidateId: 'cand_4Rf8Zx',
      kind: 'VIDEO',
      category: 'video-pratiche',
      title: 'Saldatura tubo inox Ø60 — officina',
      source: 'WhatsApp',
      date: 'oggi · adesso',
      size: '11,4 MB',
      duration: '00:52',
      durationSec: 52,
      statusTags: ['In analisi AI'],
      analyzingStage: 'scanning',
      visualPreset: 'pipe-video',
      moments: [
        { timeSec: 6, timecode: '00:06', label: 'Verifica smusso tubo Ø60', stageDescription: 'Controllo spessore parete 3mm e pulizia bordo.' },
        { timeSec: 24, timecode: '00:24', label: 'Passata di radice TIG', stageDescription: 'Esecuzione in posizione fissa 5G con arco continuo.' },
        { timeSec: 44, timecode: '00:44', label: 'Controllo visivo cordone', stageDescription: 'Ripresa ravvicinata a luce officina.' },
      ],
      summaryIt:
        'Video appena ricevuto da Youssef su WhatsApp: prova aggiuntiva di saldatura TIG su tubo Ø60mm in posizione fissa.',
      linkedTags: ['In attesa di archiviazione'],
      shareableWithCompanies: true,
      consentDate: '12/06',
      agentSuggestion: {
        detectedTitle: 'Video prova pratica: tubo Ø60 posizione 5G',
        suggestedCategory: 'video-pratiche',
        suggestedCategoryLabel: 'Video prove pratiche',
        confidence: 95,
        linkedCaseId: 'pr_7Hk2Qm',
        linkedDocName: 'Prova pratica aggiuntiva',
        summary: 'Rilevata saldatura TIG su tubo inox con 3 momenti chiave indicizzati automaticamente.',
      },
    };
  }

  return {
    id: `arc_sim_${Date.now()}_${simIndex}`,
    candidateId: 'cand_4Rf8Zx',
    kind: 'DOCUMENTO',
    category: 'studio-lavoro',
    title: 'Patentino EN ISO 9606-1 (foto fronte)',
    source: 'WhatsApp',
    date: 'oggi · adesso',
    size: '2,4 MB',
    statusTags: ['In analisi AI'],
    analyzingStage: 'scanning',
    visualPreset: 'iso-patentino',
    summaryIt:
      'Certificato di qualifica saldatore EN ISO 9606-1 processo 141 (TIG) su acciaio inox gruppo FM5, rilasciato da Bureau Veritas Maroc, valido fino al 11/2028.',
    linkedTags: ['In attesa di archiviazione'],
    shareableWithCompanies: true,
    consentDate: '12/06',
    agentSuggestion: {
      detectedTitle: 'Patentino EN ISO 9606-1 · valido fino al 11/2028',
      suggestedCategory: 'studio-lavoro',
      suggestedCategoryLabel: 'Studio e lavoro',
      confidence: 96,
      linkedCaseId: 'pr_7Hk2Qm',
      linkedDocName: 'Patentino EN ISO 9606',
      summary: 'OCR completato (96%): qualifica TIG 141 inox riconosciuta. Collega alla pratica pr_7Hk2Qm e aggiorna checklist?',
    },
  };
}

export function confirmIncomingArchiveFile(
  state: DemoState,
  fileId: string,
  chosenCategory: ArchiveCategory
): DemoState {
  const file = state.archiveFiles.find((f) => f.id === fileId);
  if (!file) return state;

  const isPatentino = file.visualPreset === 'iso-patentino';
  const updatedFiles = state.archiveFiles.map((f) =>
    f.id === fileId
      ? {
          ...f,
          category: chosenCategory,
          analyzingStage: null,
          statusTags: isPatentino ? ['Verificato', 'Nella pratica'] : ['Verificato', 'Indicizzato'],
          linkedTags: isPatentino
            ? ['Patentino EN ISO 9606', 'Pratica pr_7Hk2Qm']
            : ['Requisito «TIG su inox»', 'Pratica pr_7Hk2Qm'],
          agentSuggestion: undefined,
        }
      : f
  );

  const updatedCases = state.cases.map((c) => {
    if (c.id !== 'pr_7Hk2Qm') return c;
    const updatedDocs = isPatentino
      ? c.documents.map((d) =>
          d.id === 'doc_iso'
            ? {
                ...d,
                status: 'Verificato' as const,
                sourceNote: 'WhatsApp · letto e archiviato oggi',
                actionLabel: 'Apri',
                updatedAt: '30/11/2026',
              }
            : d
        )
      : c.documents;

    return {
      ...c,
      documents: updatedDocs,
        activityLog: [
          {
            id: `log_wa_file_${Date.now()}`,
            actorType: 'AGENTE' as const,
            actorName: 'Agente Documenti',
            timestamp: 'adesso',
            message: isPatentino
              ? 'Patentino EN ISO 9606 ricevuto su WhatsApp, verificato (96%) e collegato alla pratica su conferma di Giulia R.'
              : `Nuovo file «${file.title}» archiviato nella sezione ${chosenCategory} su conferma di Giulia R.`,
          },
          ...c.activityLog,
        ],
      };
    });

  return {
    ...state,
    archiveFiles: updatedFiles,
    cases: updatedCases,
  };
}

export function createSharePackage(
  state: DemoState,
  fileIds: string[],
  companyName: string,
  expiryDays: number
): { nextState: DemoState; pkg: ShareLinkPackage } {
  const safeFileIds = fileIds.filter((id) => {
    const found = state.archiveFiles.find((f) => f.id === id);
    return found ? found.shareableWithCompanies : false;
  });

  const slug = `mb-tig-${Math.random().toString(36).slice(2, 6)}`;
  const pkg: ShareLinkPackage = {
    id: `pkg_${Date.now()}`,
    url: `https://riva.app/share/${slug}`,
    companyName: companyName.trim() || 'Meccanica Brianza Srl',
    candidateName: 'Youssef El Amrani',
    fileIds: safeFileIds,
    expiryDays,
    createdAt: 'oggi · adesso',
  };

  const nextState: DemoState = {
    ...state,
    sharePackages: [pkg, ...state.sharePackages],
    cases: state.cases.map((c) =>
      c.id === 'pr_7Hk2Qm'
        ? {
            ...c,
            activityLog: [
              {
                id: `log_share_${Date.now()}`,
                actorType: 'PERSONA' as const,
                actorName: 'Giulia R.',
                timestamp: 'adesso',
                message: `Creato pacchetto condiviso (${safeFileIds.length} file) per ${pkg.companyName}, scadenza ${expiryDays} giorni.`,
              },
              ...c.activityLog,
            ],
          }
        : c
    ),
  };

  return { nextState, pkg };
}

export function decideShortlistCandidate(
  state: DemoState,
  candidateId: string,
  decision: 'proposed' | 'excluded' | 'pending',
  reason?: string
): DemoState {
  const nextMatching = state.matchingCandidates.map((c) =>
    c.id === candidateId
      ? {
          ...c,
          decision,
          decisionReason: decision === 'pending' ? undefined : reason?.trim() || 'Valutazione operatore',
          decidedAt: decision === 'pending' ? undefined : 'oggi · adesso',
        }
      : c
  );

  const allDecided = nextMatching.length > 0 && nextMatching.every((c) => c.decision !== 'pending');
  const nextProposals = state.proposals.map((p) => {
    if (p.id !== 'prop_3') return p;
    return {
      ...p,
      status: allDecided ? ('approved' as const) : ('pending' as const),
    };
  });

  return {
    ...state,
    matchingCandidates: nextMatching,
    proposals: nextProposals,
  };
}

export function restoreExcludedCandidate(state: DemoState, excludedId: string): DemoState {
  const excluded = state.excludedCandidates.find((e) => e.id === excludedId);
  if (!excluded) return state;

  return {
    ...state,
    excludedCandidates: state.excludedCandidates.filter((e) => e.id !== excludedId),
    matchingCandidates: [
      ...state.matchingCandidates,
      {
        id: `mc_restored_${excluded.id}`,
        name: excluded.name,
        initials: excluded.initials,
        avatarTint: 'slate',
        city: excluded.city,
        availability: 'riportato manualmente',
        mandatoryMet: 2,
        mandatoryTotal: 3,
        preferentialMet: 0,
        preferentialTotal: 2,
        evidences: [
          {
            claim: `${excluded.experienceYears} anni di esperienza nel settore`,
            proof: 'riportato in shortlist da Giulia R.',
            verified: false,
          },
        ],
        gaps: [`Motivo esclusione iniziale: ${excluded.reason}`],
        decision: 'pending',
      },
    ],
  };
}

export function createNewCase(
  state: DemoState,
  input: {
    candidateName: string;
    role: string;
    company: string;
    city: string;
    channelType: CaseChannelType;
  }
): { nextState: DemoState; createdCase: CaseRecord } {
  const nameClean = input.candidateName.trim();
  const initials = nameClean
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'NC';

  const id = `pr_${Math.random().toString(36).slice(2, 8)}`;
  const channelLabel =
    input.channelType === 'art23'
      ? 'Art. 23'
      : input.channelType === 'stagionale'
        ? 'Quote · stagionale'
        : 'Quote · B2020';

  const createdCase: CaseRecord = {
    id,
    candidateId: `cand_${id}`,
    candidateName: nameClean,
    initials,
    avatarTint: 'teal',
    role: input.role.trim(),
    city: input.city.trim() || 'Casablanca',
    company: input.company.trim(),
    companyCity: 'Lombardia',
    channelLabel,
    channelType: input.channelType,
    channelFullLabel:
      input.channelType === 'art23'
        ? 'Art. 23 · Formazione all’estero'
        : 'Quote 2027 · non stagionale (B2020)',
    languages: 'FR · darija · italiano A1',
    owner: 'Giulia R.',
    ownerInitials: 'GR',
    currentStage: 1,
    stageName: 'Selezione',
    nextDeadlineLabel: 'Raccolta docs',
    deadlineTone: 'neutral',
    isDelayed: false,
    needsPrecompilation2027: true,
    pecReminderSent: false,
    pecDraftText: `Bozza comunicazione iniziale per ${nameClean} (${id}).`,
    stages: [
      { step: 1, label: 'Selezione', subtitle: 'Avviata oggi' },
      { step: 2, label: 'Documenti', subtitle: 'Checklist pronta' },
      { step: 3, label: 'Domanda', subtitle: 'Portale ALI' },
      { step: 4, label: 'Nulla osta', subtitle: 'In attesa' },
      { step: 5, label: 'Visto', subtitle: 'Consolato' },
      { step: 6, label: 'Ingresso', subtitle: 'Da pianificare' },
      { step: 7, label: 'Contratto di soggiorno', subtitle: 'Sportello Unico' },
    ],
    documents: [
      { id: `${id}_d1`, name: 'Passaporto', status: 'Mancante', sourceNote: 'Da richiedere su WhatsApp', actionLabel: 'Chiedi', previewSummary: 'In attesa della foto della pagina dati.', updatedAt: '30/11/2026' },
      { id: `${id}_d2`, name: 'Proposta di contratto', status: 'In attesa', sourceNote: `Richiesta a ${input.company}`, actionLabel: 'Sollecita', previewSummary: 'Contratto bozza inviato all’azienda.', updatedAt: '30/11/2026' },
    ],
    passportFields: [
      { key: 'surname', label: 'COGNOME', value: nameClean.split(' ').slice(-1)[0]?.toUpperCase() || '—', confidence: 0, confirmed: false },
      { key: 'givenName', label: 'NOME', value: nameClean.split(' ')[0]?.toUpperCase() || '—', confidence: 0, confirmed: false },
      { key: 'birthDate', label: 'NASCITA', value: 'In attesa', confidence: 0, confirmed: false },
      { key: 'number', label: 'NUMERO', value: 'In attesa', maskedValue: 'In attesa', confidence: 0, confirmed: false },
      { key: 'expiryDate', label: 'SCADENZA', value: 'In attesa', confidence: 0, confirmed: false },
      { key: 'nationality', label: 'NAZIONALITÀ', value: 'MAR', confidence: 99, confirmed: true },
    ],
    passportNumberRevealed: false,
    deadlines: [
      { id: `${id}_dl1`, day: '07', month: 'DIC', title: 'Precompilazione ALI 2027', subtitle: 'completare checklist iniziale', badgeText: '7 giorni', tone: 'warning' },
    ],
    activityLog: [
      {
        id: `log_new_${Date.now()}`,
        actorType: 'PERSONA',
        actorName: 'Giulia R.',
        timestamp: 'adesso',
        message: `Aperta nuova pratica ${id} per ${nameClean} (${input.company}). Checklist generata automaticamente.`,
      },
    ],
  };

  return {
    nextState: {
      ...state,
      cases: [createdCase, ...state.cases],
    },
    createdCase,
  };
}

export interface ExternalCandidateInput {
  fullName: string;
  role: string;
  city: string;
  phone: string;
  experienceYears: string;
  languages: string[];
  passportStatus: ExternalCandidateRecord['passportStatus'];
  availability: string;
  notes: string;
  sourceChannel: ExternalCandidateRecord['sourceChannel'];
}

export function submitExternalCandidate(
  state: DemoState,
  input: ExternalCandidateInput
): { nextState: DemoState; createdCandidate: ExternalCandidateRecord } {
  const cleanName = input.fullName.trim();
  const initials =
    cleanName
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('') || 'CE';

  const tints = ['indigo', 'teal', 'blue', 'amber'];
  const avatarTint = tints[state.externalCandidates.length % tints.length];
  const id = `cand_ext_${Math.random().toString(36).slice(2, 8)}`;

  const createdCandidate: ExternalCandidateRecord = {
    id,
    fullName: cleanName,
    initials,
    avatarTint,
    role: input.role.trim() || 'Operaio specializzato',
    city: input.city.trim() || 'Casablanca',
    phone: input.phone.trim() || '+212 600 000 000',
    experienceYears: input.experienceYears || '2–4 anni',
    languages: input.languages.length > 0 ? input.languages : ['Francese', 'Darija'],
    passportStatus: input.passportStatus,
    availability: input.availability || 'Entro 30 giorni',
    notes: input.notes.trim(),
    sourceChannel: input.sourceChannel,
    acquisitionTag: "Acquisito dall'esterno",
    createdAt: 'oggi · adesso',
  };

  const newProposal = {
    id: `prop_ext_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
    title: 'Nuova candidatura a freddo',
    refCode: createdCandidate.id,
    targetRoute: 'candidates' as const,
    agent: 'Documenti' as const,
    timeAgo: 'adesso',
    description: `${createdCandidate.fullName} (${createdCandidate.role}, ${createdCandidate.city}) si è candidato autonomamente. Etichetta assegnata automaticamente: Acquisito dall'esterno.`,
    proposalText: `Inviare messaggio di benvenuto su WhatsApp (${createdCandidate.phone}) in francese/arabo e richiedere foto passaporto + breve video prova pratica.`,
    confidence: 96,
    confidenceNote: 'profilo completo · consenso GDPR registrato',
    primaryActionLabel: 'Approva e contatta',
    status: 'pending' as const,
  };

  return {
    nextState: {
      ...state,
      externalCandidates: [createdCandidate, ...state.externalCandidates],
      proposals: [newProposal, ...state.proposals],
    },
    createdCandidate,
  };
}

export function promoteExternalCandidateToCase(
  state: DemoState,
  externalCandidateId: string,
  company = 'Meccanica Brianza Srl'
): { nextState: DemoState; createdCase: CaseRecord | null } {
  const candidate = state.externalCandidates.find((c) => c.id === externalCandidateId);
  if (!candidate) return { nextState: state, createdCase: null };

  const { nextState: stateWithCase, createdCase } = createNewCase(state, {
    candidateName: candidate.fullName,
    role: candidate.role,
    company,
    city: candidate.city,
    channelType: 'quote',
  });

  const updatedCase: CaseRecord = {
    ...createdCase,
    candidateId: candidate.id,
    languages: candidate.languages.join(' · '),
    activityLog: [
      {
        id: `log_ext_promote_${Date.now()}`,
        actorType: 'SISTEMA',
        actorName: 'Portale candidature',
        timestamp: 'adesso',
        message: `Candidato «Acquisito dall'esterno» (${candidate.sourceChannel}) convertito in pratica attiva.`,
      },
      ...createdCase.activityLog,
    ],
  };

  return {
    nextState: {
      ...stateWithCase,
      cases: stateWithCase.cases.map((c) => (c.id === createdCase.id ? updatedCase : c)),
      externalCandidates: stateWithCase.externalCandidates.map((ext) =>
        ext.id === externalCandidateId ? { ...ext, linkedCaseId: createdCase.id } : ext
      ),
    },
    createdCase: updatedCase,
  };
}
