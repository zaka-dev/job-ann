import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Check,
  Upload,
  MessageSquare,
  Download,
  Share2,
  Cpu,
  Lock,
  Copy,
  Sparkles,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react';
import type { ArchiveCategory, ArchiveFile, RouteView, ShareLinkPackage } from '../types';
import { AvatarBadge, ModalDialog } from '../components/ui/Primitives';
import { ArchiveThumbnailVisual, InteractiveVideoPlayer } from '../components/ui/MediaThumbnails';

interface CandidateArchiveViewProps {
  files: ArchiveFile[];
  batchConfirmed: boolean;
  sharePackages: ShareLinkPackage[];
  youssefMessagesCount?: number;
  youssefStageSummary?: string;
  onNavigate: (route: RouteView) => void;
  onConfirmBatch: () => void;
  onSimulateWhatsAppArrival: () => void;
  onConfirmIncomingFile: (fileId: string, category: ArchiveCategory) => void;
  onCreateSharePackage: (fileIds: string[], companyName: string, expiryDays: number) => ShareLinkPackage;
}

function parseFileSizeMb(sizeStr: string): number {
  const normalized = sizeStr.replace(',', '.').trim().toUpperCase();
  const num = parseFloat(normalized);
  if (Number.isNaN(num)) return 0;
  if (normalized.includes('KB')) return num / 1024;
  return num;
}

const FILTER_OPTIONS: { id: 'all' | ArchiveCategory; label: string }[] = [
  { id: 'all', label: 'Tutti' },
  { id: 'video-pratiche', label: 'Video prove pratiche' },
  { id: 'video-presentazione', label: 'Video presentazione' },
  { id: 'foto', label: 'Foto' },
  { id: 'identita', label: 'Identità' },
  { id: 'studio-lavoro', label: 'Studio e lavoro' },
  { id: 'audio', label: 'Audio' },
];

