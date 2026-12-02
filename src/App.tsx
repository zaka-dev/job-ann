import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Menu, X, CheckCircle2, Cpu } from 'lucide-react';
import type {
  ArchiveCategory,
  CaseChannelType,
  DemoState,
  PassportField,
  RouteView,
  ThemeMode,
} from './types';
import { demoApi } from './lib/mockApi';
import {
  batchApproveProposals,
  computeDashboardMetrics,
  confirmArchivePendingPhotos,
  confirmIncomingArchiveFile,
  confirmPassportField,
  createNewCase,
  createSharePackage,
  createSimulatedWhatsAppArchiveFile,
  decideShortlistCandidate,
  promoteExternalCandidateToCase,
  registerCaseOutcome,
  resolveProposal,
  restoreExcludedCandidate,
  sendPecSollecito,
  submitExternalCandidate,
  toggleRevealPassportNumber,
  type CaseFilterTab,
  type ExternalCandidateInput,
} from './lib/domain';
import { Sidebar } from './components/layout/Sidebar';
import { CommandPalette } from './components/layout/CommandPalette';
import { NewCaseModal } from './components/layout/NewCaseModal';
import { DashboardView } from './views/DashboardView';
import { CaseDetailView } from './views/CaseDetailView';
import { CandidateArchiveView } from './views/CandidateArchiveView';
import { MatchingView } from './views/MatchingView';
import { CandidateAppView } from './views/CandidateAppView';
import { ExternalApplyView } from './views/ExternalApplyView';
import {
  CalendarNormativoView,
  CasesListView,
  CandidatesDirectoryView,
  CompaniesView,
  DocumentsOverviewView,
  ReportsView,
  WhatsAppMessagesView,
} from './views/SecondaryViews';

interface ToastMessage {
  id: number;
  title: string;
  detail?: string;
  tone: 'teal' | 'indigo';
}

