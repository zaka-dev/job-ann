import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  RotateCcw,
  FileText,
  ShieldCheck,
  Maximize2,
  X,
} from 'lucide-react';
import type { ArchiveFile } from '../../types';

const WORKSHOP_IMAGES = {
  setup: '/src/assets/images/tig_workshop_setup_1796049369242.jpg',
  welding: '/src/assets/images/tig_welding_action_1796049369970.jpg',
  bead: '/src/assets/images/tig_bead_closeup_1796049371497.jpg',
  cad: '/src/assets/images/cad_blueprint_hands_1796049371321.jpg',
} as const;

type WorkshopImageKey = keyof typeof WORKSHOP_IMAGES;

const imageCache: Partial<Record<WorkshopImageKey, HTMLImageElement>> = {};

function getCachedImage(key: WorkshopImageKey, onLoad: () => void): HTMLImageElement | null {
  if (typeof window === 'undefined') return null;
  const existing = imageCache[key];
  if (existing) {
    if (existing.complete && existing.naturalWidth > 0) return existing;
    return null;
  }
  const img = new Image();
  img.referrerPolicy = 'no-referrer';
  img.onload = onLoad;
  img.src = WORKSHOP_IMAGES[key];
  imageCache[key] = img;
  return null;
}

export function formatTimecode(sec: number): string {
  const safe = Math.max(0, sec);
  const m = Math.floor(safe / 60);
  const s = Math.floor(safe % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function getPhotoForPreset(preset: ArchiveFile['visualPreset']): {
  src: string;
  alt: string;
  objectPosition?: string;
} | null {
  switch (preset) {
    case 'tig-video':
      return {
        src: WORKSHOP_IMAGES.welding,
        alt: 'Saldatura TIG su tubo inox in officina',
        objectPosition: 'center center',
      };
    case 'pipe-video':
      return {
        src: WORKSHOP_IMAGES.welding,
        alt: 'Saldatura tubo inox inviata da WhatsApp',
        objectPosition: '58% 46%',
      };
    case 'intro-video':
      return {
        src: WORKSHOP_IMAGES.setup,
        alt: 'Banco officina a Casablanca per presentazione lavoro',
        objectPosition: 'center center',
      };
    case 'cad-video':
      return {
        src: WORKSHOP_IMAGES.cad,
        alt: 'Lettura disegno tecnico CAD su banco officina',
        objectPosition: 'center center',
      };
    case 'weld-macro':
      return {
        src: WORKSHOP_IMAGES.bead,
        alt: 'Dettaglio ravvicinato del cordone di saldatura TIG',
        objectPosition: 'center center',
      };
    case 'weld-side':
      return {
        src: WORKSHOP_IMAGES.setup,
        alt: 'Allineamento laterale del tubo in acciaio inox',
        objectPosition: '35% 55%',
      };
    default:
      return null;
  }
}

export function ArchiveThumbnailVisual({
  preset,
  duration,
  analyzing,
}: {
  preset: ArchiveFile['visualPreset'];
  duration?: string;
  analyzing?: boolean;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const photo = getPhotoForPreset(preset);
  const isVideo =
    preset === 'tig-video' ||
    preset === 'intro-video' ||
    preset === 'cad-video' ||
    preset === 'pipe-video';

  return (
    <div
      className={`relative h-28 w-full overflow-hidden rounded-t-[11px] select-none ${
        photo ? 'bg-[#111923]' : 'bg-[#F4F5F7] dark:bg-[#161C24]'
      }`}
    >
      {photo && !imgFailed ? (
        <>
          <img
            src={photo.src}
            alt={photo.alt}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            style={{ objectPosition: photo.objectPosition }}
            className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
              preset === 'intro-video' ? 'brightness-[0.88] contrast-[1.04]' : ''
            }`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/20 pointer-events-none" />
        </>
      ) : photo && imgFailed ? (
        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#101822] to-[#1E293B] text-[10px] font-mono text-white/50">
          OFF-LINE PREVIEW
        </div>
      ) : null}

      {preset === 'voice-note' && (
        <div className="w-full h-full flex items-center justify-center gap-1 px-6">
          {[14, 26, 40, 22, 48, 34, 52, 28, 42, 20, 36, 46, 24, 18, 30, 16].map((h, idx) => (
            <span
              key={idx}
              style={{ height: `${h}%` }}
              className="w-1.5 rounded-full bg-[#0B6E66]/70 dark:bg-[#14B8A6]/75"
            />
          ))}
        </div>
      )}

      {preset === 'passport' && (
        <div className="w-full h-full flex flex-col justify-between px-3.5 pt-8 pb-2.5 bg-[#EFF2F5] dark:bg-[#171E27]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[8.5px] font-mono tracking-wider text-[#6B7280] dark:text-[#94A3B8] truncate">
              ROYAUME DU MAROC · PASSEPORT
            </span>
            <span className="text-[9px] font-mono font-semibold text-[#0B6E66] dark:text-[#5EEAD4] shrink-0">
              MAR
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-8 rounded bg-[#D5DBE3] dark:bg-[#273140] shrink-0" />
            <div className="space-y-1 flex-1">
              <div className="h-1.5 w-24 rounded bg-[#CBD5E1] dark:bg-[#334155]" />
              <div className="h-1.5 w-16 rounded bg-[#DCE2EA] dark:bg-[#26303E]" />
            </div>
          </div>
          <div className="font-mono text-[8px] tracking-widest text-[#64748B] truncate border-t border-[#DDE2E8] dark:border-[#242E3C] pt-1">
            P&lt;MAREL&lt;AMRANI&lt;&lt;YOUSSEF&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;
          </div>
        </div>
      )}

      {preset === 'iso-patentino' && (
        <div className="w-full h-full flex flex-col justify-between px-3.5 pt-8 pb-3 bg-[#EDF5F4] dark:bg-[#112422]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[9px] font-mono font-semibold text-[#0B6E66] dark:text-[#5EEAD4]">
              EN ISO 9606-1 · TIG 141
            </span>
            <ShieldCheck className="w-3.5 h-3.5 text-[#0B6E66] dark:text-[#5EEAD4] shrink-0" />
          </div>
          <div>
            <div className="text-[11px] font-display font-semibold text-[#0E1116] dark:text-[#E2E8F0]">
              Acciaio Inox FM5
            </div>
            <div className="text-[9.5px] font-mono text-[#4B5361] dark:text-[#94A3B8]">
              BUREAU VERITAS · VALIDO 11/2028
            </div>
          </div>
          <div className="h-1 w-full rounded bg-[#0B6E66]/20 overflow-hidden">
            <div className="h-full w-4/5 bg-[#0B6E66] dark:bg-[#14B8A6]" />
          </div>
        </div>
      )}

      {(preset === 'work-cert' ||
        preset === 'diploma' ||
        preset === 'italian-cert' ||
        preset === 'id-photo') && (
        <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-[#6B7280] dark:text-[#94A3B8]">
          {preset === 'id-photo' ? (
            <div className="w-11 h-14 rounded-md border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#1F2733] flex flex-col items-center justify-center gap-1">
              <div className="w-4 h-4 rounded-full bg-[#CBD5E1] dark:bg-[#475569]" />
              <div className="w-7 h-3 rounded-t-full bg-[#CBD5E1] dark:bg-[#475569]" />
            </div>
          ) : (
            <div className="w-10 h-12 rounded-md border border-[#D5D8DD] dark:border-[#2C3544] bg-white dark:bg-[#1D2430] flex flex-col items-center justify-center gap-1.5 p-2 shadow-2xs">
              <FileText className="w-4 h-4 text-[#0B6E66] dark:text-[#5EEAD4]" />
              <div className="w-full h-1 rounded bg-[#E5E7EB] dark:bg-[#334155]" />
              <div className="w-2/3 h-1 rounded bg-[#E5E7EB] dark:bg-[#334155]" />
            </div>
          )}
        </div>
      )}

      {/* Play glyph for videos */}
      {isVideo && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-9 h-9 rounded-full bg-black/55 backdrop-blur-[2px] border border-white/30 text-white flex items-center justify-center shadow-md transition-transform group-hover:scale-105">
            <Play className="w-4 h-4 fill-current ml-0.5" />
          </div>
        </div>
      )}

      {/* Duration badge */}
      {duration && (
        <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/75 text-white font-mono text-[10px] tabular-nums">
          {duration}
        </span>
      )}

      {/* Active AI Agent scan-line effect */}
      {analyzing && (
        <div className="absolute inset-0 pointer-events-none bg-[#4F46E5]/10">
          <div className="w-full h-8 bg-gradient-to-b from-transparent via-[#4F46E5]/45 to-transparent animate-agent-scan" />
        </div>
      )}
    </div>
  );
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  hot: boolean;
}

interface SmokeWisp {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
}

type ShotKind = 'setup' | 'tack' | 'welding' | 'bead' | 'cad' | 'intro';

function resolveShot(preset: ArchiveFile['visualPreset'], timeSec: number, durationSec: number): {
  shot: ShotKind;
  imageKey: WorkshopImageKey;
  camStamp: string;
  subtitle?: { fr: string; it: string };
} {
  if (preset === 'cad-video') {
    return {
      shot: 'cad',
      imageKey: 'cad',
      camStamp: '08/11/2026 · 16:18 · Casablanca · 720p',
    };
  }
  if (preset === 'intro-video') {
    const subs = [
      {
        fr: '«Bonjour, je suis Youssef, soudeur TIG inox depuis 5 ans à Casablanca.»',
        it: '«Buongiorno, sono Youssef, saldatore TIG inox da 5 anni a Casablanca.»',
      },
      {
        fr: '«Je travaille surtout sur des tubes AISI 316L et la lecture de plans.»',
        it: '«Lavoro soprattutto su tubi AISI 316L e lettura di disegni tecnici.»',
      },
      {
        fr: '«Je suis prêt à rejoindre l’atelier en Italie dès que le visa est prêt.»',
        it: '«Sono pronto a iniziare in officina in Italia appena il visto è pronto.»',
      },
    ];
    const subIdx = Math.min(subs.length - 1, Math.floor((timeSec / Math.max(1, durationSec)) * subs.length));
    return {
      shot: 'intro',
      imageKey: 'setup',
      camStamp: '02/11/2026 · 11:09 · WhatsApp Video · 720p',
      subtitle: subs[subIdx],
    };
  }
  if (preset === 'pipe-video') {
    const ratio = timeSec / Math.max(1, durationSec);
    if (ratio < 0.22) {
      return {
        shot: 'setup',
        imageKey: 'setup',
        camStamp: 'OGGI · 15:04 · WhatsApp Video · 720p',
      };
    }
    if (ratio < 0.82) {
      return {
        shot: 'welding',
        imageKey: 'welding',
        camStamp: 'OGGI · 15:04 · WhatsApp Video · 720p',
      };
    }
    return {
      shot: 'bead',
      imageKey: 'bead',
      camStamp: 'OGGI · 15:05 · WhatsApp Video · 720p',
    };
  }

  // Default: tig-video ("Prova pratica: TIG su tubo inox", 02:14)
  if (timeSec < 40) {
    return {
      shot: 'setup',
      imageKey: 'setup',
      camStamp: '14/11/2026 · 14:42 · Casablanca · 720p',
    };
  }
  if (timeSec < 80) {
    return {
      shot: 'tack',
      imageKey: 'setup',
      camStamp: '14/11/2026 · 14:43 · Casablanca · 720p',
    };
  }
  if (timeSec < 120) {
    return {
      shot: 'welding',
      imageKey: 'welding',
      camStamp: '14/11/2026 · 14:43 · Casablanca · 720p',
    };
  }
  return {
    shot: 'bead',
    imageKey: 'bead',
    camStamp: '14/11/2026 · 14:44 · Casablanca · 720p',
  };
}

/**
 * Amateur handheld smartphone workshop canvas engine.
 * Renders real photographic workshop frames with organic handheld camera sway,
 * live TIG arc flicker, particle sparks, rising argon smoke, and phone exposure pumping.
 */
function AmateurWorkshopCanvas({
  file,
  currentTime,
  isPlaying,
  playbackRate,
  onTogglePlay,
}: {
  file: ArchiveFile;
  currentTime: number;
  isPlaying: boolean;
  playbackRate: number;
  onTogglePlay: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sparksRef = useRef<SparkParticle[]>([]);
  const smokeRef = useRef<SmokeWisp[]>([]);
  const animTimeRef = useRef<number>(currentTime);
  const currentTimeRef = useRef<number>(currentTime);
  const isPlayingRef = useRef<boolean>(isPlaying);
  const playbackRateRef = useRef<number>(playbackRate);
  const [imageTick, setImageTick] = useState(0);
  const drawOnceRef = useRef<(() => void) | null>(null);

  currentTimeRef.current = currentTime;
  isPlayingRef.current = isPlaying;
  playbackRateRef.current = playbackRate;

  // Keep animTime synced on explicit external seeks and redraw when paused
  useEffect(() => {
    if (Math.abs(animTimeRef.current - currentTime) > 0.65 || !isPlaying) {
      animTimeRef.current = currentTime;
      if (Math.abs(animTimeRef.current - currentTime) > 0.65) {
        sparksRef.current = [];
        smokeRef.current = [];
      }
      if (!isPlaying) {
        drawOnceRef.current?.();
      }
    }
  }, [currentTime, file.id, isPlaying]);

  // Preload all 4 workshop photos once
  useEffect(() => {
    const keys: WorkshopImageKey[] = ['setup', 'welding', 'bead', 'cad'];
    keys.forEach((k) => {
      getCachedImage(k, () => setImageTick((v) => v + 1));
    });
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 640;
    const H = 360;
    const durationSec = file.durationSec ?? 134;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let lastTs = performance.now();

    const drawFrame = (now: number, advance: boolean) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      if (advance && isPlayingRef.current) {
        animTimeRef.current = (animTimeRef.current + dt * playbackRateRef.current) % durationSec;
      } else if (!isPlayingRef.current) {
        animTimeRef.current = currentTimeRef.current;
      }

      const t = animTimeRef.current;
      const { shot, imageKey, camStamp, subtitle } = resolveShot(file.visualPreset, t, durationSec);
      const img = getCachedImage(imageKey, () => setImageTick((v) => v + 1));

      // Clear background
      ctx.fillStyle = '#0B1118';
      ctx.fillRect(0, 0, W, H);

      // Handheld smartphone camera physics (gentle natural breathing + micro-tremor)
      const motionScale = prefersReduced ? 0.12 : 1;
      const shakeAmp = shot === 'welding' ? 5.2 : shot === 'bead' ? 3.2 : 4.1;
      const camDx =
        (Math.sin(t * 1.35) * 0.55 + Math.sin(t * 3.1 + 1.2) * 0.3 + Math.cos(t * 6.8) * 0.15) *
        shakeAmp *
        motionScale;
      const camDy =
        (Math.cos(t * 1.15 + 0.4) * 0.55 + Math.sin(t * 2.7 + 2.1) * 0.3 + Math.sin(t * 5.9) * 0.15) *
        (shakeAmp * 0.78) *
        motionScale;
      const camRoll =
        (Math.sin(t * 0.85 + 0.7) * 0.007 + Math.cos(t * 2.4) * 0.0028) * motionScale;

      // Shot-specific organic zoom & pan framing
      let baseZoom = 1.09;
      let panX = 0;
      let panY = 0;

      if (shot === 'setup') {
        const p = Math.min(1, t / 40);
        baseZoom = 1.08 + p * 0.07;
        panX = (-14 + p * 26) * motionScale;
        panY = (4 - p * 8) * motionScale;
      } else if (shot === 'tack') {
        const p = Math.min(1, Math.max(0, (t - 40) / 40));
        baseZoom = 1.17 + Math.sin(p * Math.PI) * 0.07;
        panX = (8 - p * 18) * motionScale;
        panY = (6 - p * 4) * motionScale;
      } else if (shot === 'welding') {
        const p = Math.min(1, Math.max(0, (t - 80) / 40));
        baseZoom = 1.11 + Math.sin(t * 0.6) * 0.035 + p * 0.04;
        panX = (-8 + p * 18) * motionScale;
        panY = (Math.sin(t * 0.9) * 5) * motionScale;
      } else if (shot === 'bead') {
        const p = Math.min(1, Math.max(0, (t - 120) / 14));
        baseZoom = 1.08 + p * 0.13;
        panX = (-18 + p * 36) * motionScale;
        panY = 2 * motionScale;
      } else if (shot === 'cad') {
        baseZoom = 1.1 + Math.sin(t * 0.35) * 0.05;
        panX = Math.sin(t * 0.42) * 24 * motionScale;
        panY = Math.cos(t * 0.31) * 12 * motionScale;
      } else if (shot === 'intro') {
        baseZoom = 1.08 + Math.sin(t * 0.28) * 0.03;
        panX = Math.sin(t * 0.35) * 12 * motionScale;
        panY = Math.cos(t * 0.4) * 5 * motionScale;
      }

      // Draw photographic base layer with handheld transform
      ctx.save();
      ctx.translate(W / 2 + camDx + panX, H / 2 + camDy + panY);
      ctx.rotate(camRoll);
      ctx.scale(baseZoom, baseZoom);
      if (img && img.complete && img.naturalWidth > 0) {
        const imgAspect = img.naturalWidth / img.naturalHeight;
        const canvasAspect = W / H;
        let dw = W;
        let dh = H;
        if (imgAspect > canvasAspect) {
          dw = H * imgAspect;
        } else {
          dh = W / imgAspect;
        }
        ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
      } else {
        // Graceful fallback workshop backdrop while image finishes loading
        const bg = ctx.createLinearGradient(-W / 2, -H / 2, W / 2, H / 2);
        bg.addColorStop(0, '#131C27');
        bg.addColorStop(1, '#0B1017');
        ctx.fillStyle = bg;
        ctx.fillRect(-W / 2, -H / 2, W, H);
      }
      ctx.restore();

      // Determine active TIG electric arc intensity
      const tackCycle = (t * 0.9) % 4.2;
      const isTackFlash = shot === 'tack' && tackCycle > 1.3 && tackCycle < 1.95;
      const isArcActive = shot === 'welding' || isTackFlash;

      // Dynamic TIG welding arc flicker, smartphone exposure pumping, sparks & smoke
      if (isArcActive) {
        const arcCenterX =
          (shot === 'welding' ? W * 0.51 : W * 0.53) +
          camDx * 0.9 +
          Math.sin(t * 2.2) * (shot === 'welding' ? 14 : 4);
        const arcCenterY = (shot === 'welding' ? H * 0.53 : H * 0.55) + camDy * 0.9;

        const flicker =
          prefersReduced
            ? 0.78
            : 0.62 +
              0.24 * Math.sin(t * 47.0) +
              0.14 * Math.cos(t * 89.0) +
              (Math.sin(t * 173.0) > 0.65 ? 0.22 : 0);

        // Smartphone auto-exposure dip around bright arc
        ctx.fillStyle = `rgba(4, 9, 18, ${(0.16 * flicker).toFixed(3)})`;
        ctx.fillRect(0, 0, W, H);

        // Cyan-white TIG arc light bloom
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const outerR = (shot === 'welding' ? 215 : 155) * (0.88 + flicker * 0.22);
        const bloom = ctx.createRadialGradient(
          arcCenterX,
          arcCenterY,
          3,
          arcCenterX,
          arcCenterY,
          outerR
        );
        bloom.addColorStop(0, `rgba(255, 255, 255, ${Math.min(1, 0.92 * flicker)})`);
        bloom.addColorStop(0.14, `rgba(186, 230, 253, ${(0.75 * flicker).toFixed(3)})`);
        bloom.addColorStop(0.42, `rgba(56, 189, 248, ${(0.34 * flicker).toFixed(3)})`);
        bloom.addColorStop(0.75, `rgba(14, 165, 233, ${(0.1 * flicker).toFixed(3)})`);
        bloom.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = bloom;
        ctx.fillRect(0, 0, W, H);

        // Subtle smartphone lens horizontal flare streak from electric arc
        const flare = ctx.createLinearGradient(arcCenterX - 150, arcCenterY, arcCenterX + 150, arcCenterY);
        flare.addColorStop(0, 'rgba(56, 189, 248, 0)');
        flare.addColorStop(0.5, `rgba(224, 242, 254, ${(0.42 * flicker).toFixed(3)})`);
        flare.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = flare;
        ctx.fillRect(arcCenterX - 150, arcCenterY - 2, 300, 4);
        ctx.restore();

        // Spawn & step sparks when playing (or seed deterministic sparks when paused so frame looks alive)
        if (sparksRef.current.length === 0 && !isPlayingRef.current) {
          for (let i = 0; i < 24; i++) {
            const ang = -Math.PI * 0.9 + (i / 24) * Math.PI * 1.5;
            const dist = 12 + ((i * 37) % 110);
            sparksRef.current.push({
              x: arcCenterX + Math.cos(ang) * dist,
              y: arcCenterY + Math.sin(ang) * dist * 0.75,
              vx: Math.cos(ang) * 120,
              vy: Math.sin(ang) * 90 + 30,
              life: 0.4,
              maxLife: 0.7,
              size: 1.5 + (i % 3) * 0.5,
              hot: i % 3 === 0,
            });
          }
        } else if (advance && isPlayingRef.current && !prefersReduced) {
          const spawnCount = shot === 'welding' ? 4 : 2;
          for (let i = 0; i < spawnCount; i++) {
            if (sparksRef.current.length < 70) {
              const angle = -Math.PI * 0.85 + Math.random() * Math.PI * 1.45;
              const speed = 95 + Math.random() * 210;
              sparksRef.current.push({
                x: arcCenterX + (Math.random() - 0.5) * 6,
                y: arcCenterY + (Math.random() - 0.5) * 6,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 45,
                life: 0,
                maxLife: 0.32 + Math.random() * 0.55,
                size: 1.2 + Math.random() * 1.7,
                hot: Math.random() > 0.38,
              });
            }
          }
          // Rising subtle argon smoke wisp
          if (smokeRef.current.length < 12 && Math.random() < 0.25) {
            smokeRef.current.push({
              x: arcCenterX + (Math.random() - 0.5) * 18,
              y: arcCenterY - 12,
              vx: (Math.random() - 0.5) * 16,
              vy: -28 - Math.random() * 22,
              r: 14 + Math.random() * 14,
              alpha: 0.14,
            });
          }
        }

        // Render & update smoke wisps
        for (let i = smokeRef.current.length - 1; i >= 0; i--) {
          const s = smokeRef.current[i];
          if (advance && isPlayingRef.current) {
            s.x += s.vx * dt;
            s.y += s.vy * dt;
            s.r += 14 * dt;
            s.alpha -= 0.055 * dt;
          }
          if (s.alpha <= 0.005) {
            smokeRef.current.splice(i, 1);
            continue;
          }
          const grad = ctx.createRadialGradient(s.x, s.y, 1, s.x, s.y, s.r);
          grad.addColorStop(0, `rgba(215, 230, 245, ${s.alpha.toFixed(3)})`);
          grad.addColorStop(1, 'rgba(215, 230, 245, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // Render & update welding sparks with motion streaks
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = sparksRef.current.length - 1; i >= 0; i--) {
          const p = sparksRef.current[i];
          if (advance && isPlayingRef.current) {
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vy += 320 * dt; // gravity
            p.vx *= 0.985;
            p.life += dt;
          }
          if (p.life >= p.maxLife || p.y > H + 10) {
            sparksRef.current.splice(i, 1);
            continue;
          }
          const alpha = Math.max(0, 1 - p.life / p.maxLife);
          ctx.strokeStyle = p.hot
            ? `rgba(255, 244, 214, ${alpha.toFixed(2)})`
            : `rgba(251, 146, 60, ${(alpha * 0.9).toFixed(2)})`;
          ctx.lineWidth = p.size;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * 0.032, p.y - p.vy * 0.032);
          ctx.stroke();
        }
        ctx.restore();
      } else {
        // Subtle workshop ambient light sweep on macro weld bead or CAD sheet
        if (shot === 'bead' && !prefersReduced) {
          const sweepX = ((t * 55) % (W + 180)) - 90;
          const sheen = ctx.createLinearGradient(sweepX - 70, 0, sweepX + 70, H);
          sheen.addColorStop(0, 'rgba(255,255,255,0)');
          sheen.addColorStop(0.5, 'rgba(255,248,232,0.11)');
          sheen.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = sheen;
          ctx.fillRect(0, 0, W, H);
        }
        if (sparksRef.current.length > 0 && advance) {
          sparksRef.current = [];
        }
      }

      // Authentic subtle smartphone optical vignette
      const vig = ctx.createRadialGradient(W / 2, H / 2, W * 0.28, W / 2, H / 2, W * 0.66);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(0,0,0,0.42)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);

      // Subtle documentary smartphone timestamp in top-left (no pulsing red REC clutter)
      ctx.save();
      ctx.font = '500 11px "JetBrains Mono", ui-monospace, monospace';
      const stampPadX = 8;
      const stampTextWidth = ctx.measureText(camStamp).width;
      ctx.fillStyle = 'rgba(8, 12, 18, 0.56)';
      ctx.beginPath();
      ctx.roundRect(12, 12, stampTextWidth + stampPadX * 2, 22, 5);
      ctx.fill();
      ctx.fillStyle = 'rgba(241, 245, 249, 0.88)';
      ctx.fillText(camStamp, 12 + stampPadX, 26.5);
      ctx.restore();

      // Translated bilingual subtitles for Youssef's presentation video
      if (subtitle) {
        ctx.save();
        ctx.fillStyle = 'rgba(8, 12, 18, 0.72)';
        ctx.beginPath();
        ctx.roundRect(24, H - 94, W - 48, 42, 7);
        ctx.fill();
        ctx.font = '500 12px "DM Sans", system-ui, sans-serif';
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(subtitle.it, 36, H - 76);
        ctx.font = '400 10.5px "DM Sans", system-ui, sans-serif';
        ctx.fillStyle = 'rgba(203, 213, 225, 0.82)';
        ctx.fillText(subtitle.fr, 36, H - 60);
        ctx.restore();
      }
    };

    drawOnceRef.current = () => drawFrame(performance.now(), false);

    // Always render the current frame immediately
    drawFrame(performance.now(), false);

    if (!isPlaying) {
      return;
    }

    const loop = (ts: number) => {
      drawFrame(ts, true);
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [file.id, file.visualPreset, file.durationSec, isPlaying, playbackRate, imageTick]);

  return (
    <div
      onClick={onTogglePlay}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          onTogglePlay();
        }
      }}
      aria-label={isPlaying ? `Metti in pausa ${file.title}` : `Riproduci ${file.title}`}
      className="relative w-full h-full cursor-pointer group focus-visible:outline-none"
    >
      <canvas
        ref={canvasRef}
        width={640}
        height={360}
        className="w-full h-full object-cover block"
      />
      {!isPlaying && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/22 transition-colors group-hover:bg-black/30">
          <div className="w-12 h-12 rounded-full bg-white/92 text-[#0E1116] flex items-center justify-center shadow-lg transition-transform group-hover:scale-105">
            <Play className="w-5 h-5 fill-current ml-0.5" />
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Optional synthesized workshop ambience (muted by default).
 * Uses Web Audio API noise + soft hum when the operator clicks Unmute.
 */
function useWorkshopAudio(enabled: boolean, isPlaying: boolean, isWeldingShot: boolean) {
  const ctxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const arcGainRef = useRef<GainNode | null>(null);

  useEffect(() => {
    if (!enabled || !isPlaying) {
      if (gainRef.current && ctxRef.current) {
        gainRef.current.gain.setTargetAtTime(0.0001, ctxRef.current.currentTime, 0.08);
      }
      return;
    }

    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      if (!ctxRef.current) {
        const audioCtx = new AudioCtx();
        const master = audioCtx.createGain();
        master.gain.value = 0.0001;
        master.connect(audioCtx.destination);

        // Soft workshop room ventilation hum (lowpass filtered brown-ish noise)
        const bufferSize = audioCtx.sampleRate * 2;
        const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        let lastOut = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          output[i] = (lastOut + 0.02 * white) / 1.02;
          lastOut = output[i];
        }
        const roomNoise = audioCtx.createBufferSource();
        roomNoise.buffer = noiseBuffer;
        roomNoise.loop = true;
        const lowpass = audioCtx.createBiquadFilter();
        lowpass.type = 'lowpass';
        lowpass.frequency.value = 320;
        const roomGain = audioCtx.createGain();
        roomGain.gain.value = 0.22;
        roomNoise.connect(lowpass).connect(roomGain).connect(master);
        roomNoise.start();

        // Subtle TIG arc high-frequency buzz (100Hz + bandpass hiss)
        const arcOsc = audioCtx.createOscillator();
        arcOsc.type = 'sawtooth';
        arcOsc.frequency.value = 112;
        const arcFilter = audioCtx.createBiquadFilter();
        arcFilter.type = 'bandpass';
        arcFilter.frequency.value = 1150;
        arcFilter.Q.value = 1.8;
        const arcGain = audioCtx.createGain();
        arcGain.gain.value = 0.0001;
        arcOsc.connect(arcFilter).connect(arcGain).connect(master);
        arcOsc.start();

        ctxRef.current = audioCtx;
        gainRef.current = master;
        arcGainRef.current = arcGain;
      }

      if (ctxRef.current.state === 'suspended') {
        ctxRef.current.resume().catch(() => {});
      }
      if (gainRef.current) {
        gainRef.current.gain.setTargetAtTime(0.18, ctxRef.current.currentTime, 0.12);
      }
      if (arcGainRef.current) {
        arcGainRef.current.gain.setTargetAtTime(
          isWeldingShot ? 0.14 : 0.0001,
          ctxRef.current.currentTime,
          0.1
        );
      }
    } catch {
      // Gracefully ignore audio errors in restricted environments
    }
  }, [enabled, isPlaying, isWeldingShot]);

  useEffect(() => {
    return () => {
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {});
        ctxRef.current = null;
      }
    };
  }, []);
}

export function InteractiveVideoPlayer({
  file,
  currentTime,
  isPlaying,
  playbackRate = 1,
  onChangePlaybackRate,
  onTogglePlay,
  onSeek,
}: {
  file: ArchiveFile;
  currentTime: number;
  isPlaying: boolean;
  playbackRate?: number;
  onChangePlaybackRate?: (rate: number) => void;
  onTogglePlay: () => void;
  onSeek: (sec: number) => void;
}) {
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [theaterOpen, setTheaterOpen] = useState(false);
  const [photoFailed, setPhotoFailed] = useState(false);

  const durationSec = file.durationSec ?? 134;
  const pct = Math.min(100, Math.max(0, (currentTime / durationSec) * 100));

  const activeMoment =
    file.moments && file.moments.length > 0
      ? [...file.moments].reverse().find((m) => currentTime >= m.timeSec) ?? file.moments[0]
      : null;

  const currentShot = resolveShot(file.visualPreset, currentTime, durationSec).shot;
  const isWeldingAudio = file.kind === 'VIDEO' && (currentShot === 'welding' || currentShot === 'tack');

  useWorkshopAudio(soundEnabled && file.kind === 'VIDEO', isPlaying, isWeldingAudio);

  useEffect(() => {
    setPhotoFailed(false);
  }, [file.id]);

  // Close theater modal on Escape
  useEffect(() => {
    if (!theaterOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setTheaterOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [theaterOpen]);

  const photo = file.kind === 'FOTO' ? getPhotoForPreset(file.visualPreset) : null;

  const renderPlayerBody = (expanded: boolean) => (
    <div
      className={`rounded-xl overflow-hidden bg-[#0D141D] border border-[#1E293B] text-white ${
        expanded ? 'w-full' : ''
      }`}
    >
      {/* Stage Canvas */}
      <div className="relative aspect-video w-full overflow-hidden">
        {file.kind === 'AUDIO' ? (
          <div
            onClick={onTogglePlay}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                onTogglePlay();
              }
            }}
            className="w-full h-full flex flex-col items-center justify-center gap-3 px-8 bg-gradient-to-b from-[#0E1B1A] to-[#0B1218] cursor-pointer"
          >
            <div className="flex items-center gap-1.5 h-16">
              {[25, 45, 70, 40, 88, 60, 95, 50, 75, 35, 65, 80, 42, 30, 58, 32, 48, 22].map(
                (h, i) => {
                  const barPct = (i / 18) * 100;
                  const played = barPct <= pct;
                  return (
                    <span
                      key={i}
                      style={{ height: `${h}%` }}
                      className={`w-1.5 rounded-full transition-colors ${
                        played ? 'bg-[#14B8A6]' : 'bg-white/20'
                      }`}
                    />
                  );
                }
              )}
            </div>
            <span className="text-xs font-mono text-white/70">
              Nota vocale WhatsApp · FR → traduzione IT pronta
            </span>
          </div>
        ) : file.kind === 'VIDEO' ? (
          <AmateurWorkshopCanvas
            file={file}
            currentTime={currentTime}
            isPlaying={isPlaying}
            playbackRate={playbackRate}
            onTogglePlay={onTogglePlay}
          />
        ) : photo && !photoFailed ? (
          <div className="w-full h-full bg-[#0D141D] relative">
            <img
              src={photo.src}
              alt={photo.alt}
              referrerPolicy="no-referrer"
              onError={() => setPhotoFailed(true)}
              className="w-full h-full object-cover"
            />
          </div>
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-[#131B26] p-6">
            <div className="w-full max-w-[240px]">
              <ArchiveThumbnailVisual preset={file.visualPreset} />
            </div>
          </div>
        )}

        {/* Measured scrim + active stage caption */}
        {activeMoment && (
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-3.5 pt-8 pb-2.5 pointer-events-none">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="font-mono text-[#5EEAD4]">{activeMoment.timecode}</span>
              <span className="font-medium text-white truncate">{activeMoment.label}</span>
            </div>
            <p className="text-[11px] text-white/75 mt-0.5 line-clamp-1">
              {activeMoment.stageDescription}
            </p>
          </div>
        )}
      </div>

      {/* Controls */}
      {(file.kind === 'VIDEO' || file.kind === 'AUDIO') && (
        <div className="px-3.5 py-2.5 bg-[#0F1722] border-t border-white/10 space-y-2">
          <div className="relative h-1.5 bg-white/15 rounded-full cursor-pointer group">
            <div
              className="absolute inset-y-0 left-0 bg-[#14B8A6] rounded-full transition-all duration-100"
              style={{ width: `${pct}%` }}
            />
            {/* Moment markers on timeline */}
            {file.moments?.map((m) => (
              <button
                key={m.timecode}
                type="button"
                onClick={() => onSeek(m.timeSec)}
                title={`${m.timecode} · ${m.label}`}
                aria-label={`Vai a ${m.timecode} ${m.label}`}
                style={{ left: `${(m.timeSec / durationSec) * 100}%` }}
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-white border border-[#0D141D] hover:scale-125 transition-transform z-10"
              />
            ))}
            <input
              type="range"
              min={0}
              max={durationSec}
              value={Math.round(currentTime)}
              onChange={(e) => onSeek(Number(e.target.value))}
              aria-label="Posizione riproduzione"
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          </div>
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onTogglePlay}
                aria-label={isPlaying ? 'Metti in pausa' : 'Riproduci'}
                className="w-7 h-7 rounded-md bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
              </button>
              <button
                type="button"
                onClick={() => onSeek(0)}
                aria-label="Riavvolgi dall'inizio"
                className="p-1 text-white/60 hover:text-white transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono text-[11px] tabular-nums text-white/80">
                {formatTimecode(currentTime)} / {formatTimecode(durationSec)}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {onChangePlaybackRate && file.kind === 'VIDEO' && (
                <button
                  type="button"
                  onClick={() => onChangePlaybackRate(playbackRate === 1 ? 1.5 : 1)}
                  aria-label="Cambia velocità riproduzione"
                  className="px-1.5 h-6 rounded bg-white/8 hover:bg-white/15 font-mono text-[10px] text-white/80 transition-colors"
                >
                  {playbackRate}×
                </button>
              )}
              {file.kind === 'VIDEO' && (
                <button
                  type="button"
                  onClick={() => setSoundEnabled((s) => !s)}
                  aria-label={soundEnabled ? 'Disattiva audio officina' : 'Attiva audio officina'}
                  title={soundEnabled ? 'Audio officina attivo' : 'Audio officina disattivato'}
                  className={`p-1.5 rounded hover:bg-white/12 transition-colors ${
                    soundEnabled ? 'text-[#5EEAD4]' : 'text-white/55 hover:text-white'
                  }`}
                >
                  {soundEnabled ? (
                    <Volume2 className="w-3.5 h-3.5" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5" />
                  )}
                </button>
              )}
              {file.kind === 'VIDEO' && !expanded && (
                <button
                  type="button"
                  onClick={() => setTheaterOpen(true)}
                  aria-label="Apri video a schermo grande"
                  title="Apri a schermo grande"
                  className="p-1.5 rounded text-white/55 hover:text-white hover:bg-white/12 transition-colors"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {renderPlayerBody(false)}

      {/* Expanded Theater Modal for Demo Screen (portaled to body to escape sticky/transform stacking contexts) */}
      {theaterOpen &&
        file.kind === 'VIDEO' &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[90] bg-black/82 backdrop-blur-xs flex items-center justify-center p-4 sm:p-8"
            onClick={() => setTheaterOpen(false)}
          >
            <div
              className="w-full max-w-4xl bg-[#0B1017] border border-white/12 rounded-2xl overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="text-sm font-display font-semibold text-white truncate">
                    Youssef El Amrani · {file.title}
                  </h3>
                  <p className="text-[11px] font-mono text-white/55 mt-0.5">
                    {file.source} · {file.date} · Ripresa amatoriale officina Casablanca
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTheaterOpen(false)}
                  aria-label="Chiudi schermo grande"
                  className="w-8 h-8 rounded-lg bg-white/8 hover:bg-white/15 text-white/80 hover:text-white flex items-center justify-center transition-colors shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 space-y-3">
                {renderPlayerBody(true)}

                {file.moments && file.moments.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                    {file.moments.map((m) => {
                      const isMomentActive =
                        currentTime >= m.timeSec &&
                        (file.moments?.find((next) => next.timeSec > m.timeSec)?.timeSec ?? 9999) >
                          currentTime;
                      return (
                        <button
                          key={m.timecode}
                          type="button"
                          onClick={() => {
                            onSeek(m.timeSec);
                            if (!isPlaying) onTogglePlay();
                          }}
                          className={`px-3 py-2 rounded-lg text-left border transition-colors ${
                            isMomentActive
                              ? 'bg-[#0F2E2B] border-[#14B8A6] text-[#5EEAD4]'
                              : 'bg-white/5 border-white/10 text-white/80 hover:bg-white/10'
                          }`}
                        >
                          <div className="font-mono text-[11px] font-semibold">{m.timecode}</div>
                          <div className="text-xs font-medium truncate mt-0.5">{m.label}</div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
