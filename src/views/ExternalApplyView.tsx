import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  UserPlus,
  Link2,
  Copy,
  Check,
  Sparkles,
  ArrowRight,
  Cpu,
  Globe,
  ShieldCheck,
  Briefcase,
  CheckCircle2,
} from 'lucide-react';
import type { ExternalCandidateRecord, RouteView } from '../types';
import type { ExternalCandidateInput } from '../lib/domain';
import { AvatarBadge } from '../components/ui/Primitives';

type FormLang = 'it' | 'fr' | 'ar';

interface ExternalApplyViewProps {
  externalCandidates: ExternalCandidateRecord[];
  onSubmitExternalCandidate: (input: ExternalCandidateInput) => ExternalCandidateRecord;
  onPromoteToCase: (externalCandidateId: string) => void;
  onOpenCase: (caseId: string) => void;
  onNavigate: (route: RouteView) => void;
}

const ROLE_OPTIONS = [
  'Saldatore TIG / MIG',
  'Tornitore CNC',
  'Elettricista industriale',
  'Carpentiere metallico',
  'Meccanico industriale',
  'Operatore logistica / carrellista',
  'Autista patente C/CE',
  'Operatore socio-sanitario (OSS)',
];

const CITY_OPTIONS = [
  'Casablanca',
  'Tangeri',
  'Rabat',
  'Fès',
  'Kénitra',
  'Marrakech',
  'Agadir',
  'Meknès',
  'Oujda',
];

const LANGUAGE_OPTIONS = [
  'Francese',
  'Darija',
  'Italiano A1/A2',
  'Italiano B1',
  'Inglese',
];

const DEMO_SAMPLES: ExternalCandidateInput[] = [
  {
    fullName: 'Rachid El Mansouri',
    role: 'Elettricista industriale',
    city: 'Rabat',
    phone: '+212 664 219 408',
    experienceYears: '5–8 anni',
    languages: ['Francese', 'Darija', 'Italiano A1/A2'],
    passportStatus: 'Valido (> 12 mesi)',
    availability: 'Entro 30 giorni',
    notes: 'Cablaggio quadri PLC Siemens e manutenzione linee industriali. Diploma OFPPT elettromeccanica.',
    sourceChannel: 'Portale web pubblico',
  },
  {
    fullName: 'Badr Ouazzani',
    role: 'Saldatore TIG / MIG',
    city: 'Casablanca',
    phone: '+212 668 905 112',
    experienceYears: '5–8 anni',
    languages: ['Francese', 'Darija', 'Inglese'],
    passportStatus: 'Valido (> 12 mesi)',
    availability: 'Subito',
    notes: 'Saldatura tubazioni acciaio inox alimentare e carpenteria pesante. Disponibile per prova video su WhatsApp.',
    sourceChannel: 'Link WhatsApp',
  },
  {
    fullName: 'Imane Benjelloun',
    role: 'Operatore socio-sanitario (OSS)',
    city: 'Fès',
    phone: '+212 662 741 335',
    experienceYears: '2–4 anni',
    languages: ['Francese', 'Darija', 'Italiano B1'],
    passportStatus: 'In rinnovo',
    availability: 'Entro 3 mesi',
    notes: 'Assistenza anziani in clinica privata a Fès, corso di lingua italiana già frequentato.',
    sourceChannel: 'Portale web pubblico',
  },
];

const COPY: Record<
  FormLang,
  {
    formTitle: string;
    formSubtitle: string;
    fullName: string;
    fullNamePh: string;
    city: string;
    phone: string;
    role: string;
    experience: string;
    passport: string;
    availability: string;
    languages: string;
    channel: string;
    notes: string;
    notesPh: string;
    consent: string;
    submit: string;
    autoTagNote: string;
    gdprFooter: string;
    fillSampleBtn: string;
    errName: string;
    errPhone: string;
    errConsent: string;
    expOptions: Record<string, string>;
    passportOptions: Record<ExternalCandidateRecord['passportStatus'], string>;
    availOptions: Record<string, string>;
    langOptions: Record<string, string>;
    channelOptions: Record<ExternalCandidateRecord['sourceChannel'], string>;
  }