export default function App() {
  const [state, setState] = useState<DemoState>(() => demoApi.loadState());
  const [theme, setTheme] = useState<ThemeMode>(() => demoApi.loadTheme());
  const [route, setRoute] = useState<RouteView>('dashboard');
  const [selectedCaseId, setSelectedCaseId] = useState<string>('pr_7Hk2Qm');
  const [casesInitialFilter, setCasesInitialFilter] = useState<CaseFilterTab>('all');
  const [commandOpen, setCommandOpen] = useState(false);
  const [newCaseOpen, setNewCaseOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const simTimersRef = useRef<number[]>([]);

  // Persist demo state
  useEffect(() => {
    demoApi.saveState(state);
  }, [state]);

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    demoApi.saveTheme(theme);
  }, [theme]);

  // Global Cmd+K / Ctrl+K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      simTimersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const pushToast = useCallback(
    (title: string, detail?: string, tone: 'teal' | 'indigo' = 'teal') => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      setToast({ id: Date.now(), title, detail, tone });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 3600);
    },
    []
  );

  const metrics = useMemo(() => computeDashboardMetrics(state), [state]);
  const activeCase = useMemo(
    () => state.cases.find((c) => c.id === selectedCaseId) ?? state.cases[0],
    [state.cases, selectedCaseId]
  );
  const youssefCase = useMemo(
    () => state.cases.find((c) => c.id === 'pr_7Hk2Qm') ?? state.cases[0],
    [state.cases]
  );

  const isAgentScanning = state.archiveFiles.some(
    (f) => f.analyzingStage === 'scanning' || f.analyzingStage === 'extracting'
  );
  const pendingShortlistCount = state.matchingCandidates.some((c) => c.decision === 'pending')
    ? 1
    : 0;
  const unreadMessagesCount = state.whatsappThreads.reduce((sum, t) => sum + t.unreadCount, 0);
  const youssefMessagesCount =
    state.whatsappThreads.find((t) => t.id === 'wa_youssef')?.messages.length ?? 5;

  const handleMarkThreadRead = useCallback((threadId: string) => {
    setState((prev) => ({
      ...prev,
      whatsappThreads: prev.whatsappThreads.map((t) =>
        t.id === threadId && t.unreadCount > 0 ? { ...t, unreadCount: 0 } : t
      ),
    }));
  }, []);

  const handleNavigate = useCallback((nextRoute: RouteView, caseId?: string) => {
    if (caseId) setSelectedCaseId(caseId);
    if (nextRoute !== 'cases') setCasesInitialFilter('all');
    setRoute(nextRoute);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenCase = useCallback((caseId: string) => {
    setSelectedCaseId(caseId);
    setRoute('case-detail');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const handleResetDemo = useCallback(() => {
    simTimersRef.current.forEach((id) => window.clearTimeout(id));
    simTimersRef.current = [];
    const fresh = demoApi.resetState();
    setState(fresh);
    setSelectedCaseId('pr_7Hk2Qm');
    setRoute('dashboard');
    pushToast('Demo ripristinata allo stato iniziale', 'Tutti i dati e contatori sono stati azzerati.');
  }, [pushToast]);

  // Live "Wow" WhatsApp File Arrival Simulation
  const handleSimulateWhatsAppArrival = useCallback(() => {
    const simIndex = state.archiveWhatsAppSimCount;
    const incomingFile = createSimulatedWhatsAppArchiveFile(simIndex);

    setState((prev) => ({
      ...prev,
      archiveWhatsAppSimCount: prev.archiveWhatsAppSimCount + 1,
      archiveFiles: [incomingFile, ...prev.archiveFiles],
      whatsappThreads: prev.whatsappThreads.map((t) =>
        t.id === 'wa_youssef'
          ? {
              ...t,
              unreadCount: t.unreadCount + 1,
              messages: [
                ...t.messages,
                {
                  id: `wa_sim_${Date.now()}`,
                  sender: 'candidate',
                  text:
                    simIndex % 2 === 0
                      ? 'Bonjour Giulia, voici la photo de mon certificat EN ISO 9606 tout juste récupéré !'
                      : 'Voici une courte vidéo d’une soudure TIG sur tube Ø60 faite aujourd’hui à l’atelier.',
                  translationIt:
                    simIndex % 2 === 0
                      ? 'Buongiorno Giulia, ecco la foto del mio patentino EN ISO 9606 appena ritirato!'
                      : 'Ecco un breve video di una saldatura TIG su tubo Ø60 fatta oggi in officina.',
                  timestamp: 'adesso',
                  attachmentLabel: `${incomingFile.title} · salvato e in analisi AI`,
                },
              ],
            }
          : t
      ),
    }));

    setRoute('candidate-archive');
    pushToast(
      'Nuovo file ricevuto su WhatsApp da Youssef',
      'Agente Documenti sta analizzando il contenuto in tempo reale…',
      'indigo'
    );

    const t1 = window.setTimeout(() => {
      setState((prev) => ({
        ...prev,
        archiveFiles: prev.archiveFiles.map((f) =>
          f.id === incomingFile.id ? { ...f, analyzingStage: 'extracting' } : f
        ),
      }));
    }, 1000);

    const t2 = window.setTimeout(() => {
      setState((prev) => ({
        ...prev,
        archiveFiles: prev.archiveFiles.map((f) =>
          f.id === incomingFile.id
            ? { ...f, analyzingStage: 'ready', statusTags: ['Proposta AI pronta'] }
            : f
        ),
      }));
      pushToast(
        'Analisi completata · Agente Documenti',
        'Proposta di archiviazione pronta per la tua conferma.',
        'indigo'
      );
    }, 2200);

    simTimersRef.current.push(t1, t2);
  }, [state.archiveWhatsAppSimCount, pushToast]);

  // Handlers
  const handleResolveProposal = (
    id: string,
    action: 'approved' | 'discarded',
    editedText?: string
  ) => {
    setState((prev) => resolveProposal(prev, id, action, editedText));
    pushToast(
      action === 'approved' ? 'Proposta approvata ed eseguita' : 'Proposta scartata',
      action === 'approved'
        ? 'L’azione è stata registrata nel fascicolo della pratica.'
        : 'Nessuna comunicazione inviata.'
    );
  };

  const handleBatchApprove = (ids: string[]) => {
    setState((prev) => batchApproveProposals(prev, ids));
    pushToast(
      `${ids.length} proposte approvate insieme`,
      'Tutte le azioni sono state eseguite e salvate nel registro.'
    );
  };

  const handleConfirmPassportField = (caseId: string, key: PassportField['key']) => {
    setState((prev) => confirmPassportField(prev, caseId, key));
    pushToast('Campo passaporto confermato', 'Verifica salvata nel registro attività.');
  };

  const handleToggleRevealPassport = (caseId: string) => {
    setState((prev) => toggleRevealPassportNumber(prev, caseId));
  };

  const handleSendPec = (caseId: string, text: string) => {
    setState((prev) => sendPecSollecito(prev, caseId, text));
    pushToast('Sollecito PEC inviato', 'Protocollo registrato nel fascicolo della pratica.');
  };

  const handleRegisterOutcome = (caseId: string, nextStage: number, note: string) => {
    setState((prev) => registerCaseOutcome(prev, caseId, nextStage, note));
    pushToast('Esito registrato', `Pratica aggiornata alla fase ${nextStage}/7.`);
  };

  const handleRemindDocument = (caseId: string, docName: string) => {
    setState((prev) => ({
      ...prev,
      cases: prev.cases.map((c) =>
        c.id === caseId
          ? {
              ...c,
              activityLog: [
                {
                  id: `log_rem_${Date.now()}`,
                  actorType: 'PERSONA',
                  actorName: 'Giulia R.',
                  timestamp: 'adesso',
                  message: `Inviato sollecito per «${docName}».`,
                },
                ...c.activityLog,
              ],
            }
          : c
      ),
    }));
    pushToast(`Sollecito inviato per ${docName}`, 'Azione registrata nel log della pratica.');
  };

  const handleCreateCase = (input: {
    candidateName: string;
    role: string;
    company: string;
    city: string;
    channelType: CaseChannelType;
  }) => {
    const { nextState, createdCase } = createNewCase(state, input);
    setState(nextState);
    setSelectedCaseId(createdCase.id);
    setRoute('case-detail');
    pushToast(
      `Pratica ${createdCase.id} aperta`,
      `Checklist generata automaticamente per ${createdCase.candidateName}.`
    );
  };

  const handleSubmitExternalCandidate = (input: ExternalCandidateInput) => {
    const { nextState, createdCandidate } = submitExternalCandidate(state, input);
    setState(nextState);
    pushToast(
      `${createdCandidate.fullName} aggiunto (Acquisito dall'esterno)`,
      'Scheda salvata in Candidati e proposta di primo contatto creata nel Cruscotto.',
      'indigo'
    );
    return createdCandidate;
  };

  const handlePromoteExternalCandidate = (externalCandidateId: string) => {
    const { nextState, createdCase } = promoteExternalCandidateToCase(state, externalCandidateId);
    if (!createdCase) return;
    setState(nextState);
    setSelectedCaseId(createdCase.id);
    setRoute('case-detail');
    pushToast(
      `Pratica ${createdCase.id} aperta`,
      `${createdCase.candidateName} (Acquisito dall'esterno) convertito in pratica attiva.`
    );
  };

  const handleConfirmIncomingFile = (fileId: string, category: ArchiveCategory) => {
    setState((prev) => confirmIncomingArchiveFile(prev, fileId, category));
    pushToast(
      'File archiviato e pratica aggiornata',
      'La checklist documenti e il registro attività sono stati sincronizzati.'
    );
  };

  const handleCreateSharePackage = (
    fileIds: string[],
    companyName: string,
    expiryDays: number
  ) => {
    const { nextState, pkg } = createSharePackage(state, fileIds, companyName, expiryDays);
    setState(nextState);
    pushToast('Link pacchetto creato', `Pronto per l’invio a ${pkg.companyName}.`);
    return pkg;
  };

  const handleCandidateUploadPassport = () => {
    setState((prev) => ({
      ...prev,
      candidateAppUploadedPassport: true,
      cases: prev.cases.map((c) =>
        c.id === 'pr_7Hk2Qm'
          ? {
              ...c,
              documents: c.documents.map((d) =>
                d.id === 'doc_pass'
                  ? {
                      ...d,
                      status: 'Caricata',
                      sourceNote: 'App candidato · foto nuovo passaporto ricevuta',
                      updatedAt: 'oggi',
                    }
                  : d
              ),
              activityLog: [
                {
                  id: `log_app_pass_${Date.now()}`,
                  actorType: 'AGENTE',
                  actorName: 'Agente Documenti',
                  timestamp: 'adesso',
                  message:
                    'Ricevuta foto nuovo passaporto dall’App candidato (Youssef El Amrani). Pronta per verifica MRZ.',
                },
                ...c.activityLog,
              ],
            }
          : c
      ),
    }));
    pushToast(
      'Nuovo passaporto ricevuto dall’App candidato',
      'La pratica pr_7Hk2Qm è stata aggiornata in tempo reale.',
      'indigo'
    );
  };

  const handleCandidateSendQuestion = (text: string) => {
    setState((prev) => ({
      ...prev,
      whatsappThreads: prev.whatsappThreads.map((t) =>
        t.id === 'wa_youssef'
          ? {
              ...t,
              unreadCount: t.unreadCount + 1,
              messages: [
                ...t.messages,
                {
                  id: `app_q_${Date.now()}`,
                  sender: 'candidate',
                  text,
                  translationIt: 'Inviato dall’App candidato · sincronizzato su WhatsApp.',
                  timestamp: 'adesso',
                },
              ],
            }
          : t
      ),
    }));
    pushToast('Nuovo messaggio da Youssef (App telefono)', 'Disponibile nella sezione Messaggi WhatsApp.');
  };

  // Breadcrumb label
  const breadcrumb = useMemo(() => {
    switch (route) {
      case 'dashboard':
        return ['Riva', 'Cruscotto'];
      case 'cases':
        return ['Riva', 'Pratiche'];
      case 'case-detail':
        return ['Cruscotto', 'Pratiche', activeCase.candidateName];
      case 'candidates':
        return ['Riva', 'Candidati'];
      case 'candidate-archive':
        return ['Cruscotto', 'Candidati', 'Youssef El Amrani'];
      case 'companies':
        return ['Riva', 'Aziende e fabbisogni'];
      case 'matching':
        return ['Cruscotto', 'Abbinamenti', 'Saldatore TIG'];
      case 'messages':
        return ['Riva', 'Messaggi WhatsApp'];
      case 'documents':
        return ['Riva', 'Documenti'];
      case 'calendar':
        return ['Riva', 'Calendario normativo'];
      case 'reports':
        return ['Riva', 'Report'];
      case 'candidate-app':
        return ['Riva', 'App candidato', 'Youssef El Amrani'];
      case 'external-apply':
        return ['Riva', 'Candidatura esterna', 'Modulo pubblico'];
    }
  }, [route, activeCase.candidateName]);

  const rightMetaCode = useMemo(() => {
    if (route === 'case-detail') return activeCase.id;
    if (route === 'candidate-archive') return 'cand_4Rf8Zx';
    if (route === 'matching') return 'criteri v3 · shortlist di ieri 18:20';
    if (route === 'external-apply') return 'link pubblico · tag automatico';
    return 'lun 30 nov 2026';
  }, [route, activeCase.id]);

  return (
    <div className="min-h-screen flex bg-[#F6F7F9] dark:bg-[#0A0D10] text-[#0E1116] dark:text-[#F0F3F7]">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block">
        <Sidebar
          activeRoute={route}
          onNavigate={handleNavigate}
          onOpenCommand={() => setCommandOpen(true)}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onResetDemo={handleResetDemo}
          activeCasesCount={metrics.activeCases}
          pendingProposalsCount={metrics.pendingProposals}
          pendingShortlistCount={pendingShortlistCount}
          unreadMessagesCount={unreadMessagesCount}
          externalCandidatesCount={state.externalCandidates.length}
          isAgentScanning={isAgentScanning}
        />
      </div>

      {/* Mobile Drawer Sidebar */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/50"
            />
            <motion.div
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10"
            >
              <Sidebar
                activeRoute={route}
                onNavigate={handleNavigate}
                onOpenCommand={() => {
                  setMobileMenuOpen(false);
                  setCommandOpen(true);
                }}
                theme={theme}
                onToggleTheme={handleToggleTheme}
                onResetDemo={handleResetDemo}
                activeCasesCount={metrics.activeCases}
                pendingProposalsCount={metrics.pendingProposals}
                pendingShortlistCount={pendingShortlistCount}
                unreadMessagesCount={unreadMessagesCount}
                externalCandidatesCount={state.externalCandidates.length}
                isAgentScanning={isAgentScanning}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Right Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean Top Header Bar */}
        <header className="sticky top-0 z-30 h-14 px-4 sm:px-7 bg-[#F6F7F9]/90 dark:bg-[#0A0D10]/90 backdrop-blur-md border-b border-[#E7E8EC] dark:border-[#19202A] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Apri menu di navigazione"
              className="lg:hidden p-1.5 rounded-lg text-[#4B5361] dark:text-[#CBD5E1] hover:bg-[#ECEEF2] dark:hover:bg-[#19202A]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <nav aria-label="Percorso" className="flex items-center gap-2 text-xs truncate">
              {breadcrumb.map((part, idx) => {
                const isLast = idx === breadcrumb.length - 1;
                return (
                  <React.Fragment key={`${part}-${idx}`}>
                    {idx > 0 && <span className="text-[#CBD5E1] dark:text-[#334155]">/</span>}
                    {idx === 0 ? (
                      <button
                        type="button"
                        onClick={() => handleNavigate('dashboard')}
                        className="text-[#6B7280] dark:text-[#8A94A6] hover:text-[#0E1116] dark:hover:text-white transition-colors whitespace-nowrap"
                      >
                        {part}
                      </button>
                    ) : (
                      <span
                        className={
                          isLast
                            ? 'font-semibold text-[#0E1116] dark:text-[#F3F5F8] truncate'
                            : 'text-[#6B7280] dark:text-[#8A94A6] whitespace-nowrap'
                        }
                      >
                        {part}
                      </span>
                    )}
                  </React.Fragment>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-3.5 shrink-0">
            <span className="hidden sm:inline font-mono text-xs text-[#6B7280] dark:text-[#8A94A6] whitespace-nowrap">
              {rightMetaCode}
            </span>
            <button
              type="button"
              onClick={() => setNewCaseOpen(true)}
              className="h-8.5 px-3.5 rounded-lg bg-[#0B6E66] hover:bg-[#08564F] text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Nuova pratica</span>
            </button>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-7 py-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${route}-${selectedCaseId}`}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              {route === 'dashboard' && (
                <DashboardView
                  cases={state.cases}
                  proposals={state.proposals}
                  requisitions={state.requisitions}
                  metrics={metrics}
                  onOpenCase={handleOpenCase}
                  onNavigate={handleNavigate}
                  onNavigatePrecomp={() => {
                    setCasesInitialFilter('precomp2027');
                    setRoute('cases');
                  }}
                  onResolveProposal={handleResolveProposal}
                  onBatchApprove={handleBatchApprove}
                />
              )}

              {route === 'cases' && (
                <CasesListView
                  cases={state.cases}
                  initialFilter={casesInitialFilter}
                  onOpenCase={handleOpenCase}
                  onOpenNewCase={() => setNewCaseOpen(true)}
                />
              )}

              {route === 'case-detail' && activeCase && (
                <CaseDetailView
                  caseRecord={activeCase}
                  onNavigate={handleNavigate}
                  onConfirmPassportField={handleConfirmPassportField}
                  onToggleRevealPassport={handleToggleRevealPassport}
                  onSendPec={handleSendPec}
                  onRegisterOutcome={handleRegisterOutcome}
                  onRemindDocument={handleRemindDocument}
                />
              )}

              {route === 'candidates' && (
                <CandidatesDirectoryView
                  cases={state.cases}
                  externalCandidates={state.externalCandidates}
                  onOpenArchive={() => handleNavigate('candidate-archive')}
                  onOpenCase={handleOpenCase}
                  onOpenExternalApply={() => handleNavigate('external-apply')}
                  onPromoteExternalCandidate={handlePromoteExternalCandidate}
                />
              )}

              {route === 'candidate-archive' && (
                <CandidateArchiveView
                  files={state.archiveFiles}
                  batchConfirmed={state.archiveBatchConfirmed}
                  sharePackages={state.sharePackages}
                  youssefMessagesCount={youssefMessagesCount}
                  youssefStageSummary={`${youssefCase.currentStage}/7 ${youssefCase.stageName}`}
                  onNavigate={handleNavigate}
                  onConfirmBatch={() => {
                    setState((prev) => confirmArchivePendingPhotos(prev));
                    pushToast(
                      'Classificazione confermata',
                      '2 foto prova pratica collegate al video della saldatura.'
                    );
                  }}
                  onSimulateWhatsAppArrival={handleSimulateWhatsAppArrival}
                  onConfirmIncomingFile={handleConfirmIncomingFile}
                  onCreateSharePackage={handleCreateSharePackage}
                />
              )}

              {route === 'companies' && (
                <CompaniesView
                  requisitions={state.requisitions}
                  onNavigate={handleNavigate}
                />
              )}

              {route === 'matching' && (
                <MatchingView
                  criteria={state.matchingCriteria}
                  candidates={state.matchingCandidates}
                  excludedCandidates={state.excludedCandidates}
                  onDecideCandidate={(id, decision, reason) => {
                    setState((prev) => decideShortlistCandidate(prev, id, decision, reason));
                    if (decision !== 'pending') {
                      pushToast(
                        decision === 'proposed'
                          ? 'Candidato proposto all’azienda'
                          : 'Candidato escluso dalla shortlist',
                        'Decisione e motivo salvati nel registro AI Act.'
                      );
                    }
                  }}
                  onRestoreExcluded={(exId) => {
                    setState((prev) => restoreExcludedCandidate(prev, exId));
                    pushToast(
                      'Candidato riportato nella shortlist',
                      'Ora puoi valutarlo insieme agli altri profili.'
                    );
                  }}
                  onToggleCriterion={(crId) => {
                    setState((prev) => ({
                      ...prev,
                      matchingCriteria: prev.matchingCriteria.map((c) =>
                        c.id === crId ? { ...c, active: !c.active } : c
                      ),
                    }));
                  }}
                />
              )}

              {route === 'messages' && (
                <WhatsAppMessagesView
                  threads={state.whatsappThreads}
                  onApproveDraft={(threadId, messageId) => {
                    setState((prev) => ({
                      ...prev,
                      proposals: prev.proposals.map((p) =>
                        p.id === 'prop_1' ? { ...p, status: 'approved' } : p
                      ),
                      whatsappThreads: prev.whatsappThreads.map((t) =>
                        t.id === threadId
                          ? {
                              ...t,
                              unreadCount: 0,
                              messages: t.messages.map((m) =>
                                m.id === messageId
                                  ? { ...m, sender: 'agency', approved: true, timestamp: 'inviato adesso' }
                                  : m
                              ),
                            }
                          : t
                      ),
                    }));
                    pushToast('Messaggio WhatsApp approvato e inviato', 'Aggiornata anche la coda proposte.');
                  }}
                  onSendAgencyMessage={(threadId, text) => {
                    setState((prev) => ({
                      ...prev,
                      whatsappThreads: prev.whatsappThreads.map((t) =>
                        t.id === threadId
                          ? {
                              ...t,
                              unreadCount: 0,
                              messages: [
                                ...t.messages,
                                {
                                  id: `ag_${Date.now()}`,
                                  sender: 'agency',
                                  text,
                                  translationIt: 'Inviato con traduzione automatica in francese',
                                  timestamp: 'adesso',
                                },
                              ],
                            }
                          : t
                      ),
                    }));
                  }}
                  onSimulateIncoming={handleSimulateWhatsAppArrival}
                  onMarkThreadRead={handleMarkThreadRead}
                />
              )}

              {route === 'documents' && (
                <DocumentsOverviewView cases={state.cases} onOpenCase={handleOpenCase} />
              )}

              {route === 'calendar' && (
                <CalendarNormativoView
                  events={state.calendarEvents}
                  onNavigate={handleNavigate}
                />
              )}

              {route === 'reports' && <ReportsView cases={state.cases} />}

              {route === 'candidate-app' && (
                <CandidateAppView
                  youssefCase={youssefCase}
                  uploadedPassportFromApp={state.candidateAppUploadedPassport}
                  onCandidateUploadPassport={handleCandidateUploadPassport}
                  onCandidateSendQuestion={handleCandidateSendQuestion}
                  onNavigate={handleNavigate}
                />
              )}

              {route === 'external-apply' && (
                <ExternalApplyView
                  externalCandidates={state.externalCandidates}
                  onSubmitExternalCandidate={handleSubmitExternalCandidate}
                  onPromoteToCase={handlePromoteExternalCandidate}
                  onOpenCase={handleOpenCase}
                  onNavigate={handleNavigate}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Global Command Palette (Cmd+K) */}
      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        cases={state.cases}
        theme={theme}
        onNavigate={handleNavigate}
        onTriggerWhatsAppSim={handleSimulateWhatsAppArrival}
        onToggleTheme={handleToggleTheme}
        onResetDemo={handleResetDemo}
      />

      {/* New Case Modal */}
      <NewCaseModal
        open={newCaseOpen}
        onClose={() => setNewCaseOpen(false)}
        onSubmit={handleCreateCase}
      />

      {/* Floating Feedback Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            role="status"
            aria-live="polite"
            className={`fixed bottom-5 right-5 z-[95] max-w-sm rounded-xl border px-3.5 py-2.5 shadow-xl flex items-start gap-2.5 ${
              toast.tone === 'indigo'
                ? 'bg-[#171931] border-[#3B4185] text-white'
                : 'bg-[#0E1116] dark:bg-[#19212D] border-white/10 text-white'
            }`}
          >
            {toast.tone === 'indigo' ? (
              <Cpu className="w-4 h-4 text-[#818CF8] shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#5EEAD4] shrink-0 mt-0.5" />
            )}
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold leading-snug">{toast.title}</div>
              {toast.detail && (
                <div className="text-[11px] text-white/75 mt-0.5 leading-snug">{toast.detail}</div>
              )}
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Chiudi notifica"
              className="text-white/50 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
