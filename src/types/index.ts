export type RouteView =
  | 'dashboard'
  | 'cases'
  | 'case-detail'
  | 'candidates'
  | 'candidate-archive'
  | 'companies'
  | 'matching'
  | 'messages'
  | 'documents'
  | 'calendar'
  | 'reports'
  | 'candidate-app'
  | 'external-apply';

export type ThemeMode = 'light' | 'dark';

export type CaseChannelType = 'quote' | 'art23' | 'stagionale';

export type UrgencyTone = 'danger' | 'warning' | 'success' | 'neutral';

export type DocumentStatus =
  | 'Verificato'
  | 'Caricata'
  | 'Firmata'
  | 'Da rinnovare'
  | 'In attesa'
  | 'Mancante';

export interface CaseStageInfo {
  step: number;
  label: string;
  subtitle: string;
}

export interface CaseDocument {
  id: string;
  name: string;
  status: DocumentStatus;
  sourceNote: string;
  actionLabel: string;
  previewSummary: string;
  updatedAt: string;
}

export interface PassportField {
  key: 'surname' | 'givenName' | 'birthDate' | 'number' | 'expiryDate' | 'nationality';
  label: string;
  value: string;
  maskedValue?: string;
  confidence: number;
  confirmed: boolean;
}

export interface ActivityLogEntry {
  id: string;
  actorType: 'AGENTE' | 'PERSONA' | 'SISTEMA';
  actorName: string;
  timestamp: string;
  message: string;
}

export interface CaseDeadline {
  id: string;
  day: string;
  month: string;
  title: string;
  subtitle: string;
  badgeText: string;
  tone: UrgencyTone;
}

export interface CaseRecord {
  id: string;
  candidateId: string;
  candidateName: string;
  initials: string;
  avatarTint: string;
  role: string;
  city: string;
  company: string;
  companyCity: string;
  channelLabel: string;
  channelType: CaseChannelType;
  channelFullLabel: string;
  languages: string;
  owner: string;
  ownerInitials: string;
  currentStage: number; // 1..7
  stageName: string;
  nextDeadlineLabel: string;
  deadlineTone: UrgencyTone;
  isDelayed: boolean;
  needsPrecompilation2027: boolean;
  pecReminderSent: boolean;
  pecDraftText: string;
  stages: CaseStageInfo[];
  documents: CaseDocument[];
  passportFields: PassportField[];
  passportNumberRevealed: boolean;
  deadlines: CaseDeadline[];
  activityLog: ActivityLogEntry[];
}

export type AgentType = 'Documenti' | 'Scadenze' | 'Messaggi' | 'Abbinamento';

export interface AgentProposal {
  id: string;
  title: string;
  refCode: string;
  targetRoute: RouteView;
  targetId?: string;
  agent: AgentType;
  timeAgo: string;
  description: string;
  proposalText: string;
  confidence?: number;
  confidenceNote?: string;
  primaryActionLabel: string;
  isLinkAction?: boolean;
  status: 'pending' | 'approved' | 'discarded';
}

export type ArchiveCategory =
  | 'video-pratiche'
  | 'video-presentazione'
  | 'foto'
  | 'identita'
  | 'studio-lavoro'
  | 'audio';

export interface VideoMoment {
  timeSec: number;
  timecode: string;
  label: string;
  stageDescription: string;
}

export interface ArchiveFile {
  id: string;
  candidateId: string;
  kind: 'VIDEO' | 'FOTO' | 'DOCUMENTO' | 'AUDIO';
  category: ArchiveCategory;
  title: string;
  source: 'WhatsApp' | 'Email' | 'Partner Casablanca';
  date: string;
  size: string;
  duration?: string;
  durationSec?: number;
  statusTags: string[];
  needsConfirmation?: boolean;
  analyzingStage?: 'scanning' | 'extracting' | 'ready' | null;
  agentSuggestion?: {
    detectedTitle: string;
    suggestedCategory: ArchiveCategory;
    suggestedCategoryLabel: string;
    confidence: number;
    linkedCaseId: string;
    linkedDocName: string;
    summary: string;
  };
  visualPreset:
    | 'tig-video'
    | 'intro-video'
    | 'weld-macro'
    | 'weld-side'
    | 'passport'
    | 'work-cert'
    | 'diploma'
    | 'voice-note'
    | 'id-photo'
    | 'cad-video'
    | 'italian-cert'
    | 'iso-patentino'
    | 'pipe-video';
  moments?: VideoMoment[];
  summaryIt: string;
  linkedTags: string[];
  shareableWithCompanies: boolean;
  consentDate: string;
  duplicateCount?: number;
}

