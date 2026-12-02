import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  Check,
  AlertCircle,
  FileText,
  Lock,
  Eye,
  EyeOff,
  Send,
  Smartphone,
  FolderOpen,
  MessageSquare,
  Download,
  Cpu,
} from 'lucide-react';
import type { CaseDocument, CaseRecord, PassportField, RouteView, UrgencyTone } from '../types';
import { AvatarBadge, ModalDialog, StatusIndicator } from '../components/ui/Primitives';

interface CaseDetailViewProps {
  caseRecord: CaseRecord;
  onNavigate: (route: RouteView) => void;
  onConfirmPassportField: (caseId: string, key: PassportField['key']) => void;
  onToggleRevealPassport: (caseId: string) => void;
  onSendPec: (caseId: string, text: string) => void;
  onRegisterOutcome: (caseId: string, nextStage: number, note: string) => void;
  onRemindDocument: (caseId: string, docName: string) => void;
}

function docStatusTone(status: CaseDocument['status']): UrgencyTone {
  switch (status) {
    case 'Verificato':
    case 'Caricata':
    case 'Firmata':
      return 'success';
    case 'Da rinnovare':
    case 'In attesa':
      return 'warning';
    case 'Mancante':
      return 'danger';
  }
}

export function CaseDetailView({
  caseRecord,
  onNavigate,
  onConfirmPassportField,
  onToggleRevealPassport,
  onSendPec,
  onRegisterOutcome,
  onRemindDocument,
}: CaseDetailViewProps) {
  const [pecModalOpen, setPecModalOpen] = useState(false);
  const [pecText, setPecText] = useState(caseRecord.pecDraftText);
  const [outcomeModalOpen, setOutcomeModalOpen] = useState(false);
  const [outcomeStage, setOutcomeStage] = useState(Math.min(7, caseRecord.currentStage + 1));
  const [outcomeNote, setOutcomeNote] = useState('');
  const [previewDoc, setPreviewDoc] = useState<CaseDocument | null>(null);
  const [exportSuccess, setExportSuccess] = useState(false);

  const isYoussefCase = caseRecord.id === 'pr_7Hk2Qm';

  useEffect(() => {
    setPecText(caseRecord.pecDraftText);
    setOutcomeStage(Math.min(7, caseRecord.currentStage + 1));
  }, [caseRecord.id, caseRecord.currentStage, caseRecord.pecDraftText]);

  const completedDocs = caseRecord.documents.filter(
    (d) => d.status !== 'Mancante' && d.status !== 'In attesa'
  ).length;
  const unconfirmedMrzCount = caseRecord.passportFields.filter((f) => !f.confirmed).length;

  const handlePecSend = () => {
    onSendPec(caseRecord.id, pecText);
    setPecModalOpen(false);
  };

  const handleOutcomeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onRegisterOutcome(caseRecord.id, outcomeStage, outcomeNote || 'Aggiornamento stato pratica.');
    setOutcomeNote('');
    setOutcomeModalOpen(false);
  };

  const handleExportAudit = () => {
    const lines = [
      `RIVA — REGISTRO AUDIT PRATICA ${caseRecord.id}`,
      `Candidato: ${caseRecord.candidateName} (${caseRecord.role})`,
      `Azienda: ${caseRecord.company} (${caseRecord.companyCity})`,
      `Canale: ${caseRecord.channelFullLabel}`,
      `Fase corrente: ${caseRecord.currentStage}/7 · ${caseRecord.stageName}`,
      `Responsabile: ${caseRecord.owner}`,
      '',
      '--- REGISTRO ATTIVITÀ IMMUTABILE ---',
      ...caseRecord.activityLog.map(
        (entry) => `[${entry.timestamp}] [${entry.actorType}] ${entry.actorName}: ${entry.message}`
      ),
    ];
    try {
      const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `riva-audit-${caseRecord.id}.txt`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      // Ignore download restrictions in sandboxed environments
    }
    setExportSuccess(true);
    setTimeout(() => setExportSuccess(false), 2600);
  };

  return (
    <div className="space-y-5">
      {/* Case Header Card */}
      <div className="bg-white dark:bg-[#11151B] border border-[#E7E8EB] dark:border-[#1E2530] rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-4 min-w-0">
          <AvatarBadge initials={caseRecord.initials} tint={caseRecord.avatarTint} size="lg" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <h1 className="text-[22px] font-display font-semibold tracking-tight text-[#0E1116] dark:text-[#F3F5F8]">
                {caseRecord.candidateName}
              </h1>
              <span className="font-mono text-xs text-[#6B7280] dark:text-[#8A94A6]">
                {caseRecord.id}
              </span>
            </div>
            <div className="text-sm text-[#4B5361] dark:text-[#94A3B8] mt-0.5">
              {caseRecord.role} · {caseRecord.company} · {caseRecord.companyCity}
            </div>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#6B7280] dark:text-[#8A94A6] mt-2">
              <span className="font-medium text-[#0B6E66] dark:text-[#5EEAD4] whitespace-nowrap">
                {caseRecord.channelFullLabel}
              </span>
              <span className="whitespace-nowrap">· {caseRecord.languages}</span>
              <span className="whitespace-nowrap">· Responsabile: {caseRecord.owner}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {isYoussefCase && (
            <>
              <button
                type="button"
                onClick={() => onNavigate('candidate-archive')}
                className="h-9 px-3 rounded-lg border border-[#D5D8DD] dark:border-[#2A3443] bg-white dark:bg-[#161C24] hover:bg-[#F5F6F8] dark:hover:bg-[#1E2632] text-xs font-medium text-[#0E1116] dark:text-[#E2E8F0] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <FolderOpen className="w-3.5 h-3.5 text-[#6B7280]" />
                <span>Archivio candidato</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('candidate-app')}
                className="h-9 px-3 rounded-lg border border-[#D5D8DD] dark:border-[#2A3443] bg-white dark:bg-[#161C24] hover:bg-[#F5F6F8] dark:hover:bg-[#1E2632] text-xs font-medium text-[#0E1116] dark:text-[#E2E8F0] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <Smartphone className="w-3.5 h-3.5 text-[#6B7280]" />
                <span>Vista candidato</span>
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => onNavigate('messages')}
            className="h-9 px-3 rounded-lg border border-[#D5D8DD] dark:border-[#2A3443] bg-white dark:bg-[#161C24] hover:bg-[#F5F6F8] dark:hover:bg-[#1E2632] text-xs font-medium text-[#0E1116] dark:text-[#E2E8F0] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <MessageSquare className="w-3.5 h-3.5 text-[#6B7280]" />
            <span>WhatsApp</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setOutcomeStage(Math.min(7, caseRecord.currentStage + 1));
              setOutcomeModalOpen(true);
            }}
            className="h-9 px-3.5 rounded-lg bg-[#0B6E66] hover:bg-[#08564F] text-white text-xs font-medium transition-colors whitespace-nowrap"
          >
            Registra esito
          </button>
        </div>
      </div>

      {/* Animated 7-Stage Stepper + PEC Alert */}
      <div className="bg-white dark:bg-[#11151B] border border-[#E7E8EB] dark:border-[#1E2530] rounded-xl p-5 space-y-5">
        <div className="overflow-x-auto pb-1">
          <ol className="grid grid-cols-7 min-w-[740px] gap-2 relative">
            {caseRecord.stages.map((st, idx) => {
              const isDone = st.step < caseRecord.currentStage;
              const isCurrent = st.step === caseRecord.currentStage;

              return (
                <li key={st.step} className="relative flex flex-col">
                  <div className="flex items-center">
                    <motion.div
                      initial={false}
                      animate={{
                        scale: isCurrent ? 1.05 : 1,
                      }}
                      transition={{ duration: 0.25 }}
                      className={`w-7 h-7 rounded-lg font-mono text-xs font-semibold flex items-center justify-center shrink-0 transition-colors ${
                        isCurrent
                          ? 'bg-[#0B6E66] text-white shadow-sm shadow-[#0B6E66]/25'
                          : isDone
                            ? 'bg-[#E6F3F1] text-[#0B6E66] dark:bg-[#0F2E2B] dark:text-[#5EEAD4]'
                            : 'bg-[#F3F4F6] text-[#6B7280] dark:bg-[#1B222C] dark:text-[#7D8798]'
                      }`}
                    >
                      {isDone ? <Check className="w-3.5 h-3.5" /> : st.step}
                    </motion.div>

                    {idx < caseRecord.stages.length - 1 && (
                      <div className="h-[2px] flex-1 mx-2 bg-[#ECEDF0] dark:bg-[#1E2530] overflow-hidden rounded-full">
                        <motion.div
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: isDone ? 1 : 0 }}
                          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                          style={{ transformOrigin: 'left' }}
                          className="h-full w-full bg-[#0B6E66]/55 dark:bg-[#14B8A6]/60"
                        />
                      </div>
                    )}
                  </div>

                  <div className="mt-2.5 pr-2">
                    <div
                      className={`text-xs font-semibold ${
                        isCurrent
                          ? 'text-[#0E1116] dark:text-white'
                          : isDone
                            ? 'text-[#374151] dark:text-[#CBD5E1]'
                            : 'text-[#6B7280] dark:text-[#7D8798]'
                      }`}
                    >
                      {st.label}
                    </div>
                    <div className="text-[11px] text-[#6B7280] dark:text-[#7D8798] mt-0.5 leading-snug">
                      {st.subtitle}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Urgent PEC Reminder Banner */}
        {caseRecord.currentStage === 4 && (caseRecord.isDelayed || caseRecord.pecReminderSent) && (
          <div
            className={`rounded-lg px-4 py-3 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
              caseRecord.pecReminderSent
                ? 'bg-[#E8F6EE]/60 dark:bg-[#0E281C] border-[#B7E4C7] dark:border-[#1E4D35]'
                : 'bg-[#FEF2F2]/80 dark:bg-[#2A1416] border-[#FCD5D3] dark:border-[#532125]'
            }`}
          >
            <div className="flex items-start sm:items-center gap-2.5 text-xs leading-relaxed">
              <AlertCircle
                className={`w-4 h-4 shrink-0 mt-0.5 sm:mt-0 ${
                  caseRecord.pecReminderSent
                    ? 'text-[#067647] dark:text-[#34D399]'
                    : 'text-[#B42318] dark:text-[#F87171]'
                }`}
              />
              {caseRecord.pecReminderSent ? (
                <span className="text-[#067647] dark:text-[#6EE7B7] font-medium">
                  Sollecito PEC inviato oggi allo Sportello Unico di {caseRecord.companyCity} e registrato nel log della pratica.
                </span>
              ) : (
                <span className="text-[#7A1C16] dark:text-[#FECACA]">
                  <strong className="font-semibold">
                    {isYoussefCase
                      ? 'Il termine di 60 giorni per il nulla osta scade domani (01/12).'
                      : `Termine nulla osta in scadenza (${caseRecord.nextDeadlineLabel}).`}
                  </strong>{' '}
                  L’Agente Scadenze ha preparato un sollecito PEC per lo Sportello Unico di {caseRecord.companyCity}.
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                setPecText(caseRecord.pecDraftText);
                setPecModalOpen(true);
              }}
              className="h-8 px-3 rounded-lg border border-[#D5D8DD] dark:border-[#3A2C2F] bg-white dark:bg-[#171D26] hover:bg-[#F7F8FA] dark:hover:bg-[#1E2632] text-xs font-medium text-[#0E1116] dark:text-[#F3F5F8] transition-colors whitespace-nowrap shrink-0"
            >
              {caseRecord.pecReminderSent ? 'Vedi PEC inviata' : 'Rivedi il sollecito'}
            </button>
          </div>
        )}
      </div>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left 8 columns: Documents + Passport MRZ */}
        <div className="xl:col-span-8 space-y-5">
          {/* Documents Checklist */}
          <section className="bg-white dark:bg-[#11151B] border border-[#E7E8EB] dark:border-[#1E2530] rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#ECEDF0] dark:border-[#1E2530] flex items-center justify-between gap-4">
              <h2 className="text-[15px] font-display font-semibold text-[#0E1116] dark:text-[#F3F5F8]">
                Documenti per il canale {caseRecord.channelType === 'art23' ? 'Art. 23' : 'B2020'}
              </h2>
              <div className="flex items-center gap-3">
                <div className="w-20 h-1.5 rounded-full bg-[#E5E7EB] dark:bg-[#232B37] overflow-hidden">
                  <div
                    className="h-full bg-[#0B6E66] dark:bg-[#14B8A6] transition-all duration-300"
                    style={{
                      width: `${Math.round((completedDocs / Math.max(1, caseRecord.documents.length)) * 100)}%`,
                    }}
                  />
                </div>
                <span className="font-mono text-xs text-[#6B7280] dark:text-[#94A3B8]">
                  {completedDocs}/{caseRecord.documents.length}
                </span>
              </div>
            </div>

            <div className="divide-y divide-[#F1F2F5] dark:divide-[#1A202B]">
              {caseRecord.documents.map((doc) => (
                <div
                  key={doc.id}
                  className="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F9FAFB] dark:hover:bg-[#161C25] transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0 sm:w-[40%]">
                    <FileText className="w-4 h-4 text-[#9CA3AF] shrink-0" />
                    <span className="text-[13px] font-medium text-[#0E1116] dark:text-[#F3F5F8] truncate">
                      {doc.name}
                    </span>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 flex-1 min-w-0">
                    <div className="sm:w-28">
                      <StatusIndicator label={doc.status} tone={docStatusTone(doc.status)} />
                    </div>
                    <span className="text-xs text-[#6B7280] dark:text-[#8A94A6] truncate flex-1 hidden md:block">
                      {doc.sourceNote}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (doc.actionLabel === 'Vedi dati') {
                          document
                            .getElementById('passport-mrz-card')
                            ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        } else if (
                          doc.actionLabel === 'Sollecita' ||
                          doc.actionLabel === 'Chiedi ancora' ||
                          doc.actionLabel === 'Chiedi'
                        ) {
                          onRemindDocument(caseRecord.id, doc.name);
                        } else {
                          setPreviewDoc(doc);
                        }
                      }}
                      className="h-7 px-2.5 rounded-md border border-[#D5D8DD] dark:border-[#2A3443] bg-white dark:bg-[#161C24] hover:bg-[#F3F4F6] dark:hover:bg-[#212936] text-xs font-medium text-[#374151] dark:text-[#CBD5E1] transition-colors whitespace-nowrap shrink-0"
                    >
                      {doc.actionLabel}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Passport MRZ Field-by-Field Confirmation */}
          <section
            id="passport-mrz-card"
            className="bg-white dark:bg-[#11151B] border border-[#E7E8EB] dark:border-[#1E2530] rounded-xl p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[15px] font-display font-semibold text-[#0E1116] dark:text-[#F3F5F8]">
                Dati letti dal passaporto
              </h2>
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4F46E5] dark:text-[#818CF8]">
                <Cpu className="w-3.5 h-3.5" />
                <span>
                  Agente Documenti ·{' '}
                  {unconfirmedMrzCount === 0
                    ? 'tutti i campi confermati'
                    : `${unconfirmedMrzCount} ${unconfirmedMrzCount === 1 ? 'campo' : 'campi'} da confermare`}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {caseRecord.passportFields.map((field) => {
                const isNumber = field.key === 'number';
                const shownValue =
                  isNumber && !caseRecord.passportNumberRevealed && field.maskedValue
                    ? field.maskedValue
                    : field.value;

                return (
                  <div
                    key={field.key}
                    className={`p-3.5 rounded-lg border transition-colors ${
                      !field.confirmed
                        ? 'bg-[#FAFBFF] dark:bg-[#141729] border-[#C7D2FE] dark:border-[#323870]'
                        : 'bg-[#FBFBFD] dark:bg-[#141A22] border-[#ECEDF0] dark:border-[#1E2530]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-[#6B7280] dark:text-[#8A94A6] tracking-wide">
                        {field.label}
                      </span>
                      {isNumber && (
                        <button
                          type="button"
                          onClick={() => onToggleRevealPassport(caseRecord.id)}
                          aria-label={
                            caseRecord.passportNumberRevealed
                              ? 'Nascondi numero passaporto'
                              : 'Mostra numero passaporto completo'
                          }
                          className="text-[11px] text-[#6B7280] hover:text-[#0E1116] dark:hover:text-white inline-flex items-center gap-1"
                        >
                          {caseRecord.passportNumberRevealed ? (
                            <EyeOff className="w-3.5 h-3.5" />
                          ) : (
                            <Eye className="w-3.5 h-3.5" />
                          )}
                        </button>
                      )}
                    </div>

                    <div className="font-mono text-sm font-semibold text-[#0E1116] dark:text-white mt-1 tracking-tight">
                      {shownValue}
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <div className="w-10 h-1 rounded-full bg-[#E5E7EB] dark:bg-[#232B37] overflow-hidden">
                          <div
                            className="h-full bg-[#067647] dark:bg-[#34D399]"
                            style={{ width: `${field.confidence}%` }}
                          />
                        </div>
                        <span className="font-mono text-[11px] text-[#6B7280] dark:text-[#8A94A6]">
                          {field.confidence}%
                        </span>
                      </div>

                      {field.confirmed ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#067647] dark:text-[#34D399]">
                          <Check className="w-3.5 h-3.5" />
                          <span>Confermato</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onConfirmPassportField(caseRecord.id, field.key)}
                          aria-label={`Conferma ${field.label}`}
                          className="h-7 px-2.5 rounded-md bg-[#0B6E66] hover:bg-[#08564F] text-white text-xs font-medium transition-colors"
                        >
                          Conferma
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-2 text-xs text-[#6B7280] dark:text-[#8A94A6] pt-1">
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>
                Numero mascherato: chi lo visualizza per intero viene registrato nel log.
              </span>
            </div>
          </section>
        </div>

        {/* Right 4 columns: Scadenze + Immutable Activity Log */}
        <div className="xl:col-span-4 space-y-5">
          {/* Deadlines */}
          <section className="bg-white dark:bg-[#11151B] border border-[#E7E8EB] dark:border-[#1E2530] rounded-xl p-4 space-y-3">
            <h2 className="text-[15px] font-display font-semibold text-[#0E1116] dark:text-[#F3F5F8]">
              Scadenze
            </h2>
            <div className="space-y-2.5">
              {caseRecord.deadlines.map((dl) => (
                <div
                  key={dl.id}
                  className="flex items-center justify-between gap-3 py-2 border-b last:border-b-0 border-[#F1F2F5] dark:border-[#1A202B]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-lg flex flex-col items-center justify-center shrink-0 font-mono ${
                        dl.tone === 'danger'
                          ? 'bg-[#FEF2F2] text-[#B42318] dark:bg-[#2F1515] dark:text-[#F87171]'
                          : dl.tone === 'warning'
                            ? 'bg-[#FEF3E6] text-[#B54708] dark:bg-[#2D1D0D] dark:text-[#FBBF24]'
                            : 'bg-[#F3F4F6] text-[#374151] dark:bg-[#1B222C] dark:text-[#CBD5E1]'
                      }`}
                    >
                      <span className="text-xs font-semibold leading-none">{dl.day}</span>
                      <span className="text-[9px] mt-0.5">{dl.month}</span>
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#0E1116] dark:text-[#F3F5F8] truncate">
                        {dl.title}
                      </div>
                      <div className="text-[11px] text-[#6B7280] dark:text-[#8A94A6] truncate">
                        {dl.subtitle}
                      </div>
                    </div>
                  </div>
                  <StatusIndicator label={dl.badgeText} tone={dl.tone} />
                </div>
              ))}
            </div>
          </section>

          {/* Immutable Activity Log */}
          <section className="bg-white dark:bg-[#11151B] border border-[#E7E8EB] dark:border-[#1E2530] rounded-xl overflow-hidden">
            <div className="px-4 py-3.5 border-b border-[#ECEDF0] dark:border-[#1E2530] flex items-center justify-between">
              <h2 className="text-[15px] font-display font-semibold text-[#0E1116] dark:text-[#F3F5F8]">
                Registro attività
              </h2>
              <button
                type="button"
                onClick={handleExportAudit}
                className="text-xs font-medium text-[#0B6E66] dark:text-[#5EEAD4] hover:underline inline-flex items-center gap-1"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{exportSuccess ? 'Report scaricato' : 'Esporta registro'}</span>
              </button>
            </div>

            <div className="p-4 space-y-4 max-h-[420px] overflow-y-auto">
              {caseRecord.activityLog.map((entry) => (
                <div key={entry.id} className="flex items-start gap-2.5 text-xs">
                  <span
                    aria-hidden="true"
                    className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${
                      entry.actorType === 'AGENTE'
                        ? 'bg-[#4F46E5] dark:bg-[#818CF8]'
                        : entry.actorType === 'PERSONA'
                          ? 'bg-[#0B6E66] dark:bg-[#14B8A6]'
                          : 'bg-[#9CA3AF]'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#0E1116] dark:text-[#F3F5F8] truncate">
                        <span
                          className={`mr-1.5 font-mono text-[10px] font-medium ${
                            entry.actorType === 'AGENTE'
                              ? 'text-[#4F46E5] dark:text-[#818CF8]'
                              : entry.actorType === 'PERSONA'
                                ? 'text-[#0B6E66] dark:text-[#5EEAD4]'
                                : 'text-[#6B7280]'
                          }`}
                        >
                          {entry.actorType}
                        </span>
                        {entry.actorName}
                      </span>
                      <span className="font-mono text-[10px] text-[#6B7280] dark:text-[#7D8798] shrink-0">
                        {entry.timestamp}
                      </span>
                    </div>
                    <p className="text-[#4B5361] dark:text-[#94A3B8] mt-0.5 leading-relaxed">
                      {entry.message}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="px-4 py-2.5 bg-[#FBFBFD] dark:bg-[#0E1218] border-t border-[#ECEDF0] dark:border-[#1E2530] text-[11px] text-[#6B7280] dark:text-[#8A94A6]">
              Registro non modificabile · esportabile in PDF per controlli e ispezioni
            </div>
          </section>
        </div>
      </div>

      {/* PEC Sollecito Review Modal */}
      <ModalDialog
        open={pecModalOpen}
        onClose={() => setPecModalOpen(false)}
        title="Sollecito PEC — Sportello Unico di Monza"
        subtitle="Preparato da Agente Scadenze · verifica il testo prima dell’invio certificato."
        maxWidth="max-w-xl"
      >
        <div className="space-y-4">
          <div className="text-xs text-[#4B5361] dark:text-[#94A3B8] space-y-1">
            <div>
              <span className="text-[#6B7280]">Destinatario: </span>
              <span className="font-mono text-[#0E1116] dark:text-[#E2E8F0]">
                sui.pref_monzabrianza@pec.interno.it
              </span>
            </div>
            <div>
              <span className="text-[#6B7280]">Allegati: </span>
              <span>Ricevuta Portale ALI #MB-2026-88412.pdf</span>
            </div>
          </div>

          <label className="sr-only" htmlFor="pec-body">
            Testo sollecito PEC
          </label>
          <textarea
            id="pec-body"
            rows={8}
            value={pecText}
            onChange={(e) => setPecText(e.target.value)}
            className="w-full p-3 rounded-lg bg-[#F9FAFB] dark:bg-[#0D1117] border border-[#D5D8DD] dark:border-[#2A3443] text-xs leading-relaxed text-[#0E1116] dark:text-[#F3F5F8] focus:outline-none focus:ring-2 focus:ring-[#0B6E66]/30"
          />

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#ECEDF0] dark:border-[#1E2530]">
            <button
              type="button"
              onClick={() => setPecModalOpen(false)}
              className="h-9 px-3.5 rounded-lg border border-[#D5D8DD] dark:border-[#2A3443] text-xs font-medium text-[#4B5361] dark:text-[#CBD5E1]"
            >
              Chiudi
            </button>
            {!caseRecord.pecReminderSent && (
              <button
                type="button"
                onClick={handlePecSend}
                className="h-9 px-4 rounded-lg bg-[#0B6E66] hover:bg-[#08564F] text-white text-xs font-medium inline-flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Approva e invia PEC</span>
              </button>
            )}
          </div>
        </div>
      </ModalDialog>

      {/* Register Outcome Modal */}
      <ModalDialog
        open={outcomeModalOpen}
        onClose={() => setOutcomeModalOpen(false)}
        title="Registra esito pratica"
        subtitle={`${caseRecord.candidateName} · ${caseRecord.id}`}
      >
        <form onSubmit={handleOutcomeSubmit} className="space-y-4">
          <div>
            <label htmlFor="stage-select" className="block text-xs font-medium text-[#374151] dark:text-[#CBD5E1] mb-1.5">
              Aggiorna fase della pratica
            </label>
            <select
              id="stage-select"
              value={outcomeStage}
              onChange={(e) => setOutcomeStage(Number(e.target.value))}
              className="w-full h-9 px-3 rounded-lg bg-white dark:bg-[#0F141B] border border-[#D5D8DD] dark:border-[#2A3443] text-sm text-[#0E1116] dark:text-white"
            >
              {caseRecord.stages.map((s) => (
                <option key={s.step} value={s.step}>
                  {s.step}/7 · {s.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="outcome-note" className="block text-xs font-medium text-[#374151] dark:text-[#CBD5E1] mb-1.5">
              Nota per il registro attività
            </label>
            <textarea
              id="outcome-note"
              rows={3}
              value={outcomeNote}
              onChange={(e) => setOutcomeNote(e.target.value)}
              placeholder="es. Nulla osta rilasciato dalla Prefettura di Monza, fissare appuntamento visto a Casablanca."
              className="w-full p-3 rounded-lg bg-white dark:bg-[#0F141B] border border-[#D5D8DD] dark:border-[#2A3443] text-xs text-[#0E1116] dark:text-white"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#ECEDF0] dark:border-[#1E2530]">
            <button
              type="button"
              onClick={() => setOutcomeModalOpen(false)}
              className="h-9 px-3.5 rounded-lg border border-[#D5D8DD] dark:border-[#2A3443] text-xs font-medium text-[#4B5361] dark:text-[#CBD5E1]"
            >
              Annulla
            </button>
            <button
              type="submit"
              className="h-9 px-4 rounded-lg bg-[#0B6E66] hover:bg-[#08564F] text-white text-xs font-medium"
            >
              Salva esito
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Document Preview Modal */}
      <ModalDialog
        open={!!previewDoc}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc?.name ?? ''}
        subtitle={previewDoc ? `${previewDoc.sourceNote} · aggiornato ${previewDoc.updatedAt}` : ''}
      >
        {previewDoc && (
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-[#F7F8FA] dark:bg-[#0E131A] border border-[#E7E8EB] dark:border-[#1E2530] text-xs text-[#374151] dark:text-[#CBD5E1] leading-relaxed">
              {previewDoc.previewSummary}
            </div>
            <div className="flex items-center justify-between text-xs text-[#6B7280]">
              <StatusIndicator label={previewDoc.status} tone={docStatusTone(previewDoc.status)} />
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="h-8 px-3 rounded-lg bg-[#0B6E66] text-white font-medium"
              >
                Chiudi anteprima
              </button>
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
}
