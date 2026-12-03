import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Camera,
  Upload,
  MessageCircle,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Send,
  Smartphone,
} from 'lucide-react';
import type { CaseRecord, RouteView } from '../types';

type CandidateLang = 'fr' | 'ar' | 'it';

interface CandidateAppViewProps {
  youssefCase: CaseRecord;
  uploadedPassportFromApp: boolean;
  onCandidateUploadPassport: () => void;
  onCandidateSendQuestion: (message: string) => void;
  onNavigate: (route: RouteView) => void;
}

const COPY: Record<
  CandidateLang,
  {
    agency: string;
    greeting: string;
    roleLine: string;
    stageTitle: string;
    stageStep: string;
    stageBody: string;
    todoTitle: string;
    todoDoneTitle: string;
    todoBody: string;
    todoDoneBody: string;
    takePhoto: string;
    importFile: string;
    docsHeading: string;
    docPassport: string;
    docPassportStatus: string;
    docPassportUploaded: string;
    docWork: string;
    docWorkStatus: string;
    docIso: string;
    docIsoStatus: string;
    docIsoVerified: string;
    askCta: string;
    privacyLink: string;
    sendPlaceholder: string;
    sendButton: string;
    sentNotice: string;
  }
> = {
  fr: {
    agency: 'Riva',
    greeting: 'Bonjour Youssef',
    roleLine: 'Soudeur TIG · Meccanica Brianza Srl, Monza',
    stageTitle: 'Nulla osta en attente',
    stageStep: 'étape 4/7',
    stageBody:
      'La préfecture doit répondre avant le 1er décembre. Nous vous écrirons sur WhatsApp dès qu’il y a du nouveau.',
    todoTitle: 'À faire : nouveau passeport',
    todoDoneTitle: 'Passeport reçu !',
    todoBody:
      'Le vôtre expire le 14/03/2027. Envoyez une photo du nouveau dès que vous l’avez.',
    todoDoneBody:
      'Merci Youssef. Votre photo a été transmise à Giulia et est en cours de vérification.',
    takePhoto: 'Prendre une photo',
    importFile: 'Importer',
    docsHeading: 'Vos documents',
    docPassport: 'Passeport',
    docPassportStatus: 'à renouveler',
    docPassportUploaded: 'reçu · en vérification',
    docWork: 'Attestation de travail, diplôme',
    docWorkStatus: 'vérifiés',
    docIso: 'Permis de soudage ISO 9606',
    docIsoStatus: 'à envoyer',
    docIsoVerified: 'vérifié',
    askCta: 'Une question ? Écrivez-nous',
    privacyLink: 'Vos données : information sur la confidentialité',
    sendPlaceholder: 'Écrivez votre question en français ou darija…',
    sendButton: 'Envoyer',
    sentNotice: 'Message envoyé sur le fil WhatsApp de l’agence.',
  },
  ar: {
    agency: 'ريفا',
    greeting: 'مرحباً يوسف',
    roleLine: 'لحّام TIG · Meccanica Brianza Srl، مونزا',
    stageTitle: 'تصريح العمل قيد الانتظار',
    stageStep: 'المرحلة 4/7',
    stageBody:
      'يجب أن ترد الولاية قبل 1 ديسمبر. سنراسلك عبر واتساب فور وصول أي مستجد.',
    todoTitle: 'مطلوب: جواز سفر جديد',
    todoDoneTitle: 'تم استلام جواز السفر',
    todoBody:
      'تنتهي صلاحية جوازك في 14/03/2027. أرسل صورة الجواز الجديد فور استلامه.',
    todoDoneBody:
      'شكراً يوسف. وصلت الصورة إلى المسؤولة عن ملفك وجاري التحقق منها الآن.',
    takePhoto: 'التقاط صورة',
    importFile: 'استيراد ملف',
    docsHeading: 'وثائقك',
    docPassport: 'جواز السفر',
    docPassportStatus: 'للتجديد',
    docPassportUploaded: 'تم الإرسال',
    docWork: 'شهادة العمل والدبلوم',
    docWorkStatus: 'تم التحقق',
    docIso: 'شهادة اللحام ISO 9606',
    docIsoStatus: 'للإرسال',
    docIsoVerified: 'تم التحقق',
    askCta: 'هل لديك سؤال؟ راسلنا',
    privacyLink: 'بياناتك: معلومات حول الخصوصية',
    sendPlaceholder: 'اكتب سؤالك بالعربية أو الدارجة…',
    sendButton: 'إرسال',
    sentNotice: 'تم إرسال رسالتك إلى فريق الوكالة عبر واتساب.',
  },
  it: {
    agency: 'Riva',
    greeting: 'Ciao Youssef',
    roleLine: 'Saldatore TIG · Meccanica Brianza Srl, Monza',
    stageTitle: 'Nulla osta in attesa',
    stageStep: 'fase 4/7',
    stageBody:
      'La prefettura deve rispondere entro il 1° dicembre. Ti scriveremo su WhatsApp appena ci sono novità.',
    todoTitle: 'Da fare: nuovo passaporto',
    todoDoneTitle: 'Passaporto ricevuto!',
    todoBody:
      'Il tuo scade il 14/03/2027. Invia una foto del nuovo appena lo ritiri.',
    todoDoneBody:
      'Grazie Youssef. La foto è già arrivata nell’archivio di Giulia ed è in verifica.',
    takePhoto: 'Scatta una foto',
    importFile: 'Carica file',
    docsHeading: 'I tuoi documenti',
    docPassport: 'Passaporto',
    docPassportStatus: 'da rinnovare',
    docPassportUploaded: 'ricevuto · in verifica',
    docWork: 'Attestato di lavoro, diploma',
    docWorkStatus: 'verificati',
    docIso: 'Patentino saldatura ISO 9606',
    docIsoStatus: 'da inviare',
    docIsoVerified: 'verificato',
    askCta: 'Hai una domanda? Scrivici',
    privacyLink: 'I tuoi dati: informativa sulla privacy',
    sendPlaceholder: 'Scrivi un messaggio all’agenzia…',
    sendButton: 'Invia',
    sentNotice: 'Messaggio inviato nella chat WhatsApp dell’agenzia.',
  },
};