export interface MatchingCriterion {
  id: string;
  label: string;
  type: 'mandatory' | 'preferential';
  active: boolean;
}

export interface MatchingEvidence {
  claim: string;
  proof: string;
  verified: boolean;
}

export interface MatchingCandidate {
  id: string;
  name: string;
  initials: string;
  avatarTint: string;
  city: string;
  availability: string;
  mandatoryMet: number;
  mandatoryTotal: number;
  preferentialMet: number;
  preferentialTotal: number;
  evidences: MatchingEvidence[];
  gaps: string[];
  decision: 'pending' | 'proposed' | 'excluded';
  decisionReason?: string;
  decidedAt?: string;
}

export interface ExcludedCandidate {
  id: string;
  name: string;
  initials: string;
  city: string;
  experienceYears: number;
  reason: string;
  missingCriterion: string;
}

export interface JobRequisition {
  id: string;
  title: string;
  company: string;
  city: string;
  ccnl: string;
  channel: string;
  filled: number;
  total: number;
  statusNote: string;
  hasShortlistToReview: boolean;
}

export interface WhatsAppMessage {
  id: string;
  sender: 'candidate' | 'agency' | 'agent-draft';
  text: string;
  translationIt?: string;
  timestamp: string;
  attachmentLabel?: string;
  approved?: boolean;
}

export interface WhatsAppThread {
  id: string;
  candidateId: string;
  candidateName: string;
  initials: string;
  phoneMasked: string;
  caseId: string;
  role: string;
  unreadCount: number;
  languageLabel: string;
  messages: WhatsAppMessage[];
}

export interface CalendarDeadlineItem {
  id: string;
  day: string;
  month: string;
  year: string;
  title: string;
  description: string;
  category: 'Portale ALI' | 'Sportello Unico' | 'Consolato' | 'Passaporto';
  linkedCaseCount: number;
  tone: UrgencyTone;
}

export interface ShareLinkPackage {
  id: string;
  url: string;
  companyName: string;
  candidateName: string;
  fileIds: string[];
  expiryDays: number;
  createdAt: string;
}

export interface ExternalCandidateRecord {
  id: string;
  fullName: string;
  initials: string;
  avatarTint: string;
  role: string;
  city: string;
  phone: string;
  experienceYears: string;
  languages: string[];
  passportStatus: 'Valido (> 12 mesi)' | 'In rinnovo' | 'Da richiedere';
  availability: string;
  notes: string;
  sourceChannel: 'Portale web pubblico' | 'Link WhatsApp' | 'Inserimento manuale esterno';
  acquisitionTag: "Acquisito dall'esterno";
  createdAt: string;
  linkedCaseId?: string;
}

export interface DemoState {
  cases: CaseRecord[];
  totalActiveCasesBase: number; // Represents 48 total agency cases (7 shown in active summary)
  missingDocumentsBaseOffset: number;
  proposals: AgentProposal[];
  archiveFiles: ArchiveFile[];
  archiveBatchConfirmed: boolean;
  archiveWhatsAppSimCount: number;
  matchingCriteria: MatchingCriterion[];
  matchingCandidates: MatchingCandidate[];
  excludedCandidates: ExcludedCandidate[];
  requisitions: JobRequisition[];
  whatsappThreads: WhatsAppThread[];
  calendarEvents: CalendarDeadlineItem[];
  sharePackages: ShareLinkPackage[];
  externalCandidates: ExternalCandidateRecord[];
  candidateAppUploadedPassport: boolean;
}