> = {
  it: {
    formTitle: 'Candidatura spontanea · Lavora in Italia',
    formSubtitle: 'Compila il modulo in 60 secondi. Il tuo profilo entra subito nel sistema e il team ti contatta su WhatsApp.',
    fullName: 'Nome e cognome',
    fullNamePh: 'es. Karim Benali',
    city: 'Città attuale (Marocco)',
    phone: 'Numero WhatsApp',
    role: 'Mestiere / Mansione',
    experience: 'Esperienza nel ruolo',
    passport: 'Passaporto',
    availability: 'Disponibilità trasferimento',
    languages: 'Lingue parlate',
    channel: 'Canale di provenienza',
    notes: 'Esperienze, brevetti o note brevi',
    notesPh: 'es. 5 anni su acciaio inox, lettura disegno tecnico, patentino...',
    consent: 'Acconsento al trattamento dei dati per la selezione lavorativa Marocco–Italia (GDPR).',
    submit: 'Invia candidatura e aggiungi automaticamente',
    autoTagNote: "Etichetta automatica: Acquisito dall'esterno",
    gdprFooter: 'Nessuna registrazione richiesta · GDPR nativo',
    fillSampleBtn: 'Compila esempio',
    errName: 'Inserisci nome e cognome del candidato.',
    errPhone: 'Inserisci un numero WhatsApp valido.',
    errConsent: 'È necessario confermare il consenso privacy per registrare la candidatura.',
    expOptions: {
      '0–1 anno': '0–1 anno',
      '2–4 anni': '2–4 anni',
      '5–8 anni': '5–8 anni',
      'Oltre 8 anni': 'Oltre 8 anni',
    },
    passportOptions: {
      'Valido (> 12 mesi)': 'Valido (> 12 mesi)',
      'In rinnovo': 'In rinnovo',
      'Da richiedere': 'Da richiedere',
    },
    availOptions: {
      Subito: 'Subito',
      'Entro 30 giorni': 'Entro 30 giorni',
      'Entro 3 mesi': 'Entro 3 mesi',
    },
    langOptions: {
      Francese: 'Francese',
      Darija: 'Darija',
      'Italiano A1/A2': 'Italiano A1/A2',
      'Italiano B1': 'Italiano B1',
      Inglese: 'Inglese',
    },
    channelOptions: {
      'Portale web pubblico': 'Portale web pubblico',
      'Link WhatsApp': 'Link WhatsApp',
      'Inserimento manuale esterno': 'Inserimento manuale esterno',
    },
  },
  fr: {
    formTitle: 'Candidature spontanée · Travailler en Italie',
    formSubtitle: 'Remplissez ce formulaire en 60 secondes. Votre dossier est enregistré immédiatement et l’équipe vous contacte sur WhatsApp.',
    fullName: 'Nom et prénom',
    fullNamePh: 'ex. Karim Benali',
    city: 'Ville actuelle (Maroc)',
    phone: 'Numéro WhatsApp',
    role: 'Métier / Poste recherché',
    experience: 'Années d’expérience',
    passport: 'Passeport',
    availability: 'Disponibilité',
    languages: 'Langues parlées',
    channel: 'Canal d’inscription',
    notes: 'Expériences, certificats ou remarques',
    notesPh: 'ex. 5 ans soudure inox, lecture de plans techniques...',
    consent: 'J’accepte le traitement de mes données pour le recrutement Maroc–Italie (RGPD).',
    submit: 'Envoyer ma candidature',
    autoTagNote: "Étiquette automatique : Acquisito dall'esterno",
    gdprFooter: 'Sans inscription requise · Conforme RGPD',
    fillSampleBtn: 'Remplir un exemple',
    errName: 'Veuillez saisir le nom et prénom du candidat.',
    errPhone: 'Veuillez saisir un numéro WhatsApp valide.',
    errConsent: 'Vous devez accepter le consentement RGPD pour envoyer votre candidature.',
    expOptions: {
      '0–1 anno': '0–1 an',
      '2–4 anni': '2–4 ans',
      '5–8 anni': '5–8 ans',
      'Oltre 8 anni': 'Plus de 8 ans',
    },
    passportOptions: {
      'Valido (> 12 mesi)': 'Valide (> 12 mois)',
      'In rinnovo': 'En renouvellement',
      'Da richiedere': 'À demander',
    },
    availOptions: {
      Subito: 'Immédiate',
      'Entro 30 giorni': 'Sous 30 jours',
      'Entro 3 mesi': 'Sous 3 mois',
    },
    langOptions: {
      Francese: 'Français',
      Darija: 'Darija',
      'Italiano A1/A2': 'Italien A1/A2',
      'Italiano B1': 'Italien B1',
      Inglese: 'Anglais',
    },
    channelOptions: {
      'Portale web pubblico': 'Portail web public',
      'Link WhatsApp': 'Lien WhatsApp',
      'Inserimento manuale esterno': 'Saisie externe',
    },
  },
  ar: {
    formTitle: 'تقديم طلب تلقائي · العمل في إيطاليا',
    formSubtitle: 'املأ الاستمارة في دقيقة واحدة. يتم تسجيل ملفك تلقائياً وسيتواصل معك الفريق عبر واتساب.',
    fullName: 'الاسم الكامل',
    fullNamePh: 'مثال: كريم بنعلي',
    city: 'المدينة الحالية (المغرب)',
    phone: 'رقم واتساب',
    role: 'المهنة / التخصص',
    experience: 'سنوات الخبرة',
    passport: 'جواز السفر',
    availability: 'الجاهزية للانتقال',
    languages: 'اللغات',
    channel: 'مصدر التقديم',
    notes: 'الخبرات أو الشهادات المهنية',
    notesPh: 'مثال: 5 سنوات خبرة، قراءة التصاميم التقنية...',
    consent: 'أوافق على معالجة بياناتي الشخصية لغرض التوظيف بين المغرب وإيطاليا.',
    submit: 'إرسال الطلب والتسجيل التلقائي',
    autoTagNote: "الوسم التلقائي: Acquisito dall'esterno",
    gdprFooter: 'بدون تسجيل مسبق · حماية كاملة للبيانات',
    fillSampleBtn: 'تعبئة مثال',
    errName: 'يرجى إدخال الاسم الكامل للمرشح.',
    errPhone: 'يرجى إدخال رقم واتساب صحيح.',
    errConsent: 'يجب الموافقة على سياسة الخصوصية لإرسال الطلب.',
    expOptions: {
      '0–1 anno': 'أقل من سنة',
      '2–4 anni': '2–4 سنوات',
      '5–8 anni': '5–8 سنوات',
      'Oltre 8 anni': 'أكثر من 8 سنوات',
    },
    passportOptions: {
      'Valido (> 12 mesi)': 'ساري الصلاحية (+12 شهر)',
      'In rinnovo': 'قيد التجديد',
      'Da richiedere': 'غير متوفر بعد',
    },
    availOptions: {
      Subito: 'فوراً',
      'Entro 30 giorni': 'خلال 30 يوماً',
      'Entro 3 mesi': 'خلال 3 أشهر',
    },
    langOptions: {
      Francese: 'الفرنسية',
      Darija: 'الدارجة',
      'Italiano A1/A2': 'الإيطالية A1/A2',
      'Italiano B1': 'الإيطالية B1',
      Inglese: 'الإنجليزية',
    },
    channelOptions: {
      'Portale web pubblico': 'البوابة العامة',
      'Link WhatsApp': 'رابط واتساب',
      'Inserimento manuale esterno': 'إدخال خارجي',
    },
  },
};