const STAGE_COPY: Record<
  CandidateLang,
  Record<number, { title: string; step: string; body: string }>
> = {
  fr: {
    1: { title: 'Sélection en cours', step: 'étape 1/7', body: 'Votre profil a été retenu pour Meccanica Brianza Srl. Préparez vos documents.' },
    2: { title: 'Collecte des documents', step: 'étape 2/7', body: 'Nous vérifions votre passeport et vos attestations avant le dépôt.' },
    3: { title: 'Demande déposée', step: 'étape 3/7', body: 'Le dossier est enregistré sur le portail ALI. Suivi automatique actif.' },
    4: { title: 'Nulla osta en attente', step: 'étape 4/7', body: 'La préfecture doit répondre avant le 1er décembre. Nous vous écrirons sur WhatsApp dès qu’il y a du nouveau.' },
    5: { title: 'Visa au consulat', step: 'étape 5/7', body: 'Nulla osta délivré ! Nous préparons votre rendez-vous au consulat d’Italie à Casablanca.' },
    6: { title: 'Préparation du voyage', step: 'étape 6/7', body: 'Visa approuvé. Votre billet d’avion et votre logement à Monza sont en cours de confirmation.' },
    7: { title: 'Contrat de séjour', step: 'étape 7/7', body: 'Bienvenue en Italie ! Signature finale prévue au guichet unique de Monza.' },
  },
  ar: {
    1: { title: 'الاختيار قيد المراجعة', step: 'المرحلة 1/7', body: 'تم اختيار ملفك للعمل لدى Meccanica Brianza Srl. يرجى تجهيز وثائقك.' },
    2: { title: 'جمع الوثائق', step: 'المرحلة 2/7', body: 'نتحقق الآن من جواز سفرك وشهاداتك المهنية قبل إيداع الطلب.' },
    3: { title: 'تم إيداع الطلب', step: 'المرحلة 3/7', body: 'تم تسجيل ملفك رسمياً على البوابة الإيطالية. سنتابع معك كل مستجد.' },
    4: { title: 'تصريح العمل قيد الانتظار', step: 'المرحلة 4/7', body: 'يجب أن ترد الولاية قبل 1 ديسمبر. سنراسلك عبر واتساب فور وصول أي مستجد.' },
    5: { title: 'التأشيرة في القنصلية', step: 'المرحلة 5/7', body: 'صدر تصريح العمل بنجاح! نرتب الآن موعدك في القنصلية الإيطالية بالدار البيضاء.' },
    6: { title: 'تحضير السفر والوصول', step: 'المرحلة 6/7', body: 'تمت الموافقة على التأشيرة. جاري تأكيد تذكرة الطيران والسكن في مونزا.' },
    7: { title: 'عقد الإقامة والعمل', step: 'المرحلة 7/7', body: 'مرحباً بك في إيطاليا! التوقيع النهائي مقرر في المكتب الموحد بمونزا.' },
  },
  it: {
    1: { title: 'Selezione in corso', step: 'fase 1/7', body: 'Il tuo profilo è stato scelto da Meccanica Brianza Srl. Prepariamo i documenti.' },
    2: { title: 'Raccolta documenti', step: 'fase 2/7', body: 'Stiamo verificando passaporto e attestati prima dell’invio della domanda.' },
    3: { title: 'Domanda inviata', step: 'fase 3/7', body: 'La pratica è stata depositata sul Portale ALI. Ti aggiorneremo su WhatsApp.' },
    4: { title: 'Nulla osta in attesa', step: 'fase 4/7', body: 'La prefettura deve rispondere entro il 1° dicembre. Ti scriveremo su WhatsApp appena ci sono novità.' },
    5: { title: 'Visto al consolato', step: 'fase 5/7', body: 'Nulla osta rilasciato! Stiamo fissando il tuo appuntamento al Consolato di Casablanca.' },
    6: { title: 'Preparazione ingresso', step: 'fase 6/7', body: 'Visto approvato. Volo e alloggio aziendale a Monza in conferma.' },
    7: { title: 'Contratto di soggiorno', step: 'fase 7/7', body: 'Benvenuto in Italia! Firma finale allo Sportello Unico di Monza.' },
  },
};