export function CandidateArchiveView({
  files,
  batchConfirmed,
  sharePackages,
  youssefMessagesCount = 5,
  youssefStageSummary = '4/7 Nulla osta',
  onNavigate,
  onConfirmBatch,
  onSimulateWhatsAppArrival,
  onConfirmIncomingFile,
  onCreateSharePackage,
}: CandidateArchiveViewProps) {
  const [activeSubTab, setActiveSubTab] = useState<'archivio' | 'panoramica' | 'note'>('archivio');
  const [categoryFilter, setCategoryFilter] = useState<'all' | ArchiveCategory>('all');
  const [selectedFileId, setSelectedFileId] = useState<string>(files[0]?.id ?? 'arc_1');
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [currentTime, setCurrentTime] = useState(82);
  const [isPlaying, setIsPlaying] = useState(true);
  const [playbackRate, setPlaybackRate] = useState(1);

  // Share link modal state
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [shareCompany, setShareCompany] = useState('Meccanica Brianza Srl');
  const [shareExpiry, setShareExpiry] = useState(14);
  const [createdPkg, setCreatedPkg] = useState<ShareLinkPackage | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // Category override for incoming agent proposal
  const [overrideCategory, setOverrideCategory] = useState<ArchiveCategory>('studio-lavoro');

  const selectedFile = useMemo(
    () => files.find((f) => f.id === selectedFileId) ?? files[0],
    [files, selectedFileId]
  );

  // Auto-select newly arrived simulated WhatsApp file
  useEffect(() => {
    const analyzingOrProposed = files.find(
      (f) => f.analyzingStage === 'scanning' || f.analyzingStage === 'extracting' || f.analyzingStage === 'ready'
    );
    if (analyzingOrProposed) {
      setSelectedFileId(analyzingOrProposed.id);
      if (analyzingOrProposed.agentSuggestion) {
        setOverrideCategory(analyzingOrProposed.agentSuggestion.suggestedCategory);
      }
    }
  }, [files]);

  // Smooth video/audio playback timer
  useEffect(() => {
    if (!isPlaying || !selectedFile) return;
    if (selectedFile.kind !== 'VIDEO' && selectedFile.kind !== 'AUDIO') return;
    const maxSec = selectedFile.durationSec ?? 134;
    const timer = window.setInterval(() => {
      setCurrentTime((prev) => {
        const next = prev + 0.25 * playbackRate;
        if (next >= maxSec) {
          return 0;
        }
        return next;
      });
    }, 250);
    return () => window.clearInterval(timer);
  }, [isPlaying, selectedFile, playbackRate]);

  const filteredFiles = useMemo(() => {
    if (categoryFilter === 'all') return files;
    return files.filter((f) => f.category === categoryFilter);
  }, [files, categoryFilter]);

  const filteredTotalMb = useMemo(() => {
    const sum = filteredFiles.reduce((acc, f) => acc + parseFileSizeMb(f.size), 0);
    return sum >= 10 ? Math.round(sum).toString() : sum.toFixed(1).replace('.', ',');
  }, [filteredFiles]);

  const counts = useMemo(() => {
    const wa = files.filter((f) => f.source === 'WhatsApp').length;
    const email = files.filter((f) => f.source === 'Email').length;
    const partner = files.filter((f) => f.source === 'Partner Casablanca').length;
    return { wa, email, partner, duplicates: 3 };
  }, [files]);

  const candidateShareFiles = useMemo(() => {
    const ids = checkedIds.length > 0 ? checkedIds : selectedFile ? [selectedFile.id] : [];
    return files.filter((f) => ids.includes(f.id));
  }, [files, checkedIds, selectedFile]);

  const shareableFiles = useMemo(
    () => candidateShareFiles.filter((f) => f.shareableWithCompanies),
    [candidateShareFiles]
  );

  const blockedIdentityFiles = useMemo(
    () => candidateShareFiles.filter((f) => !f.shareableWithCompanies),
    [candidateShareFiles]
  );

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleOpenShareModal = (initialIds?: string[]) => {
    if (initialIds && initialIds.length > 0) {
      setCheckedIds(initialIds);
    }
    setCreatedPkg(null);
    setCopiedLink(false);
    setShareModalOpen(true);
  };

  const handleGenerateShareLink = (e: React.FormEvent) => {
    e.preventDefault();
    const ids = shareableFiles.map((f) => f.id);
    if (ids.length === 0) return;
    const pkg = onCreateSharePackage(ids, shareCompany, shareExpiry);
    setCreatedPkg(pkg);
  };

  const handleCopyUrl = (url: string) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const unconfirmedCount = files.filter((f) => f.needsConfirmation).length;

  return (
    <div className="space-y-5 pb-16">
      {/* Candidate Header */}
      <div className="bg-white dark:bg-[#11151B] border border-[#E7E8EB] dark:border-[#1E2530] rounded-xl overflow-hidden">
        <div className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-4 min-w-0">
            <AvatarBadge initials="YE" tint="teal" size="lg" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-[22px] font-display font-semibold tracking-tight text-[#0E1116] dark:text-[#F3F5F8]">
                  Youssef El Amrani
                </h1>
                <span className="font-mono text-xs text-[#6B7280] dark:text-[#8A94A6]">
                  cand_4Rf8Zx
                </span>
              </div>
              <div className="text-xs text-[#4B5361] dark:text-[#94A3B8] mt-1">
                Saldatore TIG · Casablanca · FR, darija, italiano A2 ·{' '}
                <span className="font-mono">+212 6•• ••• 821</span>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-xs">
                <button
                  type="button"
                  onClick={() => onNavigate('case-detail')}
                  className="font-medium text-[#0B6E66] dark:text-[#5EEAD4] hover:underline"
                >
                  Pratica pr_7Hk2Qm · {youssefStageSummary} →
                </button>
                <span className="text-[#D1D5DB] dark:text-[#334155]">·</span>
                <span className="text-[#6B7280] dark:text-[#8A94A6]">
                  Consenso privacy 12/06/2026
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onSimulateWhatsAppArrival}
              className="h-9 px-3.5 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-medium inline-flex items-center gap-1.5 shadow-xs shadow-[#4F46E5]/25 transition-colors whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Simula arrivo WhatsApp</span>
            </button>
            <button
              type="button"
              onClick={() => handleOpenShareModal(selectedFile ? [selectedFile.id] : [])}
              className="h-9 px-3 rounded-lg border border-[#D5D8DD] dark:border-[#2A3443] bg-white dark:bg-[#161C24] hover:bg-[#F5F6F8] dark:hover:bg-[#1E2632] text-xs font-medium text-[#0E1116] dark:text-[#E2E8F0] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5 text-[#6B7280]" />
              <span>Crea link azienda</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('messages')}
              className="h-9 px-3 rounded-lg border border-[#D5D8DD] dark:border-[#2A3443] bg-white dark:bg-[#161C24] hover:bg-[#F5F6F8] dark:hover:bg-[#1E2632] text-xs font-medium text-[#0E1116] dark:text-[#E2E8F0] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <MessageSquare className="w-3.5 h-3.5 text-[#6B7280]" />
              <span>WhatsApp</span>
            </button>
          </div>
        </div>

        {/* Profile Tabs */}
        <div className="px-5 border-t border-[#ECEDF0] dark:border-[#1E2530] flex items-center gap-6 text-xs font-medium">
          {(
            [
              { id: 'panoramica', label: 'Panoramica' },
              { id: 'archivio', label: `Archivio ${files.length}` },
              { id: 'note', label: 'Note' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveSubTab(t.id)}
              className={`py-3 border-b-2 transition-colors whitespace-nowrap ${
                activeSubTab === t.id
                  ? 'border-[#0B6E66] text-[#0B6E66] dark:border-[#14B8A6] dark:text-[#5EEAD4]'
                  : 'border-transparent text-[#6B7280] hover:text-[#0E1116] dark:text-[#8A94A6] dark:hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => onNavigate('case-detail')}
            className="py-3 border-b-2 border-transparent text-[#6B7280] hover:text-[#0E1116] dark:text-[#8A94A6] dark:hover:text-white whitespace-nowrap"
          >
            Pratiche 1
          </button>
          <button
            type="button"
            onClick={() => onNavigate('messages')}
            className="py-3 border-b-2 border-transparent text-[#6B7280] hover:text-[#0E1116] dark:text-[#8A94A6] dark:hover:text-white whitespace-nowrap"
          >
            Messaggi {youssefMessagesCount}
          </button>
        </div>
      </div>

      {activeSubTab === 'panoramica' && (
        <div className="bg-white dark:bg-[#11151B] border border-[#E7E8EB] dark:border-[#1E2530] rounded-xl p-6 grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
          <div className="space-y-3">
            <h2 className="font-display font-semibold text-[#0E1116] dark:text-white">
              Profilo professionale
            </h2>
            <p className="text-xs text-[#4B5361] dark:text-[#94A3B8] leading-relaxed">
              5 anni di esperienza verificata nella saldatura TIG su tubazioni e carpenteria in acciaio inox AISI 304/316 presso officina meccanica a Casablanca. Lettura autonoma del disegno tecnico e certificazione linguistica italiano A2.
            </p>
            <div className="text-xs text-[#6B7280] space-y-1 pt-2 border-t border-[#ECEDF0] dark:border-[#1E2530]">
              <div>Disponibilità trasferimento: immediata al rilascio del visto</div>
              <div>Sede assegnata: Meccanica Brianza Srl (Monza)</div>
              <div>Alloggio: foresteria aziendale confermata da gennaio</div>
            </div>
          </div>
          <div className="space-y-3">
            <h2 className="font-display font-semibold text-[#0E1116] dark:text-white">
              Pacchetti condivisi con aziende ({sharePackages.length})
            </h2>
            {sharePackages.length === 0 ? (
              <p className="text-xs text-[#6B7280] dark:text-[#8A94A6]">
                Nessun link ancora generato. Vai nella scheda Archivio per selezionare video e documenti e creare un link protetto per l’azienda.
              </p>
            ) : (
              <div className="space-y-2">
                {sharePackages.map((pkg) => (
                  <div
                    key={pkg.id}
                    className="p-3 rounded-lg border border-[#ECEDF0] dark:border-[#1E2530] flex items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <div className="font-medium text-[#0E1116] dark:text-white">
                        {pkg.companyName} · {pkg.fileIds.length} file
                      </div>
                      <div className="font-mono text-[11px] text-[#0B6E66] dark:text-[#5EEAD4]">
                        {pkg.url}
                      </div>
                    </div>
                    <span className="text-[11px] text-[#6B7280]">scade in {pkg.expiryDays} gg</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeSubTab === 'note' && (
        <div className="bg-white dark:bg-[#11151B] border border-[#E7E8EB] dark:border-[#1E2530] rounded-xl p-6 space-y-3">
          <h2 className="text-sm font-display font-semibold text-[#0E1116] dark:text-white">
            Note interne operatore
          </h2>
          <p className="text-xs text-[#4B5361] dark:text-[#94A3B8] leading-relaxed">
            28/11 — Youssef ha confermato con nota vocale l’appuntamento per il rinnovo del passaporto in prefettura a Casablanca. Ottimo riscontro dall’officina Meccanica Brianza sul video della prova TIG.
          </p>
        </div>
      )}

      {activeSubTab === 'archivio' && (
        <>
          {/* Auto-Save Summary Strip */}
          <div className="bg-white dark:bg-[#11151B] border border-[#E7E8EB] dark:border-[#1E2530] rounded-xl px-5 py-3.5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div className="lg:col-span-5">
              <div className="text-xs font-semibold text-[#0E1116] dark:text-[#F3F5F8]">
                Salvataggio automatico attivo
              </div>
              <div className="text-xs text-[#6B7280] dark:text-[#8A94A6] mt-0.5">
                Ogni file che arriva viene salvato qui, nell’originale. Nessuno deve scaricarlo a mano.
              </div>
            </div>
            <div className="lg:col-span-7 grid grid-cols-4 gap-3 border-t lg:border-t-0 lg:border-l border-[#ECEDF0] dark:border-[#1E2530] pt-3 lg:pt-0 lg:pl-5">
              <div>
                <div className="text-[11px] text-[#6B7280] dark:text-[#8A94A6]">WhatsApp</div>
                <div className="font-mono-num text-lg font-semibold text-[#0E1116] dark:text-white">
                  {counts.wa}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#6B7280] dark:text-[#8A94A6]">Email</div>
                <div className="font-mono-num text-lg font-semibold text-[#0E1116] dark:text-white">
                  {counts.email}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#6B7280] dark:text-[#8A94A6]">Partner Casablanca</div>
                <div className="font-mono-num text-lg font-semibold text-[#0E1116] dark:text-white">
                  {counts.partner}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#6B7280] dark:text-[#8A94A6]">Doppioni uniti</div>
                <div className="font-mono-num text-lg font-semibold text-[#0E1116] dark:text-white">
                  {counts.duplicates}
                </div>
              </div>
            </div>
          </div>

          {/* Agent Classification Banner */}
          <AnimatePresence>
            {!batchConfirmed && unconfirmedCount > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0, marginTop: 0 }}
                className="bg-[#F6F7FF] dark:bg-[#15172E] border border-[#D9DDFA] dark:border-[#2C3161] rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 text-xs text-[#3730A3] dark:text-[#C7D2FE]">
                  <Cpu className="w-4 h-4 text-[#4F46E5] dark:text-[#818CF8] shrink-0" />
                  <span>
                    <strong className="font-semibold">Agente Documenti:</strong> {unconfirmedCount}{' '}
                    foto nuove del 14/11 classificate come «prova pratica» e collegate al video della saldatura. Confermi?
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onConfirmBatch}
                  className="h-8 px-3.5 rounded-lg bg-[#0B6E66] hover:bg-[#08564F] text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0"
                >
                  Conferma entrambe
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Filter Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {FILTER_OPTIONS.map((opt) => {
                const count =
                  opt.id === 'all'
                    ? files.length
                    : files.filter((f) => f.category === opt.id).length;
                const active = categoryFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setCategoryFilter(opt.id)}
                    className={`h-8 px-3 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#0E1116] text-white dark:bg-[#F3F5F8] dark:text-[#0E1116]'
                        : 'bg-white dark:bg-[#11151B] border border-[#E5E7EB] dark:border-[#1E2530] text-[#4B5361] dark:text-[#94A3B8] hover:border-[#CBD5E1] dark:hover:border-[#334155]'
                    }`}
                  >
                    {opt.label}{' '}
                    <span className="font-mono opacity-75 ml-0.5">{count}</span>
                  </button>
                );
              })}
            </div>
            <span className="font-mono text-xs text-[#6B7280] dark:text-[#8A94A6]">
              {filteredFiles.length} file · {filteredTotalMb} MB
            </span>
          </div>

          {/* Grid + Inspector Split */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            {/* Left 8 columns: Media Grid */}
            <div className="xl:col-span-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              <AnimatePresence mode="popLayout">
                {filteredFiles.map((file) => {
                  const isActive = selectedFile?.id === file.id;
                  const isChecked = checkedIds.includes(file.id);
                  const isScanning =
                    file.analyzingStage === 'scanning' || file.analyzingStage === 'extracting';
                  const hasPendingProposal = file.analyzingStage === 'ready' && !!file.agentSuggestion;

                  return (
                    <motion.div
                      key={file.id}
                      layout
                      initial={{ opacity: 0, scale: 0.96, y: -8 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                      className={`group rounded-xl bg-white dark:bg-[#11151B] border transition-all relative flex flex-col ${
                        isScanning || hasPendingProposal
                          ? 'border-[#4F46E5] ring-2 ring-[#4F46E5]/15 dark:ring-[#818CF8]/25'
                          : isActive
                            ? 'border-[#0B6E66] ring-2 ring-[#0B6E66]/15 dark:border-[#14B8A6] dark:ring-[#14B8A6]/20'
                            : 'border-[#E7E8EB] dark:border-[#1E2530] hover:border-[#CBD5E1] dark:hover:border-[#313D4F]'
                      }`}
                    >
                      {/* Top-left type label + top-right multi-select checkbox */}
                      <div className="absolute top-2 left-2 z-10 px-1.5 py-0.5 rounded bg-black/65 text-white font-mono text-[10px] tracking-wide pointer-events-none">
                        {file.kind}
                      </div>
                      <label className="absolute top-2 right-2 z-10 w-6 h-6 rounded-md bg-white/90 dark:bg-[#131820]/90 border border-[#D5D8DD] dark:border-[#2E3848] flex items-center justify-center cursor-pointer shadow-2xs">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleCheck(file.id)}
                          aria-label={`Seleziona ${file.title}`}
                          className="w-3.5 h-3.5 rounded text-[#0B6E66] focus:ring-[#0B6E66] cursor-pointer"
                        />
                      </label>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedFileId(file.id);
                          const isPlayable = file.kind === 'VIDEO' || file.kind === 'AUDIO';
                          setIsPlaying(isPlayable);
                          setCurrentTime(file.visualPreset === 'tig-video' ? 82 : (file.moments?.[0]?.timeSec ?? 0));
                        }}
                        className="text-left flex-1 flex flex-col focus-visible:outline-none"
                      >
                        <ArchiveThumbnailVisual
                          preset={file.visualPreset}
                          duration={file.duration}
                          analyzing={isScanning}
                        />

                        <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                          <div>
                            <div className="text-[13px] font-semibold text-[#0E1116] dark:text-[#F3F5F8] leading-snug line-clamp-2">
                              {file.title}
                            </div>
                            <div className="text-[11px] text-[#6B7280] dark:text-[#8A94A6] mt-1">
                              {file.source} · {file.date} · {file.size}
                            </div>
                          </div>

                          {/* Status line */}
                          <div className="pt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px]">
                            {isScanning ? (
                              <span className="inline-flex items-center gap-1.5 font-medium text-[#4F46E5] dark:text-[#818CF8]">
                                <Cpu className="w-3 h-3" />
                                <span>
                                  {file.analyzingStage === 'scanning'
                                    ? 'Agente: lettura in corso…'
                                    : 'Agente: verifica e classificazione…'}
                                </span>
                              </span>
                            ) : hasPendingProposal ? (
                              <span className="inline-flex items-center gap-1 font-semibold text-[#4F46E5] dark:text-[#818CF8]">
                                <Sparkles className="w-3 h-3" />
                                <span>Proposta archiviazione pronta</span>
                              </span>
                            ) : (
                              file.statusTags.map((tag) => (
                                <span
                                  key={tag}
                                  className={`font-medium ${
                                    tag === 'Verificato' || tag === 'Nella pratica'
                                      ? 'text-[#067647] dark:text-[#34D399]'
                                      : tag === 'Da confermare'
                                        ? 'text-[#B54708] dark:text-[#FBBF24]'
                                        : tag === 'Nuovo'
                                          ? 'text-[#4F46E5] dark:text-[#818CF8]'
                                          : 'text-[#6B7280] dark:text-[#8A94A6]'
                                  }`}
                                >
                                  {tag}
                                </span>
                              ))
                            )}
                          </div>
                        </div>
                      </button>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>

            {/* Right 4 columns: Live Media & Agent Inspector */}
            {selectedFile && (
              <aside className="xl:col-span-4 bg-white dark:bg-[#11151B] border border-[#E7E8EB] dark:border-[#1E2530] rounded-xl p-4 space-y-4 sticky top-20">
                <InteractiveVideoPlayer
                  file={selectedFile}
                  currentTime={currentTime}
                  isPlaying={isPlaying}
                  playbackRate={playbackRate}
                  onChangePlaybackRate={setPlaybackRate}
                  onTogglePlay={() => setIsPlaying((p) => !p)}
                  onSeek={(sec) => {
                    setCurrentTime(sec);
                  }}
                />

                <div>
                  <h3 className="text-[15px] font-display font-semibold text-[#0E1116] dark:text-[#F3F5F8]">
                    {selectedFile.title}
                  </h3>
                  <div className="text-xs text-[#6B7280] dark:text-[#8A94A6] mt-0.5">
                    {selectedFile.source} · {selectedFile.date} · {selectedFile.size}
                  </div>
                </div>

                {/* Live AI Analysis / Filing Proposal Card (The "Wow" Moment) */}
                {(selectedFile.analyzingStage === 'scanning' ||
                  selectedFile.analyzingStage === 'extracting') && (
                  <div className="p-3.5 rounded-lg bg-[#F6F7FF] dark:bg-[#161832] border border-[#C7D2FE] dark:border-[#323870] space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#3730A3] dark:text-[#C7D2FE]">
                      <Cpu className="w-4 h-4 text-[#4F46E5] dark:text-[#818CF8]" />
                      <span>Agente Documenti al lavoro in tempo reale</span>
                    </div>
                    <div className="space-y-1.5 text-[11px] text-[#4F46E5] dark:text-[#A5B4FC]">
                      <div className="flex items-center justify-between">
                        <span>1. Salvataggio originale cifrato</span>
                        <span className="font-mono">OK</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>2. Estrazione testo / fotogrammi</span>
                        <span className="font-mono">
                          {selectedFile.analyzingStage === 'extracting' ? 'OK' : 'in corso…'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between opacity-75">
                        <span>3. Proposta fascicolo e categoria</span>
                        <span className="font-mono">
                          {selectedFile.analyzingStage === 'extracting' ? 'in corso…' : 'attesa'}
                        </span>
                      </div>
                    </div>
                    <div className="h-1 w-full rounded-full bg-[#4F46E5]/15 overflow-hidden relative">
                      <div className="h-full w-1/2 bg-[#4F46E5] dark:bg-[#818CF8] rounded-full animate-shimmer" />
                    </div>
                  </div>
                )}

                {selectedFile.analyzingStage === 'ready' && selectedFile.agentSuggestion && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3.5 rounded-lg bg-[#F6F7FF] dark:bg-[#161832] border border-[#C7D2FE] dark:border-[#323870] space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3730A3] dark:text-[#C7D2FE]">
                        <Cpu className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#818CF8]" />
                        <span>Proposta di archiviazione</span>
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-[#067647] dark:text-[#34D399]">
                        {selectedFile.agentSuggestion.confidence}%
                      </span>
                    </div>

                    <p className="text-xs text-[#312E81] dark:text-[#E0E7FF] leading-relaxed">
                      {selectedFile.agentSuggestion.summary}
                    </p>

                    <div>
                      <label
                        htmlFor="filing-category"
                        className="block text-[11px] font-medium text-[#4F46E5] dark:text-[#A5B4FC] mb-1"
                      >
                        Archivia nella sezione
                      </label>
                      <select
                        id="filing-category"
                        value={overrideCategory}
                        onChange={(e) => setOverrideCategory(e.target.value as ArchiveCategory)}
                        className="w-full h-8 px-2.5 rounded-md bg-white dark:bg-[#0E131B] border border-[#C7D2FE] dark:border-[#323870] text-xs text-[#0E1116] dark:text-white"
                      >
                        {FILTER_OPTIONS.filter((o) => o.id !== 'all').map((o) => (
                          <option key={o.id} value={o.id}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={() => onConfirmIncomingFile(selectedFile.id, overrideCategory)}
                      className="w-full h-8.5 rounded-lg bg-[#0B6E66] hover:bg-[#08564F] text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Conferma archiviazione e aggiorna pratica</span>
                    </button>
                  </motion.div>
                )}

                {/* Clickable Video Moments */}
                {selectedFile.moments && selectedFile.moments.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-medium text-[#6B7280] dark:text-[#8A94A6] tracking-wide">
                      Momenti nel video
                    </div>
                    <div className="space-y-1">
                      {selectedFile.moments.map((m) => {
                        const isMomentActive =
                          currentTime >= m.timeSec &&
                          (selectedFile.moments?.find((next) => next.timeSec > m.timeSec)
                            ?.timeSec ?? 9999) > currentTime;
                        return (
                          <button
                            key={m.timecode}
                            type="button"
                            onClick={() => {
                              setCurrentTime(m.timeSec);
                              setIsPlaying(true);
                            }}
                            className={`w-full px-2.5 py-2 rounded-lg text-left flex items-center gap-3 text-xs transition-colors ${
                              isMomentActive
                                ? 'bg-[#E6F3F1] text-[#0B6E66] dark:bg-[#0F2E2B] dark:text-[#5EEAD4]'
                                : 'hover:bg-[#F5F6F8] dark:hover:bg-[#19202B] text-[#1F2937] dark:text-[#CBD5E1]'
                            }`}
                          >
                            <span className="font-mono text-[11px] font-semibold shrink-0">
                              {m.timecode}
                            </span>
                            <span className="truncate font-medium">{m.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Summary in Italian */}
                <div className="space-y-1">
                  <div className="text-[11px] font-medium text-[#6B7280] dark:text-[#8A94A6]">
                    Riassunto in italiano
                  </div>
                  <p className="text-xs text-[#374151] dark:text-[#CBD5E1] leading-relaxed">
                    {selectedFile.summaryIt}
                  </p>
                </div>

                {/* Linked Tags */}
                <div className="space-y-1.5 pt-2 border-t border-[#ECEDF0] dark:border-[#1E2530]">
                  <div className="text-[11px] font-medium text-[#6B7280] dark:text-[#8A94A6]">
                    Collegato a
                  </div>
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#0B6E66] dark:text-[#5EEAD4] font-medium">
                    {selectedFile.linkedTags.map((tag, i) => (
                      <React.Fragment key={tag}>
                        {i > 0 && <span className="text-[#D1D5DB] dark:text-[#334155]">·</span>}
                        <span>{tag}</span>
                      </React.Fragment>
                    ))}
                  </div>
                </div>

                {/* Shareability & Ethics Notice */}
                <div className="p-3 rounded-lg bg-[#F7F8FA] dark:bg-[#151B24] space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#6B7280] dark:text-[#8A94A6]">
                      Condivisibile con aziende
                    </span>
                    <span
                      className={`font-medium ${
                        selectedFile.shareableWithCompanies
                          ? 'text-[#067647] dark:text-[#34D399]'
                          : 'text-[#B54708] dark:text-[#FBBF24]'
                      }`}
                    >
                      {selectedFile.shareableWithCompanies
                        ? `Sì, con consenso del ${selectedFile.consentDate}`
                        : 'Solo uso interno'}
                    </span>
                  </div>
                  <div className="flex items-start gap-1.5 text-[11px] text-[#6B7280] dark:text-[#8A94A6] pt-1 border-t border-[#ECEDF0] dark:border-[#1E2530]">
                    <Lock className="w-3 h-3 shrink-0 mt-0.5" />
                    <span>
                      Originale conservato e cifrato. L’AI trascrive, traduce e indicizza: non valuta volto, voce o emozioni.
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (!checkedIds.includes(selectedFile.id)) {
                        setCheckedIds((prev) => [...prev, selectedFile.id]);
                      }
                    }}
                    className="h-9 px-3 rounded-lg bg-[#0B6E66] hover:bg-[#08564F] text-white text-xs font-medium transition-colors whitespace-nowrap"
                  >
                    {checkedIds.includes(selectedFile.id)
                      ? 'Nel pacchetto ✓'
                      : 'Aggiungi al pacchetto'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenShareModal([selectedFile.id])}
                    className="h-9 px-3 rounded-lg border border-[#D5D8DD] dark:border-[#2A3443] bg-white dark:bg-[#161C24] hover:bg-[#F5F6F8] dark:hover:bg-[#1E2632] text-xs font-medium text-[#0E1116] dark:text-[#E2E8F0] inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Condividi</span>
                  </button>
                </div>
              </aside>
            )}
          </div>
        </>
      )}

      {/* Multi-Select Floating Bar */}
      <AnimatePresence>
        {checkedIds.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.18 }}
            className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 bg-[#0E1116] dark:bg-[#1C2330] text-white border border-white/10 rounded-xl shadow-2xl px-4 py-2.5 flex items-center gap-4"
          >
            <span className="text-xs font-medium whitespace-nowrap">
              <span className="font-mono font-semibold text-[#5EEAD4]">{checkedIds.length}</span>{' '}
              {checkedIds.length === 1 ? 'file selezionato' : 'file selezionati'}
            </span>
            <button
              type="button"
              onClick={() => handleOpenShareModal()}
              className="h-8 px-3.5 rounded-lg bg-[#0B6E66] hover:bg-[#0E837A] text-white text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Crea link per l’azienda</span>
            </button>
            <button
              type="button"
              onClick={() => setCheckedIds([])}
              className="text-xs text-white/70 hover:text-white whitespace-nowrap"
            >
              Deseleziona
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Share Link Package Modal */}
      <ModalDialog
        open={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        title="Crea link pacchetto per l’azienda"
        subtitle="Condivisione selettiva con scadenza automatica — i documenti d’identità restano esclusi per impostazione predefinita."
      >
        {createdPkg ? (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-[#E8F6EE]/70 dark:bg-[#0E281C] border border-[#B7E4C7] dark:border-[#1E4D35] space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#067647] dark:text-[#6EE7B7]">
                <CheckCircle2 className="w-4 h-4" />
                <span>Link sicuro generato per {createdPkg.companyName}</span>
              </div>
              <div className="flex items-center gap-2">
                <code className="flex-1 px-3 py-2 rounded-lg bg-white dark:bg-[#0B1117] border border-[#D5D8DD] dark:border-[#243242] font-mono text-xs text-[#0E1116] dark:text-[#5EEAD4] truncate">
                  {createdPkg.url}
                </code>
                <button
                  type="button"
                  onClick={() => handleCopyUrl(createdPkg.url)}
                  className="h-9 px-3 rounded-lg bg-[#0B6E66] hover:bg-[#08564F] text-white text-xs font-medium inline-flex items-center gap-1.5 shrink-0"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copiedLink ? 'Copiato' : 'Copia'}</span>
                </button>
              </div>
              <div className="text-[11px] text-[#067647]/80 dark:text-[#6EE7B7]/80">
                Include {createdPkg.fileIds.length} file · valido per {createdPkg.expiryDays} giorni · accesso tracciato nel registro pratica.
              </div>
            </div>

            <div className="p-3.5 rounded-lg border border-[#ECEDF0] dark:border-[#1E2530] space-y-2">
              <div className="flex items-center justify-between text-xs font-medium text-[#0E1116] dark:text-white">
                <span>Anteprima vista azienda</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#6B7280]" />
              </div>
              <p className="text-xs text-[#6B7280] dark:text-[#8A94A6]">
                Il responsabile di {createdPkg.companyName} vede solo i video tecnici con momenti cliccabili e gli attestati selezionati, senza accesso al passaporto o ai contatti privati.
              </p>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setShareModalOpen(false);
                  setCheckedIds([]);
                }}
                className="h-9 px-4 rounded-lg bg-[#0E1116] dark:bg-white text-white dark:text-[#0E1116] text-xs font-medium"
              >
                Fatto
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleGenerateShareLink} className="space-y-4">
            <div>
              <label htmlFor="share-company" className="block text-xs font-medium text-[#374151] dark:text-[#CBD5E1] mb-1">
                Azienda destinataria
              </label>
              <input
                id="share-company"
                type="text"
                value={shareCompany}
                onChange={(e) => setShareCompany(e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-white dark:bg-[#0F141B] border border-[#D5D8DD] dark:border-[#2A3443] text-sm text-[#0E1116] dark:text-white"
              />
            </div>

            <div>
              <span className="block text-xs font-medium text-[#374151] dark:text-[#CBD5E1] mb-1.5">
                Scadenza link
              </span>
              <div className="grid grid-cols-3 gap-2">
                {[7, 14, 30].map((days) => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => setShareExpiry(days)}
                    className={`h-8 rounded-lg border text-xs font-medium transition-colors ${
                      shareExpiry === days
                        ? 'bg-[#E6F3F1] border-[#0B6E66] text-[#0B6E66] dark:bg-[#0F2E2B] dark:border-[#14B8A6] dark:text-[#5EEAD4]'
                        : 'border-[#D5D8DD] dark:border-[#2A3443] text-[#4B5361] dark:text-[#94A3B8]'
                    }`}
                  >
                    {days} giorni
                  </button>
                ))}
              </div>
            </div>

            {blockedIdentityFiles.length > 0 && (
              <div className="p-3 rounded-lg bg-[#FEF3E6] dark:bg-[#2B1C0E] border border-[#F5D3A8] dark:border-[#5C3A19] text-xs text-[#92400E] dark:text-[#FCD34D] flex items-start gap-2">
                <Lock className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <div>
                  <strong className="font-semibold">Protezione GDPR attiva:</strong>{' '}
                  {blockedIdentityFiles.map((f) => f.title).join(', ')}{' '}
                  {blockedIdentityFiles.length === 1 ? 'è escluso' : 'sono esclusi'} automaticamente perché documento d’identità ad uso interno.
                </div>
              </div>
            )}

            <div className="p-3 rounded-lg bg-[#F7F8FA] dark:bg-[#141A22] text-xs text-[#4B5361] dark:text-[#94A3B8]">
              {shareableFiles.length > 0 ? (
                <>
                  File inclusi ({shareableFiles.length}):{' '}
                  <span className="font-medium text-[#0E1116] dark:text-white">
                    {shareableFiles.map((f) => f.title).join(', ')}
                  </span>
                </>
              ) : (
                <span className="text-[#B42318] dark:text-[#F87171] font-medium">
                  Nessun file condivisibile selezionato. Seleziona un video, una foto tecnica o un attestato.
                </span>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#ECEDF0] dark:border-[#1E2530]">
              <button
                type="button"
                onClick={() => setShareModalOpen(false)}
                className="h-9 px-3.5 rounded-lg border border-[#D5D8DD] dark:border-[#2A3443] text-xs font-medium text-[#4B5361] dark:text-[#CBD5E1]"
              >
                Annulla
              </button>
              <button
                type="submit"
                disabled={shareableFiles.length === 0}
                className={`h-9 px-4 rounded-lg text-xs font-medium transition-colors ${
                  shareableFiles.length > 0
                    ? 'bg-[#0B6E66] hover:bg-[#08564F] text-white'
                    : 'bg-[#E5E7EB] dark:bg-[#232B37] text-[#9CA3AF] cursor-not-allowed'
                }`}
              >
                Genera link protetto
              </button>
            </div>
          </form>
        )}
      </ModalDialog>
    </div>
  );
}