export function ExternalApplyView({
  externalCandidates,
  onSubmitExternalCandidate,
  onPromoteToCase,
  onOpenCase,
  onNavigate,
}: ExternalApplyViewProps) {
  const [lang, setLang] = useState<FormLang>('it');
  const [sampleIdx, setSampleIdx] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);

  const [fullName, setFullName] = useState('');
  const [city, setCity] = useState('Casablanca');
  const [phone, setPhone] = useState('+212 6');
  const [role, setRole] = useState(ROLE_OPTIONS[0]);
  const [experienceYears, setExperienceYears] = useState('2–4 anni');
  const [passportStatus, setPassportStatus] =
    useState<ExternalCandidateRecord['passportStatus']>('Valido (> 12 mesi)');
  const [availability, setAvailability] = useState('Entro 30 giorni');
  const [languages, setLanguages] = useState<string[]>(['Francese', 'Darija']);
  const [sourceChannel, setSourceChannel] =
    useState<ExternalCandidateRecord['sourceChannel']>('Portale web pubblico');
  const [notes, setNotes] = useState('');
  const [consent, setConsent] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [lastSubmitted, setLastSubmitted] = useState<ExternalCandidateRecord | null>(null);

  const publicUrl = 'https://riva.agency/candidati/apply';
  const t = COPY[lang];
  const isRtl = lang === 'ar';

  const toggleLanguage = (item: string) => {
    setLanguages((prev) =>
      prev.includes(item) ? prev.filter((l) => l !== item) : [...prev, item]
    );
  };

  const handleCopyPublicLink = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(publicUrl).catch(() => {});
    }
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleFillSample = () => {
    const sample = DEMO_SAMPLES[sampleIdx % DEMO_SAMPLES.length];
    setSampleIdx((i) => i + 1);
    setFullName(sample.fullName);
    setRole(sample.role);
    setCity(sample.city);
    setPhone(sample.phone);
    setExperienceYears(sample.experienceYears);
    setLanguages(sample.languages);
    setPassportStatus(sample.passportStatus);
    setAvailability(sample.availability);
    setNotes(sample.notes);
    setSourceChannel(sample.sourceChannel);
    setConsent(true);
    setErrorMsg('');
    setLastSubmitted(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setErrorMsg(t.errName);
      return;
    }
    if (phone.trim().length < 7) {
      setErrorMsg(t.errPhone);
      return;
    }
    if (!consent) {
      setErrorMsg(t.errConsent);
      return;
    }

    const created = onSubmitExternalCandidate({
      fullName,
      role,
      city,
      phone,
      experienceYears,
      languages,
      passportStatus,
      availability,
      notes,
      sourceChannel,
    });

    setLastSubmitted(created);
    setFullName('');
    setPhone('+212 6');
    setNotes('');
    setErrorMsg('');
  };

  return (
    <div className="space-y-5 pb-12">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-[#0B6E66] dark:text-[#5EEAD4]">
            <Globe className="w-3.5 h-3.5" />
            <span>Modulo aperto · Candidatura a freddo</span>
          </div>
          <h1 className="text-[22px] font-display font-semibold tracking-tight text-[#0E1116] dark:text-[#F3F5F8] mt-0.5">
            Candidatura esterna
          </h1>
          <p className="text-sm text-[#4B5361] dark:text-[#94A3B8] mt-0.5">
            Chiunque può candidarsi a freddo da questo link pubblico (o essere inserito dall’esterno): entra subito in{' '}
            <strong className="font-medium text-[#0E1116] dark:text-white">Candidati</strong> con etichetta{' '}
            <span className="font-mono text-xs text-[#4F46E5] dark:text-[#818CF8]">
              Acquisito dall&apos;esterno
            </span>
            .
          </p>
        </div>

        {/* Shareable Public Link Strip */}
        <div className="flex flex-wrap items-center gap-2 bg-white dark:bg-[#11151B] border border-[#E7E8EB] dark:border-[#1E2530] rounded-xl px-3 py-2 shrink-0">
          <Link2 className="w-3.5 h-3.5 text-[#6B7280]" />
          <code className="font-mono text-xs text-[#0E1116] dark:text-[#E2E8F0]">
            {publicUrl}
          </code>
          <button
            type="button"
            onClick={handleCopyPublicLink}
            className="h-7 px-2.5 rounded-md bg-[#F3F4F6] dark:bg-[#1C232F] hover:bg-[#E6F3F1] dark:hover:bg-[#0F2E2B] text-xs font-medium text-[#0E1116] dark:text-white inline-flex items-center gap-1.5 transition-colors"
          >
            {copiedLink ? <Check className="w-3 h-3 text-[#0B6E66]" /> : <Copy className="w-3 h-3" />}
            <span>{copiedLink ? 'Copiato' : 'Copia link'}</span>
          </button>
        </div>
      </div>

      {/* Main Split: Form (7 cols) + Live Pipeline & External Feed (5 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left: Public Cold Application Form */}
        <section
          dir={isRtl ? 'rtl' : 'ltr'}
          className={`xl:col-span-7 bg-white dark:bg-[#11151B] border border-[#E7E8EB] dark:border-[#1E2530] rounded-xl overflow-hidden ${
            isRtl ? 'font-arabic' : ''
          }`}
        >
          {/* Form Header + Language Switcher */}
          <div className="px-5 py-4 border-b border-[#ECEDF0] dark:border-[#1E2530] flex flex-wrap items-center justify-between gap-3 bg-[#FAFBFD] dark:bg-[#0F141B]">
            <div className="flex items-center gap-2">
              <div className="inline-flex items-center p-0.5 rounded-lg bg-[#ECEEF2] dark:bg-[#1A212C] text-xs">
                {(
                  [
                    { id: 'it', label: 'IT' },
                    { id: 'fr', label: 'FR' },
                    { id: 'ar', label: 'العربية' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setLang(item.id)}
                    className={`h-7 px-2.5 rounded-md font-medium transition-colors ${
                      lang === item.id
                        ? 'bg-white dark:bg-[#263040] text-[#0E1116] dark:text-white shadow-2xs'
                        : 'text-[#6B7280] dark:text-[#8A94A6] hover:text-[#0E1116] dark:hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F6F7FF] dark:bg-[#171931] border border-[#D9DDFA] dark:border-[#323870] text-[11px] font-medium text-[#4F46E5] dark:text-[#A5B4FC]">
                <UserPlus className="w-3 h-3 shrink-0" />
                <span>{t.autoTagNote}</span>
              </span>
            </div>

            <button
              type="button"
              onClick={handleFillSample}
              className="h-7 px-2.5 rounded-md border border-[#D5D8DD] dark:border-[#2A3443] bg-white dark:bg-[#161C24] hover:bg-[#F5F6F8] dark:hover:bg-[#1E2632] text-[11px] font-medium text-[#374151] dark:text-[#CBD5E1] inline-flex items-center gap-1.5 transition-colors"
            >
              <Sparkles className="w-3 h-3 text-[#4F46E5] dark:text-[#818CF8]" />
              <span>{t.fillSampleBtn}</span>
            </button>
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            <div className="flex items-start gap-3.5">
              <span className="w-12 h-12 rounded-xl bg-white border border-[#E2E5EB] dark:border-white/15 p-1 flex items-center justify-center shrink-0 shadow-2xs overflow-hidden">
                <img
                  src="/assets/aistudio/Progetto_senza_titolo__2___1__abe23a49.png"
                  alt="Economia Politica · Jobåån"
                  className="w-full h-full object-contain"
                />
              </span>
              <div>
                <h2 className="text-base font-display font-semibold text-[#0E1116] dark:text-white">
                  {t.formTitle}
                </h2>
                <p className="text-xs text-[#4B5361] dark:text-[#94A3B8] mt-1 leading-relaxed">
                  {t.formSubtitle}
                </p>
              </div>
            </div>

            {/* Instant Confirmation Banner */}
            <AnimatePresence>
              {lastSubmitted && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, height: 0 }}
                  dir="ltr"
                  className="p-4 rounded-xl bg-[#E8F6EE]/75 dark:bg-[#0D271C] border border-[#B7E4C7] dark:border-[#1E4D35] space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#067647] dark:text-[#34D399] shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs font-semibold text-[#067647] dark:text-[#6EE7B7]">
                          {lastSubmitted.fullName} aggiunto automaticamente in Candidati
                        </div>
                        <p className="text-[11px] text-[#065F46] dark:text-[#A7F3D0] mt-0.5">
                          Etichetta assegnata:{' '}
                          <strong className="font-semibold">{lastSubmitted.acquisitionTag}</strong> · ID{' '}
                          <span className="font-mono">{lastSubmitted.id}</span> · Agente Documenti ha preparato la proposta di primo contatto nel Cruscotto.
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onNavigate('candidates')}
                      className="h-8 px-3 rounded-lg bg-[#0B6E66] hover:bg-[#08564F] text-white text-xs font-medium inline-flex items-center gap-1.5"
                    >
                      <span>Vedi in Candidati</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onPromoteToCase(lastSubmitted.id)}
                      className="h-8 px-3 rounded-lg bg-white dark:bg-[#13241D] border border-[#B7E4C7] dark:border-[#245A40] text-xs font-medium text-[#067647] dark:text-[#6EE7B7] hover:bg-[#F4FBF7]"
                    >
                      Apri pratica subito
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="ext-fullname"
                    className="block text-xs font-medium text-[#374151] dark:text-[#CBD5E1] mb-1"
                  >
                    {t.fullName} *
                  </label>
                  <input
                    id="ext-fullname"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={t.fullNamePh}
                    className="w-full h-9.5 px-3 rounded-lg bg-white dark:bg-[#0F141B] border border-[#D5D8DD] dark:border-[#2A3443] text-sm text-[#0E1116] dark:text-white focus:outline-none focus:border-[#0B6E66]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ext-phone"
                    className="block text-xs font-medium text-[#374151] dark:text-[#CBD5E1] mb-1"
                  >
                    {t.phone} *
                  </label>
                  <input
                    id="ext-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+212 6•• ••• •••"
                    className="w-full h-9.5 px-3 rounded-lg bg-white dark:bg-[#0F141B] border border-[#D5D8DD] dark:border-[#2A3443] text-sm font-mono text-[#0E1116] dark:text-white focus:outline-none focus:border-[#0B6E66]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="ext-role"
                    className="block text-xs font-medium text-[#374151] dark:text-[#CBD5E1] mb-1"
                  >
                    {t.role} *
                  </label>
                  <select
                    id="ext-role"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full h-9.5 px-3 rounded-lg bg-white dark:bg-[#0F141B] border border-[#D5D8DD] dark:border-[#2A3443] text-sm text-[#0E1116] dark:text-white focus:outline-none focus:border-[#0B6E66]"
                  >
                    {ROLE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="ext-city"
                    className="block text-xs font-medium text-[#374151] dark:text-[#CBD5E1] mb-1"
                  >
                    {t.city}
                  </label>
                  <select
                    id="ext-city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full h-9.5 px-3 rounded-lg bg-white dark:bg-[#0F141B] border border-[#D5D8DD] dark:border-[#2A3443] text-sm text-[#0E1116] dark:text-white focus:outline-none focus:border-[#0B6E66]"
                  >
                    {CITY_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label
                    htmlFor="ext-exp"
                    className="block text-xs font-medium text-[#374151] dark:text-[#CBD5E1] mb-1"
                  >
                    {t.experience}
                  </label>
                  <select
                    id="ext-exp"
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg bg-white dark:bg-[#0F141B] border border-[#D5D8DD] dark:border-[#2A3443] text-xs text-[#0E1116] dark:text-white focus:outline-none focus:border-[#0B6E66]"
                  >
                    <option value="0–1 anno">{t.expOptions['0–1 anno']}</option>
                    <option value="2–4 anni">{t.expOptions['2–4 anni']}</option>
                    <option value="5–8 anni">{t.expOptions['5–8 anni']}</option>
                    <option value="Oltre 8 anni">{t.expOptions['Oltre 8 anni']}</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="ext-passport"
                    className="block text-xs font-medium text-[#374151] dark:text-[#CBD5E1] mb-1"
                  >
                    {t.passport}
                  </label>
                  <select
                    id="ext-passport"
                    value={passportStatus}
                    onChange={(e) =>
                      setPassportStatus(e.target.value as ExternalCandidateRecord['passportStatus'])
                    }
                    className="w-full h-9 px-2.5 rounded-lg bg-white dark:bg-[#0F141B] border border-[#D5D8DD] dark:border-[#2A3443] text-xs text-[#0E1116] dark:text-white focus:outline-none focus:border-[#0B6E66]"
                  >
                    <option value="Valido (> 12 mesi)">{t.passportOptions['Valido (> 12 mesi)']}</option>
                    <option value="In rinnovo">{t.passportOptions['In rinnovo']}</option>
                    <option value="Da richiedere">{t.passportOptions['Da richiedere']}</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="ext-avail"
                    className="block text-xs font-medium text-[#374151] dark:text-[#CBD5E1] mb-1"
                  >
                    {t.availability}
                  </label>
                  <select
                    id="ext-avail"
                    value={availability}
                    onChange={(e) => setAvailability(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg bg-white dark:bg-[#0F141B] border border-[#D5D8DD] dark:border-[#2A3443] text-xs text-[#0E1116] dark:text-white focus:outline-none focus:border-[#0B6E66]"
                  >
                    <option value="Subito">{t.availOptions.Subito}</option>
                    <option value="Entro 30 giorni">{t.availOptions['Entro 30 giorni']}</option>
                    <option value="Entro 3 mesi">{t.availOptions['Entro 3 mesi']}</option>
                  </select>
                </div>
              </div>

              {/* Languages Toggle Row */}
              <div>
                <span className="block text-xs font-medium text-[#374151] dark:text-[#CBD5E1] mb-1.5">
                  {t.languages}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {LANGUAGE_OPTIONS.map((item) => {
                    const selected = languages.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleLanguage(item)}
                        className={`h-8 px-3 rounded-lg border text-xs font-medium transition-colors ${
                          selected
                            ? 'bg-[#E6F3F1] border-[#0B6E66] text-[#0B6E66] dark:bg-[#0F2E2B] dark:border-[#14B8A6] dark:text-[#5EEAD4]'
                            : 'bg-white dark:bg-[#0F141B] border-[#D5D8DD] dark:border-[#2A3443] text-[#4B5361] dark:text-[#94A3B8] hover:border-[#94A3B8]'
                        }`}
                      >
                        {t.langOptions[item] ?? item}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Channel Selector */}
              <div>
                <span className="block text-xs font-medium text-[#374151] dark:text-[#CBD5E1] mb-1.5">
                  {t.channel}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {(
                    [
                      'Portale web pubblico',
                      'Link WhatsApp',
                      'Inserimento manuale esterno',
                    ] as const
                  ).map((ch) => (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => setSourceChannel(ch)}
                      className={`h-8 px-2.5 rounded-lg border text-xs font-medium transition-colors truncate ${
                        sourceChannel === ch
                          ? 'bg-[#F6F7FF] border-[#4F46E5] text-[#4F46E5] dark:bg-[#171931] dark:border-[#818CF8] dark:text-[#A5B4FC]'
                          : 'bg-white dark:bg-[#0F141B] border-[#D5D8DD] dark:border-[#2A3443] text-[#4B5361] dark:text-[#94A3B8]'
                      }`}
                    >
                      {t.channelOptions[ch]}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="ext-notes"
                  className="block text-xs font-medium text-[#374151] dark:text-[#CBD5E1] mb-1"
                >
                  {t.notes}
                </label>
                <textarea
                  id="ext-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t.notesPh}
                  className="w-full p-3 rounded-lg bg-white dark:bg-[#0F141B] border border-[#D5D8DD] dark:border-[#2A3443] text-xs text-[#0E1116] dark:text-white focus:outline-none focus:border-[#0B6E66] leading-relaxed"
                />
              </div>

              <label className="flex items-start gap-2.5 text-xs text-[#4B5361] dark:text-[#94A3B8] cursor-pointer">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 rounded text-[#0B6E66] focus:ring-[#0B6E66]"
                />
                <span>{t.consent}</span>
              </label>

              {errorMsg && (
                <div className="text-xs font-medium text-[#B42318] dark:text-[#F87171]">
                  {errorMsg}
                </div>
              )}

              <div className="pt-2 border-t border-[#ECEDF0] dark:border-[#1E2530] flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 text-[11px] text-[#6B7280] dark:text-[#8A94A6]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#0B6E66] dark:text-[#5EEAD4]" />
                  <span>{t.gdprFooter}</span>
                </span>
                <button
                  type="submit"
                  className="h-10 px-5 rounded-lg bg-[#0B6E66] hover:bg-[#08564F] text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors shadow-xs"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>{t.submit}</span>
                </button>
              </div>
            </form>
          </div>
        </section>

        {/* Right: Automatic Pipeline Explanation + Real-Time Incoming External Candidates */}
        <aside className="xl:col-span-5 space-y-4">
          {/* What happens automatically */}
          <div className="bg-white dark:bg-[#11151B] border border-[#E7E8EB] dark:border-[#1E2530] rounded-xl p-5 space-y-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0E1116] dark:text-white">
              <Cpu className="w-4 h-4 text-[#4F46E5] dark:text-[#818CF8]" />
              <span>Automazione all’invio del modulo</span>
            </div>
            <ol className="space-y-2.5 text-xs text-[#4B5361] dark:text-[#94A3B8]">
              <li className="flex items-start gap-2.5">
                <span className="font-mono text-[11px] font-semibold text-[#0B6E66] dark:text-[#5EEAD4] mt-0.5">
                  01
                </span>
                <span>
                  Crea subito la scheda nell’elenco <strong className="text-[#0E1116] dark:text-white font-medium">Candidati</strong> con etichetta automatica{' '}
                  <strong className="text-[#4F46E5] dark:text-[#A5B4FC] font-medium">Acquisito dall&apos;esterno</strong>.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="font-mono text-[11px] font-semibold text-[#0B6E66] dark:text-[#5EEAD4] mt-0.5">
                  02
                </span>
                <span>
                  L’<strong className="text-[#0E1116] dark:text-white font-medium">Agente Documenti</strong> aggiunge una proposta nella coda del Cruscotto con messaggio WhatsApp pronto in FR/AR.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="font-mono text-[11px] font-semibold text-[#0B6E66] dark:text-[#5EEAD4] mt-0.5">
                  03
                </span>
                <span>
                  Con un clic puoi promuovere il profilo in una pratica attiva di ingresso Marocco–Italia.
                </span>
              </li>
            </ol>
          </div>

          {/* Live List of Externally Acquired Candidates */}
          <div className="bg-white dark:bg-[#11151B] border border-[#E7E8EB] dark:border-[#1E2530] rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#ECEDF0] dark:border-[#1E2530] flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-display font-semibold text-[#0E1116] dark:text-white">
                  Acquisiti dall&apos;esterno
                </h3>
                <p className="text-[11px] text-[#6B7280] dark:text-[#8A94A6]">
                  Aggiornato in tempo reale al clic su Invia
                </p>
              </div>
              <span className="font-mono text-xs font-semibold text-[#4F46E5] dark:text-[#818CF8]">
                {externalCandidates.length}
              </span>
            </div>

            <div className="divide-y divide-[#F1F2F5] dark:divide-[#1A202B] max-h-[460px] overflow-y-auto">
              {externalCandidates.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#6B7280]">
                  Nessuna candidatura a freddo ancora ricevuta. Compila il modulo qui accanto per testare il flusso.
                </div>
              ) : (
                externalCandidates.map((cand) => (
                  <motion.div
                    key={cand.id}
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 space-y-2.5 hover:bg-[#FAFBFD] dark:hover:bg-[#151B23] transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <AvatarBadge initials={cand.initials} tint={cand.avatarTint} size="sm" />
                        <div className="min-w-0">
                          <div className="text-[13px] font-semibold text-[#0E1116] dark:text-white truncate">
                            {cand.fullName}
                          </div>
                          <div className="text-xs text-[#4B5361] dark:text-[#94A3B8]">
                            {cand.role} · {cand.city}
                          </div>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-[#F6F7FF] dark:bg-[#171931] border border-[#D9DDFA] dark:border-[#323870] text-[10px] font-semibold text-[#4F46E5] dark:text-[#A5B4FC] shrink-0">
                        {cand.acquisitionTag}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-[#6B7280] dark:text-[#8A94A6]">
                      <span className="font-mono">{cand.phone}</span>
                      <span>·</span>
                      <span>{cand.experienceYears}</span>
                      <span>·</span>
                      <span>{cand.sourceChannel}</span>
                    </div>

                    {cand.notes && (
                      <p className="text-[11px] text-[#4B5361] dark:text-[#94A3B8] line-clamp-2 leading-relaxed">
                        {cand.notes}
                      </p>
                    )}

                    <div className="flex items-center justify-between pt-1 text-xs">
                      <span className="font-mono text-[10px] text-[#9CA3AF]">
                        {cand.id} · {cand.createdAt}
                      </span>
                      {cand.linkedCaseId ? (
                        <button
                          type="button"
                          onClick={() => onOpenCase(cand.linkedCaseId!)}
                          className="font-medium text-[#0B6E66] dark:text-[#5EEAD4] hover:underline inline-flex items-center gap-1"
                        >
                          <span>Pratica {cand.linkedCaseId}</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onPromoteToCase(cand.id)}
                          className="h-7 px-2.5 rounded-md border border-[#D5D8DD] dark:border-[#2A3443] bg-white dark:bg-[#161C24] hover:border-[#0B6E66] text-[11px] font-medium text-[#0E1116] dark:text-white inline-flex items-center gap-1 transition-colors"
                        >
                          <Briefcase className="w-3 h-3 text-[#0B6E66] dark:text-[#5EEAD4]" />
                          <span>Apri pratica</span>
                        </button>
                      )}
                    </div>
                  </motion.div>
                ))
              )}
            </div>

            <div className="px-5 py-3 border-t border-[#ECEDF0] dark:border-[#1E2530] bg-[#FAFBFD] dark:bg-[#0F141B] flex items-center justify-between">
              <button
                type="button"
                onClick={() => onNavigate('candidates')}
                className="text-xs font-medium text-[#0B6E66] dark:text-[#5EEAD4] hover:underline inline-flex items-center gap-1"
              >
                <span>Apri elenco completo Candidati</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="text-xs text-[#6B7280] hover:text-[#0E1116] dark:hover:text-white"
              >
                Vai alla coda agenti
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