export function CandidateAppView({
  youssefCase,
  uploadedPassportFromApp,
  onCandidateUploadPassport,
  onCandidateSendQuestion,
  onNavigate,
}: CandidateAppViewProps) {
  const [lang, setLang] = useState<CandidateLang>('fr');
  const [capturing, setCapturing] = useState(false);
  const [composerOpen, setComposerOpen] = useState(false);
  const [questionText, setQuestionText] = useState('');
  const [questionSent, setQuestionSent] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);

  const isRtl = lang === 'ar';
  const t = COPY[lang];
  const stageInfo = STAGE_COPY[lang][youssefCase.currentStage] ?? {
    title: t.stageTitle,
    step: t.stageStep,
    body: t.stageBody,
  };

  const isoDocVerified =
    youssefCase.documents.find((d) => d.id === 'doc_iso')?.status === 'Verificato';

  const handleCapturePassport = () => {
    setCapturing(true);
    window.setTimeout(() => {
      setCapturing(false);
      onCandidateUploadPassport();
    }, 900);
  };

  const handleSendQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionText.trim()) return;
    onCandidateSendQuestion(questionText.trim());
    setQuestionText('');
    setQuestionSent(true);
    window.setTimeout(() => {
      setQuestionSent(false);
      setComposerOpen(false);
    }, 1800);
  };

  return (
    <div className="space-y-5">
      {/* Studio Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-display font-semibold tracking-tight text-[#0E1116] dark:text-[#F3F5F8]">
            App candidato · Vista telefono
          </h1>
          <p className="text-sm text-[#4B5361] dark:text-[#94A3B8] mt-0.5">
            Accesso via link senza password per Youssef El Amrani. Cambia lingua tra Francese, Arabo (RTL) e Italiano.
          </p>
        </div>

        {/* Quick language shortcut outside phone too */}
        <div className="flex items-center gap-1 p-1 rounded-lg bg-white dark:bg-[#11151B] border border-[#E5E7EB] dark:border-[#1E2530]">
          {(
            [
              { id: 'fr', label: 'Français (LTR)' },
              { id: 'ar', label: 'العربية (RTL)' },
              { id: 'it', label: 'Italiano' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLang(item.id)}
              className={`h-7 px-3 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                lang === item.id
                  ? 'bg-[#0B6E66] text-white'
                  : 'text-[#4B5361] dark:text-[#94A3B8] hover:text-[#0E1116] dark:hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Desktop 2-Column Stage: Realistic Phone Preview + Live Sync Companion */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Center: Interactive Phone Canvas */}
        <div className="lg:col-span-6 xl:col-span-5 flex justify-center">
          <div className="w-full max-w-[392px] rounded-[36px] bg-[#0E1116] p-3 shadow-2xl border border-[#262E3D]">
            {/* Phone Screen */}
            <div
              dir={isRtl ? 'rtl' : 'ltr'}
              data-testid="candidate-phone-screen"
              className={`bg-[#F7F8F9] dark:bg-[#0F141A] rounded-[26px] overflow-hidden min-h-[700px] flex flex-col justify-between transition-all ${
                isRtl ? 'font-arabic' : ''
              }`}
            >
              <div>
                {/* Phone Top Bar */}
                <div className="px-5 pt-5 pb-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-10 h-10 rounded-xl bg-white border border-[#E2E5EB] dark:border-white/15 p-0.5 flex items-center justify-center shrink-0 shadow-2xs overflow-hidden">
                      <img
                        src="/assets/aistudio/Progetto_senza_titolo__2___1__abe23a49.png"
                        alt="Economia Politica · Jobåån"
                        className="w-full h-full object-contain"
                      />
                    </span>
                    <span className="text-sm font-display font-semibold text-[#0E1116] dark:text-white">
                      {t.agency}
                    </span>
                  </div>

                  {/* In-App Language Switcher (PDF Page 3 exact control) */}
                  <div
                    role="group"
                    aria-label="Lingua app candidato"
                    className="flex items-center rounded-xl border border-[#E2E5EB] dark:border-[#242D3B] bg-white dark:bg-[#161C24] overflow-hidden p-0.5"
                  >
                    {(
                      [
                        { id: 'fr', label: 'FR' },
                        { id: 'ar', label: 'العربية' },
                        { id: 'it', label: 'IT' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setLang(opt.id)}
                        className={`h-8 px-2.5 rounded-lg text-xs font-semibold transition-colors ${
                          lang === opt.id
                            ? 'bg-[#0E1116] text-white dark:bg-white dark:text-[#0E1116]'
                            : 'text-[#4B5361] dark:text-[#94A3B8]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Body Content */}
                <div className="px-5 pb-5 space-y-4">
                  {/* Greeting */}
                  <div className="pt-1">
                    <h2 className="text-[24px] font-display font-bold text-[#0E1116] dark:text-white leading-tight">
                      {t.greeting}
                    </h2>
                    <p className="text-[13px] text-[#4B5361] dark:text-[#94A3B8] mt-1">
                      {t.roleLine}
                    </p>
                  </div>

                  {/* Deep Teal Status Hero Card */}
                  <div className="rounded-2xl bg-[#0B6E66] text-white p-4 space-y-3 shadow-sm">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-[16px] font-display font-semibold">
                        {stageInfo.title}
                      </span>
                      <span className="font-mono text-xs text-white/85 shrink-0">
                        {stageInfo.step}
                      </span>
                    </div>

                    {/* 7-segment bar */}
                    <div className="grid grid-cols-7 gap-1.5" aria-hidden="true">
                      {Array.from({ length: 7 }, (_, idx) => {
                        const step = idx + 1;
                        const active = step === youssefCase.currentStage;
                        const done = step < youssefCase.currentStage;
                        return (
                          <span
                            key={step}
                            className={`h-1.5 rounded-full ${
                              active
                                ? 'bg-white'
                                : done
                                  ? 'bg-white/45'
                                  : 'bg-white/15'
                            }`}
                          />
                        );
                      })}
                    </div>

                    <p className="text-[13px] text-white/90 leading-relaxed">{stageInfo.body}</p>
                  </div>

                  {/* Action Card: Renew Passport */}
                  <div className="rounded-2xl bg-white dark:bg-[#151B23] border border-[#E7E8EB] dark:border-[#222B38] p-4 space-y-3.5">
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          uploadedPassportFromApp
                            ? 'bg-[#E8F6EE] text-[#067647] dark:bg-[#0E2B1E] dark:text-[#34D399]'
                            : 'bg-[#FEF3E6] text-[#B54708] dark:bg-[#2F1E0E] dark:text-[#FBBF24]'
                        }`}
                      >
                        {uploadedPassportFromApp ? (
                          <CheckCircle2 className="w-5 h-5" />
                        ) : (
                          <Camera className="w-5 h-5" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-[15px] font-display font-semibold text-[#0E1116] dark:text-white">
                          {uploadedPassportFromApp ? t.todoDoneTitle : t.todoTitle}
                        </div>
                        <p className="text-[13px] text-[#4B5361] dark:text-[#94A3B8] mt-1 leading-snug">
                          {uploadedPassportFromApp ? t.todoDoneBody : t.todoBody}
                        </p>
                      </div>
                    </div>

                    {!uploadedPassportFromApp && (
                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          disabled={capturing}
                          onClick={handleCapturePassport}
                          className="h-11 px-3 rounded-xl bg-[#0B6E66] hover:bg-[#08564F] text-white text-[13px] font-semibold inline-flex items-center justify-center gap-2 transition-colors active:scale-[0.98]"
                        >
                          <Camera className="w-4 h-4 shrink-0" />
                          <span className="truncate">
                            {capturing ? '…' : t.takePhoto}
                          </span>
                        </button>
                        <button
                          type="button"
                          disabled={capturing}
                          onClick={handleCapturePassport}
                          className="h-11 px-3 rounded-xl border border-[#D5D8DD] dark:border-[#2A3443] bg-white dark:bg-[#1B222D] text-[#0E1116] dark:text-white text-[13px] font-medium inline-flex items-center justify-center gap-2 transition-colors active:scale-[0.98]"
                        >
                          <Upload className="w-4 h-4 shrink-0" />
                          <span className="truncate">{t.importFile}</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Documents Status List */}
                  <div className="rounded-2xl bg-white dark:bg-[#151B23] border border-[#E7E8EB] dark:border-[#222B38] p-4 space-y-3">
                    <h3 className="text-[15px] font-display font-semibold text-[#0E1116] dark:text-white">
                      {t.docsHeading}
                    </h3>
                    <div className="divide-y divide-[#F1F2F5] dark:divide-[#1F2733] text-[13px]">
                      <div className="py-2.5 flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2.5 text-[#0E1116] dark:text-[#E2E8F0]">
                          <span
                            aria-hidden="true"
                            className={`w-2 h-2 rounded-full shrink-0 ${
                              uploadedPassportFromApp ? 'bg-[#067647]' : 'bg-[#D97706]'
                            }`}
                          />
                          <span>{t.docPassport}</span>
                        </span>
                        <span
                          className={`text-xs font-medium ${
                            uploadedPassportFromApp
                              ? 'text-[#067647] dark:text-[#34D399]'
                              : 'text-[#B54708] dark:text-[#FBBF24]'
                          }`}
                        >
                          {uploadedPassportFromApp ? t.docPassportUploaded : t.docPassportStatus}
                        </span>
                      </div>

                      <div className="py-2.5 flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2.5 text-[#0E1116] dark:text-[#E2E8F0]">
                          <span
                            aria-hidden="true"
                            className="w-2 h-2 rounded-full bg-[#067647] shrink-0"
                          />
                          <span>{t.docWork}</span>
                        </span>
                        <span className="text-xs font-medium text-[#067647] dark:text-[#34D399]">
                          {t.docWorkStatus}
                        </span>
                      </div>

                      <div className="py-2.5 flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2.5 text-[#0E1116] dark:text-[#E2E8F0]">
                          <span
                            aria-hidden="true"
                            className={`w-2 h-2 rounded-full shrink-0 ${
                              isoDocVerified ? 'bg-[#067647]' : 'bg-[#B42318]'
                            }`}
                          />
                          <span>{t.docIso}</span>
                        </span>
                        <span
                          className={`text-xs font-medium ${
                            isoDocVerified
                              ? 'text-[#067647] dark:text-[#34D399]'
                              : 'text-[#B42318] dark:text-[#F87171]'
                          }`}
                        >
                          {isoDocVerified ? t.docIsoVerified : t.docIsoStatus}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom CTA + Privacy */}
              <div className="px-5 pb-5 pt-2 space-y-3">
                <AnimatePresence mode="wait">
                  {composerOpen ? (
                    <motion.form
                      key="composer"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      onSubmit={handleSendQuestion}
                      className="rounded-2xl bg-white dark:bg-[#151B23] border border-[#0B6E66] p-3 space-y-2.5"
                    >
                      {questionSent ? (
                        <div className="py-2 text-center text-xs font-medium text-[#067647] dark:text-[#34D399]">
                          {t.sentNotice}
                        </div>
                      ) : (
                        <>
                          <input
                            type="text"
                            autoFocus
                            value={questionText}
                            onChange={(e) => setQuestionText(e.target.value)}
                            placeholder={t.sendPlaceholder}
                            className="w-full text-xs bg-transparent text-[#0E1116] dark:text-white focus:outline-none"
                          />
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setComposerOpen(false)}
                              className="h-8 px-2.5 text-xs text-[#6B7280]"
                            >
                              ×
                            </button>
                            <button
                              type="submit"
                              className="h-8 px-3 rounded-lg bg-[#0B6E66] text-white text-xs font-medium inline-flex items-center gap-1.5"
                            >
                              <Send className="w-3 h-3" />
                              <span>{t.sendButton}</span>
                            </button>
                          </div>
                        </>
                      )}
                    </motion.form>
                  ) : (
                    <button
                      key="ask-btn"
                      type="button"
                      onClick={() => setComposerOpen(true)}
                      className="w-full h-12 rounded-2xl bg-white dark:bg-[#151B23] border border-[#D5D8DD] dark:border-[#2A3443] text-[14px] font-semibold text-[#0E1116] dark:text-white inline-flex items-center justify-center gap-2 hover:bg-[#F3F4F6] dark:hover:bg-[#1D2430] transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>{t.askCta}</span>
                    </button>
                  )}
                </AnimatePresence>

                <button
                  type="button"
                  onClick={() => setPrivacyOpen((p) => !p)}
                  className="w-full text-center text-xs text-[#0B6E66] dark:text-[#5EEAD4] underline underline-offset-2"
                >
                  {t.privacyLink}
                </button>
                {privacyOpen && (
                  <div className="p-3 rounded-xl bg-white dark:bg-[#151B23] border border-[#E7E8EB] dark:border-[#222B38] text-[11px] text-[#4B5361] dark:text-[#94A3B8] leading-relaxed">
                    {lang === 'ar'
                      ? 'يتم تشفير جميع وثائقك وحفظها فقط لإجراءات التأشيرة وعقد العمل وفق لائحة GDPR.'
                      : lang === 'it'
                        ? 'I tuoi documenti sono cifrati e utilizzati esclusivamente per la procedura di visto e il contratto di lavoro (GDPR).'
                        : 'Vos documents sont chiffrés et utilisés uniquement pour votre procédure de visa et contrat de travail (RGPD).'}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Companion Panel: Real-time Agency Sync Context */}
        <div className="lg:col-span-6 xl:col-span-7 space-y-4">
          <div className="bg-white dark:bg-[#11151B] border border-[#E7E8EB] dark:border-[#1E2530] rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-[#E6F3F1] dark:bg-[#0F2E2B] text-[#0B6E66] dark:text-[#5EEAD4] flex items-center justify-center">
                <Smartphone className="w-4 h-4" />
              </span>
              <div>
                <h2 className="text-[15px] font-display font-semibold text-[#0E1116] dark:text-white">
                  Sincronizzazione bidirezionale con il back-office
                </h2>
                <p className="text-xs text-[#6B7280] dark:text-[#8A94A6]">
                  Tutto ciò che il candidato fa da telefono aggiorna in tempo reale la pratica e l’archivio di Giulia.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="p-3.5 rounded-lg bg-[#F8F9FB] dark:bg-[#151B24] border border-[#ECEDF0] dark:border-[#1E2530] space-y-1.5">
                <div className="text-xs font-semibold text-[#0E1116] dark:text-white">
                  1. Layout bilingue nativo RTL
                </div>
                <p className="text-xs text-[#4B5361] dark:text-[#94A3B8] leading-relaxed">
                  Passando da <span className="font-mono">FR</span> a <span className="font-arabic font-semibold">العربية</span> l’intera interfaccia si specchia da destra a sinistra con tipografia dedicata <span className="font-mono">IBM Plex Sans Arabic</span> e pulsanti touch da 44px.
                </p>
              </div>
              <div className="p-3.5 rounded-lg bg-[#F8F9FB] dark:bg-[#151B24] border border-[#ECEDF0] dark:border-[#1E2530] space-y-1.5">
                <div className="text-xs font-semibold text-[#0E1116] dark:text-white">
                  2. Foto diretta nell’archivio
                </div>
                <p className="text-xs text-[#4B5361] dark:text-[#94A3B8] leading-relaxed">
                  Prova a toccare «{t.takePhoto}» sullo schermo del telefono: il nuovo passaporto entra subito nella pratica <span className="font-mono">pr_7Hk2Qm</span> e nel registro attività.
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-[#ECEDF0] dark:border-[#1E2530] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-[#4B5361] dark:text-[#94A3B8]">
                <ShieldCheck className="w-4 h-4 text-[#0B6E66] dark:text-[#5EEAD4]" />
                <span>
                  Stato attuale sincronizzato:{' '}
                  <strong className="text-[#0E1116] dark:text-white">
                    {uploadedPassportFromApp
                      ? 'Nuovo passaporto ricevuto dall’app'
                      : 'In attesa di invio nuovo passaporto'}
                  </strong>
                </span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('case-detail')}
                  className="text-xs font-medium text-[#0B6E66] dark:text-[#5EEAD4] hover:underline inline-flex items-center gap-1"
                >
                  <span>Vai alla pratica</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('messages')}
                  className="text-xs font-medium text-[#0B6E66] dark:text-[#5EEAD4] hover:underline inline-flex items-center gap-1"
                >
                  <span>Apri WhatsApp</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Live Synced Activity Preview */}
          <div className="bg-white dark:bg-[#11151B] border border-[#E7E8EB] dark:border-[#1E2530] rounded-xl p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="text-[14px] font-display font-semibold text-[#0E1116] dark:text-white">
                Ultimi eventi sul fascicolo pr_7Hk2Qm
              </h3>
              <span className="font-mono text-[11px] text-[#6B7280] dark:text-[#8A94A6]">
                tempo reale
              </span>
            </div>
            <div className="divide-y divide-[#F1F2F5] dark:divide-[#1A202B]">
              {youssefCase.activityLog.slice(0, 4).map((entry) => (
                <div key={entry.id} className="py-2.5 flex items-start justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <span className="font-semibold text-[#0E1116] dark:text-[#F3F5F8]">
                      {entry.actorName}
                    </span>
                    <p className="text-[#4B5361] dark:text-[#94A3B8] mt-0.5 leading-relaxed">
                      {entry.message}
                    </p>
                  </div>
                  <span className="font-mono text-[10px] text-[#6B7280] shrink-0">
                    {entry.timestamp}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
