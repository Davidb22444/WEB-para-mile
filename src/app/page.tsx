'use client';

import { useEffect, useRef, useCallback, useState, useMemo } from 'react';
import { GalleryModal } from '@/components/love/GalleryModal';
import { MessageEditor } from '@/components/love/MessageEditor';
import { PoemGenerator } from '@/components/love/PoemGenerator';
import { SettingsPanel, useSettings } from '@/components/love/SettingsPanel';
import { LoveQuiz } from '@/components/love/LoveQuiz';
import { WishUponStar } from '@/components/love/WishUponStar';
import { LoveTimeline } from '@/components/love/LoveTimeline';
import { ReasonsLove } from '@/components/love/ReasonsLove';
import { DateNightGenerator } from '@/components/love/DateNightGenerator';
import { FortuneCookie } from '@/components/love/FortuneCookie';
import { LoveLock } from '@/components/love/LoveLock';
import { LoveMemory } from '@/components/love/LoveMemory';
import { LoveNotes } from '@/components/love/LoveNotes';
import { LoveThermometer } from '@/components/love/LoveThermometer';
import { LoveSongLyrics } from '@/components/love/LoveSongLyrics';
import { LoveCompatibility } from '@/components/love/LoveCompatibility';

/* ═══════════════════════════════════════════
   Types
   ═══════════════════════════════════════════ */
interface Heart {
  x: number; y: number; size: number; speedX: number; speedY: number;
  opacity: number; rotation: number; rotationSpeed: number; color: string;
  life: number; maxLife: number; type: 'floating' | 'trail' | 'burst' | 'ring';
  ringRadius?: number; ringAngle?: number; ringExpandSpeed?: number;
}

interface Petal {
  x: number; y: number; size: number; speedX: number; speedY: number;
  opacity: number; rotation: number; rotationSpeed: number;
  color: string; life: number; maxLife: number; sway: number; swaySpeed: number;
}

interface Sparkle {
  x: number; y: number; size: number; opacity: number;
  life: number; maxLife: number; speedX: number; speedY: number;
  color?: string;
}

interface Star {
  x: number; y: number; size: number; baseOpacity: number;
  twinkleSpeed: number; twinkleOffset: number;
}

interface ShootingStar {
  x: number; y: number; speedX: number; speedY: number;
  life: number; maxLife: number; length: number; opacity: number;
}

interface Confetti {
  x: number; y: number; size: number; speedX: number; speedY: number;
  rotation: number; rotationSpeed: number; color: string;
  opacity: number; life: number; maxLife: number;
  shape: 'rect' | 'circle' | 'heart';
}

interface BackgroundOrb {
  x: number; y: number; radius: number; color: string;
  vx: number; vy: number; opacity: number; pulse: number;
}

interface RibbonPoint {
  x: number; y: number; age: number;
}

interface Mote {
  x: number; y: number; size: number; opacity: number;
  speedX: number; speedY: number; phase: number; speed: number;
}

/* ═══════════════════════════════════════════
   Constants
   ═══════════════════════════════════════════ */
const HEART_COLORS = [
  '#ff1744', '#ff4081', '#f50057', '#e91e63', '#ff6090',
  '#ff80ab', '#ff3377', '#d50032', '#ff6b81', '#ff4757',
  '#ee5a6f', '#fc5c7d',
];

const PETAL_COLORS = [
  'rgba(255, 105, 135, 0.7)', 'rgba(255, 130, 160, 0.6)',
  'rgba(255, 80, 120, 0.5)', 'rgba(255, 160, 180, 0.6)',
  'rgba(240, 90, 120, 0.5)', 'rgba(255, 200, 210, 0.4)',
];

const SPARKLE_COLORS = ['#fff', '#ffd1dc', '#ffb6c1', '#ffc0cb', '#ffe4e1'];

const CONFETTI_COLORS = [
  '#ff1744', '#ff4081', '#ff80ab', '#ffd1dc', '#fff',
  '#ff6090', '#f50057', '#ffc1cc', '#ffeb3b', '#e040fb',
];

const LOVE_QUOTES = [
  'Eres la raz\u00f3n por la que mi coraz\u00f3n late',
  'Cada momento contigo es un regalo del universo',
  'Tu sonrisa ilumina mis d\u00edas m\u00e1s oscuros',
  'En tus ojos encuentro mi hogar',
  'Eres el sue\u00f1o que no quiero despertar',
  'Mi coraz\u00f3n es tuyo, hoy y siempre',
  'Juntos somos la historia de amor m\u00e1s bonita',
  'Eres mi persona favorita en todo el mundo',
  'Contigo cada segundo vale la pena',
  'Amarte es la mejor decisi\u00f3n que he tomado',
];

// The day love began
const LOVE_START_DATE = new Date('2024-01-01');

/* ═══════════════════════════════════════════
   Time-of-Day Color System
   ═══════════════════════════════════════════ */
interface TimeTheme {
  bgCenter: string; bgEdge: string;
  auroraColors: string[]; glowColor: string; starTint: string;
}

function getTimeTheme(): TimeTheme {
  const h = new Date().getHours();
  if (h >= 5 && h < 8) return { // Dawn
    bgCenter: '#1a0e12', bgEdge: '#0a0306',
    auroraColors: ['rgba(255,140,100,0.06)', 'rgba(255,180,130,0.04)', 'rgba(200,100,150,0.05)'],
    glowColor: 'rgba(255,140,100,0.08)', starTint: '#ffdcc8',
  };
  if (h >= 8 && h < 17) return { // Day
    bgCenter: '#120810', bgEdge: '#08020a',
    auroraColors: ['rgba(255,23,68,0.06)', 'rgba(255,64,129,0.05)', 'rgba(180,80,160,0.04)'],
    glowColor: 'rgba(255,23,68,0.08)', starTint: '#ffd1dc',
  };
  if (h >= 17 && h < 20) return { // Sunset
    bgCenter: '#1a0a08', bgEdge: '#0a0305',
    auroraColors: ['rgba(255,100,50,0.07)', 'rgba(255,150,80,0.05)', 'rgba(200,60,120,0.06)'],
    glowColor: 'rgba(255,120,60,0.1)', starTint: '#ffe0c8',
  };
  return { // Night (20-5)
    bgCenter: '#150810', bgEdge: '#08020a',
    auroraColors: ['rgba(255,23,68,0.08)', 'rgba(255,64,129,0.06)', 'rgba(150,50,200,0.05)'],
    glowColor: 'rgba(255,23,68,0.08)', starTint: '#ffd1dc',
  };
}

/* ═══════════════════════════════════════════
   Canvas Drawing Helpers
   ═══════════════════════════════════════════ */
function drawHeart(ctx: CanvasRenderingContext2D, x: number, y: number,
  size: number, rotation: number, color: string, opacity: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.globalAlpha = opacity;
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = size * 0.6;
  ctx.beginPath();
  const s = size;
  ctx.moveTo(0, s * 0.3);
  ctx.bezierCurveTo(0, -s * 0.25, -s, -s * 0.25, -s, s * 0.3);
  ctx.bezierCurveTo(-s, s * 0.6, -s * 0.15, s * 0.9, 0, s * 1.2);
  ctx.bezierCurveTo(s * 0.15, s * 0.9, s, s * 0.6, s, s * 0.3);
  ctx.bezierCurveTo(s, -s * 0.25, 0, -s * 0.25, 0, s * 0.3);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.globalAlpha = opacity * 0.3;
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  const is = s * 0.3;
  ctx.ellipse(-s * 0.35, -s * 0.1, is * 0.6, is * 0.4, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPetal(ctx: CanvasRenderingContext2D, x: number, y: number,
  size: number, rotation: number, color: string, opacity: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.globalAlpha = opacity;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(size * 0.4, -size * 0.6, size * 1.2, -size * 0.4, size * 1.5, 0);
  ctx.bezierCurveTo(size * 1.2, size * 0.4, size * 0.4, size * 0.6, 0, 0);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.moveTo(size * 0.1, 0);
  ctx.quadraticCurveTo(size * 0.7, -size * 0.05, size * 1.3, 0);
  ctx.stroke();
  ctx.restore();
}

function drawSparkle(ctx: CanvasRenderingContext2D, sp: Sparkle) {
  ctx.save();
  ctx.globalAlpha = sp.opacity;
  ctx.fillStyle = sp.color || SPARKLE_COLORS[Math.floor(sp.life) % SPARKLE_COLORS.length];
  ctx.shadowColor = '#fff';
  ctx.shadowBlur = sp.size * 2;
  const s = sp.size;
  ctx.beginPath();
  ctx.moveTo(sp.x, sp.y - s);
  ctx.lineTo(sp.x + s * 0.3, sp.y - s * 0.3);
  ctx.lineTo(sp.x + s, sp.y);
  ctx.lineTo(sp.x + s * 0.3, sp.y + s * 0.3);
  ctx.lineTo(sp.x, sp.y + s);
  ctx.lineTo(sp.x - s * 0.3, sp.y + s * 0.3);
  ctx.lineTo(sp.x - s, sp.y);
  ctx.lineTo(sp.x - s * 0.3, sp.y - s * 0.3);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawMiniHeart(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string, opacity: number) {
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.fillStyle = color;
  ctx.beginPath();
  const s = size;
  ctx.moveTo(0, s * 0.3);
  ctx.bezierCurveTo(0, -s * 0.2, -s, -s * 0.2, -s, s * 0.3);
  ctx.bezierCurveTo(-s, s * 0.6, -s * 0.15, s * 0.85, 0, s * 1.1);
  ctx.bezierCurveTo(s * 0.15, s * 0.85, s, s * 0.6, s, s * 0.3);
  ctx.bezierCurveTo(s, -s * 0.2, 0, -s * 0.2, 0, s * 0.3);
  ctx.fill();
  ctx.restore();
}

/* ═══════════════════════════════════════════
   Love Letter Modal (Enhanced)
   ═══════════════════════════════════════════ */
function LoveLetterModal({ open, onClose, onOpen }: {
  open: boolean; onClose: () => void; onOpen: () => void;
}) {
  const enteredRef = useRef(false);
  const prevOpen = useRef(false);

  // Trigger confetti on open
  useEffect(() => {
    if (open && !prevOpen.current) {
      onOpen();
      enteredRef.current = false;
      const t = setTimeout(() => { enteredRef.current = true; }, 100);
      prevOpen.current = true;
      return () => clearTimeout(t);
    }
    if (!open) {
      enteredRef.current = false;
      prevOpen.current = false;
    }
  }, [open, onOpen]);

  // Escape key to close
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      onClick={onClose} style={{ animation: 'fadeIn 0.4s ease' }}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div className="relative max-w-lg w-full rounded-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'linear-gradient(160deg, #1e0c14, #2c1222, #1e0c14)',
          border: '1px solid rgba(255,23,68,0.15)',
          boxShadow: '0 0 80px rgba(255,23,68,0.12), 0 0 160px rgba(255,64,129,0.06), inset 0 0 80px rgba(0,0,0,0.3)',
          animation: 'letterSlideIn 0.7s cubic-bezier(0.16, 1, 0.3, 1)',
        }}>
        {/* Paper texture overlay */}
        <div className="absolute inset-0 opacity-[0.04] pointer-events-none" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ff80ab' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }} />

        {/* Decorative border inset */}
        <div className="absolute inset-3 rounded-xl pointer-events-none"
          style={{ border: '1px solid rgba(255,23,68,0.08)' }} />

        {/* Corner ornaments */}
        <div className="absolute top-5 left-5 text-rose-500/15 text-xs tracking-widest">&#10047;</div>
        <div className="absolute top-5 right-5 text-rose-500/15 text-xs tracking-widest">&#10047;</div>
        <div className="absolute bottom-5 left-5 text-rose-500/15 text-xs tracking-widest">&#10047;</div>
        <div className="absolute bottom-5 right-5 text-rose-500/15 text-xs tracking-widest">&#10047;</div>

        <div className="relative p-8 md:p-10">
          {/* Wax seal */}
          <div className="absolute -top-5 left-1/2 -translate-x-1/2 z-10" style={{
            animation: 'sealBounce 0.6s ease 0.5s both',
          }}>
            <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{
              background: 'radial-gradient(circle at 35% 35%, #ff4466, #cc0033, #8b0020)',
              boxShadow: '0 2px 10px rgba(200,0,50,0.5), inset 0 1px 2px rgba(255,150,150,0.3)',
              border: '2px solid rgba(255,100,120,0.3)',
            }}>
              <span className="text-lg">&#9829;</span>
            </div>
          </div>

          {/* Header */}
          <div className="text-center mb-6 mt-4">
            <span className="text-3xl block mb-2">&#128140;</span>
            <h2 className="text-2xl md:text-3xl font-bold love-font" style={{
              background: 'linear-gradient(135deg, #ff80ab, #ffd1dc, #ff4081, #ffd1dc, #ff80ab)',
              backgroundSize: '200% 200%',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
              animation: 'gradientShift 4s ease infinite',
            }}>Carta de Amor</h2>
            <div className="mt-2 flex items-center justify-center gap-2">
              <div className="h-px w-16 bg-gradient-to-r from-transparent to-rose-400/30" />
              <span className="text-rose-400/30 text-xs">&#10045;&#10045;&#10045;</span>
              <div className="h-px w-16 bg-gradient-to-l from-transparent to-rose-400/30" />
            </div>
          </div>

          {/* Letter body */}
          <div className="space-y-4 text-rose-100/75 leading-relaxed text-sm md:text-base love-font" style={{ fontStyle: 'italic' }}>
            <p className="text-rose-200/90">Mi preciosa Milena,</p>
            <p>Cada d\u00eda que pasa, me doy cuenta de lo afortunado que soy de tenerte en mi vida. Eres la luz que gu\u00eda mi camino, la sonrisa que alegra mis d\u00edas y el amor que llena mi coraz\u00f3n.</p>
            <p>No hay un solo momento en el que no piense en ti. Tu voz es mi melod\u00eda favorita, tu abrazo es mi refugio seguro, y tu amor es el mayor regalo que la vida me ha dado.</p>
            <p>Prometo amarte hoy, ma\u00f1ana y todos los d\u00edas de nuestra vida. Eres y siempre ser\u00e1s mi persona favorita en este mundo y en cualquier otro.</p>
            <p className="text-right text-rose-300/90 mt-6">
              Con todo mi amor,<br />
              <span className="text-lg font-bold not-italic" style={{
                background: 'linear-gradient(135deg, #ff1744, #ff4081)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
              }}>Para Siempre Tuyo &#9829;</span>
            </p>
          </div>

          {/* Close button */}
          <div className="mt-8 text-center">
            <button onClick={onClose}
              className="px-6 py-2.5 rounded-full text-sm tracking-wider uppercase transition-all duration-300 hover:scale-105 active:scale-95 love-font"
              style={{
                background: 'linear-gradient(135deg, rgba(255,23,68,0.2), rgba(255,64,129,0.15))',
                border: '1px solid rgba(255,23,68,0.3)',
                color: '#ff80ab',
                boxShadow: '0 0 20px rgba(255,23,68,0.1)',
              }}>
              Cerrar &#9829;
            </button>
          </div>
        </div>
        <style>{`
          @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
          @keyframes letterSlideIn {
            from { opacity: 0; transform: translateY(50px) scale(0.85) rotateX(5deg); }
            to { opacity: 1; transform: translateY(0) scale(1) rotateX(0deg); }
          }
          @keyframes sealBounce {
            0% { opacity: 0; transform: translateX(-50%) translateY(-20px) scale(0.5); }
            60% { transform: translateX(-50%) translateY(3px) scale(1.1); }
            100% { opacity: 1; transform: translateX(-50%) translateY(0) scale(1); }
          }
        `}</style>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   Heartbeat Visualizer
   ═══════════════════════════════════════════ */
function HeartbeatLine() {
  return (
    <div className="w-full max-w-xs md:max-w-md mx-auto relative">
      <svg viewBox="0 0 200 40" className="w-full h-5 md:h-7" preserveAspectRatio="none">
        {/* Outer glow layer */}
        <path d="M0,20 L40,20 L50,20 L55,5 L60,35 L65,10 L70,30 L75,20 L85,20 L90,20 L95,8 L100,32 L105,12 L110,28 L115,20 L125,20 L140,20 L145,20 L150,5 L155,35 L160,10 L165,30 L170,20 L200,20"
          fill="none" stroke="url(#hbGlow)" strokeWidth="6"
          strokeLinecap="round" strokeLinejoin="round" opacity="0.3"
          strokeDasharray="300" strokeDashoffset="300"
          style={{ animation: 'drawHB 2.5s ease-in-out infinite', filter: 'blur(3px)' }} />
        {/* Main line */}
        <path d="M0,20 L40,20 L50,20 L55,5 L60,35 L65,10 L70,30 L75,20 L85,20 L90,20 L95,8 L100,32 L105,12 L110,28 L115,20 L125,20 L140,20 L145,20 L150,5 L155,35 L160,10 L165,30 L170,20 L200,20"
          fill="none" stroke="url(#hbGrad)" strokeWidth="2.5"
          strokeLinecap="round" strokeLinejoin="round"
          strokeDasharray="300" strokeDashoffset="300"
          style={{ animation: 'drawHB 2.5s ease-in-out infinite' }} />
        {/* Inner glow line */}
        <path d="M0,20 L40,20 L50,20 L55,5 L60,35 L65,10 L70,30 L75,20 L85,20 L90,20 L95,8 L100,32 L105,12 L110,28 L115,20 L125,20 L140,20 L145,20 L150,5 L155,35 L160,10 L165,30 L170,20 L200,20"
          fill="none" stroke="url(#hbGrad)" strokeWidth="4"
          strokeLinecap="round" strokeLinejoin="round" opacity="0.15"
          strokeDasharray="300" strokeDashoffset="300"
          style={{ animation: 'drawHB 2.5s ease-in-out infinite', filter: 'blur(2px)' }} />
        <defs>
          <linearGradient id="hbGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ff1744" stopOpacity="0" />
            <stop offset="30%" stopColor="#ff4081" stopOpacity="0.8" />
            <stop offset="50%" stopColor="#ff80ab" stopOpacity="1" />
            <stop offset="70%" stopColor="#ff4081" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#ff1744" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="hbGlow" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ff1744" stopOpacity="0" />
            <stop offset="50%" stopColor="#ff4081" stopOpacity="1" />
            <stop offset="100%" stopColor="#ff1744" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
      <style>{`@keyframes drawHB { 0%{stroke-dashoffset:300}50%{stroke-dashoffset:0}100%{stroke-dashoffset:-300} }`}</style>
    </div>
  );
}

/* ═══════════════════════════════════════════
   Animated Days Counter + Anniversary Countdown
   ═══════════════════════════════════════════ */
function DaysCounter() {
  const [days, setDays] = useState(0);
  const [timeStr, setTimeStr] = useState('');
  const [visible, setVisible] = useState(false);
  const [nextAnniversary, setNextAnniversary] = useState('');
  const [countDone, setCountDone] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 3000);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!visible) return;
    const diff = Math.floor((Date.now() - LOVE_START_DATE.getTime()) / 86400000);
    let current = 0;
    const step = Math.max(1, Math.floor(diff / 60));
    const interval = setInterval(() => {
      current = Math.min(current + step, diff);
      setDays(current);
      if (current >= diff) { clearInterval(interval); setCountDone(true); }
    }, 30);
    return () => clearInterval(interval);
  }, [visible]);

  // Live time ticker + anniversary countdown
  useEffect(() => {
    if (!visible) return;
    const tick = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      // Calculate next anniversary
      const startYear = LOVE_START_DATE.getFullYear();
      const yearsTogether = now.getFullYear() - startYear;
      const nextAnnivDate = new Date(startYear + yearsTogether + 1, LOVE_START_DATE.getMonth(), LOVE_START_DATE.getDate());
      const diffMs = nextAnnivDate.getTime() - now.getTime();
      const diffDays = Math.ceil(diffMs / 86400000);
      setNextAnniversary(`${diffDays} d\u00edas para nuestro aniversario #${yearsTogether + 1}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [visible]);

  if (!visible) return null;

  return (
    <div className="mt-3 md:mt-4 text-center pointer-events-none" style={{ animation: 'fadeInUp 1s ease both' }}>
      <p className="text-rose-200/60 text-[10px] md:text-xs tracking-[0.25em] uppercase mb-1 love-font" style={{ textShadow: '0 0 12px rgba(255,64,129,0.3)' }}>
        te amo desde hace
      </p>
      <div className="flex items-baseline justify-center gap-1.5 relative">
        {countDone && (
          <span className="absolute inset-0 rounded-full" style={{
            background: 'radial-gradient(circle, rgba(255,64,129,0.3) 0%, transparent 70%)',
            animation: 'daysGlowPulse 2s ease-in-out infinite',
          }} />
        )}
        <span className="text-2xl md:text-3xl font-bold tabular-nums love-font relative" style={{
          background: 'linear-gradient(135deg, #ff4081, #ff80ab, #ffd1dc)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
          filter: 'drop-shadow(0 0 15px rgba(255,64,129,0.5))',
        }}>{days.toLocaleString()}</span>
        <span className="text-rose-200/70 text-xs md:text-sm love-font" style={{ textShadow: '0 0 8px rgba(255,64,129,0.2)' }}>d\u00edas</span>
      </div>
      {timeStr && (
        <p className="text-rose-500/20 text-[10px] tracking-[0.15em] tabular-nums mt-0.5 love-font">{timeStr}</p>
      )}
      {nextAnniversary && (
        <p className="text-rose-400/15 text-[8px] md:text-[9px] tracking-[0.15em] mt-1 love-font">
          {nextAnniversary}
        </p>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════
   Sound Toggle (Heartbeat + Ambient Music)
   ═══════════════════════════════════════════ */
function SoundToggle() {
  const [mode, setMode] = useState<'off' | 'heartbeat' | 'music'>('off');
  const audioCtxRef = useRef<AudioContext | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const ambientNodesRef = useRef<OscillatorNode[]>([]);
  const ambientGainsRef = useRef<GainNode[]>([]);

  const stopAll = useCallback(() => {
    if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null; }
    ambientNodesRef.current.forEach(n => { try { n.stop(); } catch {} });
    ambientNodesRef.current = [];
    ambientGainsRef.current = [];
    if (audioCtxRef.current) { audioCtxRef.current.close(); audioCtxRef.current = null; }
  }, []);

  const playHeartbeat = useCallback(() => {
    stopAll();
    const ctx = new AudioContext();
    audioCtxRef.current = ctx;

    const beat = () => {
      if (ctx.state === 'closed') return;
      const now = ctx.currentTime;
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(60, now);
      osc1.frequency.exponentialRampToValueAtTime(40, now + 0.15);
      gain1.gain.setValueAtTime(0.25, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc1.connect(gain1).connect(ctx.destination);
      osc1.start(now); osc1.stop(now + 0.25);
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(80, now + 0.2);
      osc2.frequency.exponentialRampToValueAtTime(50, now + 0.35);
      gain2.gain.setValueAtTime(0.12, now + 0.2);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      osc2.connect(gain2).connect(ctx.destination);
      osc2.start(now + 0.2); osc2.stop(now + 0.4);
    };

    beat();
    intervalRef.current = setInterval(beat, 1200);
    setMode('heartbeat');
  }, [stopAll]);

  const playAmbient = useCallback(() => {
    stopAll();
    const ctx = new AudioContext();
    audioCtxRef.current = ctx;

    // Create a lush ambient pad: C major 7th chord with slow LFO modulation
    const freqs = [130.81, 164.81, 196.00, 246.94]; // C3, E3, G3, B3
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0, ctx.currentTime);
    masterGain.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 2);
    masterGain.connect(ctx.destination);

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.15, ctx.currentTime);
    lfoGain.gain.setValueAtTime(3, ctx.currentTime);
    lfo.connect(lfoGain);
    lfo.start(ctx.currentTime);

    const oscs: OscillatorNode[] = [];
    const gains: GainNode[] = [];
    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      lfoGain.connect(osc.frequency);
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 2 + i * 0.5);
      // Slow volume breathing
      const breathLfo = ctx.createOscillator();
      const breathGain = ctx.createGain();
      breathLfo.type = 'sine';
      breathLfo.frequency.setValueAtTime(0.05 + i * 0.02, ctx.currentTime);
      breathGain.gain.setValueAtTime(0.04, ctx.currentTime);
      breathLfo.connect(breathGain);
      breathGain.connect(gain.gain);
      breathLfo.start(ctx.currentTime);
      osc.connect(gain).connect(masterGain);
      osc.start(ctx.currentTime);
      oscs.push(osc);
      gains.push(gain);
    });

    ambientNodesRef.current = [lfo, ...oscs];
    ambientGainsRef.current = gains;
    setMode('music');
  }, [stopAll]);

  const cycleMode = () => {
    if (mode === 'off') playHeartbeat();
    else if (mode === 'heartbeat') playAmbient();
    else { stopAll(); setMode('off'); }
  };

  const labels = { off: 'Sin sonido', heartbeat: 'Latido', music: 'M\u00fasica ambiental' };
  const icons = { off: '\ud83d\udd07', heartbeat: '\ud83d\udc93', music: '\ud83c\udfb5' };

  return (
    <button onClick={cycleMode} aria-label={labels[mode]}
      className="absolute top-4 right-16 z-20 w-11 h-11 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110 group"
      style={{
        background: mode !== 'off' ? 'rgba(255,23,68,0.12)' : 'rgba(255,23,68,0.06)',
        border: `1px solid ${mode !== 'off' ? 'rgba(255,23,68,0.25)' : 'rgba(255,23,68,0.12)'}`,
        backdropFilter: 'blur(8px)',
        boxShadow: mode !== 'off' ? '0 0 15px rgba(255,23,68,0.15)' : 'none',
      }}>
      <span className="text-base transition-transform duration-300" style={{
        animation: mode === 'heartbeat' ? 'heartBeat 1.2s ease-in-out infinite' : mode === 'music' ? 'musicPulse 2s ease-in-out infinite' : 'none',
      }}>{icons[mode]}</span>
      <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-rose-400/0 group-hover:text-rose-400/50 text-[8px] tracking-wider uppercase whitespace-nowrap transition-all duration-300 love-font pointer-events-none">
        {labels[mode]}
      </span>
    </button>
  );
}

/* ═══════════════════════════════════════════
   Main Page
   ═══════════════════════════════════════════ */
export default function LovePage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef({ x: -100, y: -100, prevX: 0, prevY: 0, speed: 0 });
  const heartsRef = useRef<Heart[]>([]);
  const petalsRef = useRef<Petal[]>([]);
  const sparklesRef = useRef<Sparkle[]>([]);
  const confettiRef = useRef<Confetti[]>([]);
  const orbsRef = useRef<BackgroundOrb[]>([]);
  const starsRef = useRef<Star[]>([]);
  const shootingStarsRef = useRef<ShootingStar[]>([]);
  const animFrameRef = useRef<number>(0);
  const glowRef = useRef(0);
  const auroraPhaseRef = useRef(Math.random() * Math.PI * 2);
  const ribbonRef = useRef<RibbonPoint[]>([]);
  const [mounted, setMounted] = useState(false);
  const [letterOpen, setLetterOpen] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [timelineOpen, setTimelineOpen] = useState(false);
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [showContent, setShowContent] = useState(false);
  const [showQuote, setShowQuote] = useState(false);
  const [showMilena, setShowMilena] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [timeLabel, setTimeLabel] = useState('');
  const { settings, setSettings } = useSettings();
  const settingsRef = useRef(settings);
  useEffect(() => { settingsRef.current = settings; }, [settings]);
  const parallaxRef = useRef({ x: 0, y: 0 });
  const contentRef = useRef<HTMLDivElement>(null);
  const motesRef = useRef<Mote[]>([]);

  // Time-of-day label updater
  useEffect(() => {
    const update = () => {
      const h = new Date().getHours();
      if (h >= 5 && h < 8) setTimeLabel('Amanecer');
      else if (h >= 8 && h < 12) setTimeLabel('Buenos d\u00edas');
      else if (h >= 12 && h < 18) setTimeLabel('Buenas tardes');
      else if (h >= 18 && h < 21) setTimeLabel('Atardecer');
      else setTimeLabel('Buena noche');
    };
    update();
    const id = setInterval(update, 60000);
    return () => clearInterval(id);
  }, []);

  // Confetti burst callback
  const triggerConfetti = useCallback((cx: number, cy: number) => {
    for (let i = 0; i < 80; i++) {
      const angle = (Math.PI * 2 * i) / 80 + (Math.random() - 0.5) * 0.5;
      const speed = 3 + Math.random() * 8;
      const shapes: Confetti['shape'][] = ['rect', 'circle', 'heart'];
      confettiRef.current.push({
        x: cx, y: cy,
        size: 3 + Math.random() * 5,
        speedX: Math.cos(angle) * speed,
        speedY: Math.sin(angle) * speed - 3,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.3,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        opacity: 1,
        life: 0,
        maxLife: 80 + Math.random() * 60,
        shape: shapes[Math.floor(Math.random() * shapes.length)],
      });
    }
  }, []);

  const createHeart = useCallback((type: Heart['type'], x?: number, y?: number, count?: number, angle?: number): Heart | Heart[] => {
    const canvas = canvasRef.current;
    if (!canvas) return {} as Heart;
    const w = canvas.width;
    const h = canvas.height;

    // Ring burst returns multiple hearts in a circle
    if (type === 'ring' && count && angle !== undefined) {
      const results: Heart[] = [];
      for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 * i) / count;
        const speed = 3 + Math.random() * 2;
        results.push({
          x: x ?? 0, y: y ?? 0, size: 6 + Math.random() * 8,
          speedX: Math.cos(a) * speed, speedY: Math.sin(a) * speed,
          opacity: 0.8 + Math.random() * 0.2, rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.06,
          color: HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)],
          life: 0, maxLife: 50 + Math.random() * 30, type: 'ring',
        });
      }
      return results;
    }

    const baseSize = type === 'burst' ? 8 + Math.random() * 14 : type === 'trail' ? 4 + Math.random() * 14 : 8 + Math.random() * 20;
    return {
      x: x ?? Math.random() * w, y: type === 'floating' ? h + 20 : y ?? Math.random() * h,
      size: baseSize,
      speedX: type === 'burst' ? (Math.random() - 0.5) * 5 : (Math.random() - 0.5) * 0.4,
      speedY: type === 'floating' ? -(0.4 + Math.random() * 1.2) : type === 'burst' ? (Math.random() - 0.5) * 5 : (Math.random() - 0.5) * 0.3,
      opacity: 0.3 + Math.random() * 0.7, rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.04,
      color: HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)],
      life: 0,
      maxLife: type === 'trail' ? 50 + Math.random() * 40 : type === 'burst' ? 35 + Math.random() * 30 : 250 + Math.random() * 300,
      type,
    };
  }, []);

  const createPetal = useCallback((x?: number, y?: number): Petal => {
    const canvas = canvasRef.current;
    if (!canvas) return {} as Petal;
    return {
      x: x ?? Math.random() * canvas.width, y: y ?? -20,
      size: 8 + Math.random() * 12, speedX: (Math.random() - 0.5) * 0.6,
      speedY: 0.3 + Math.random() * 0.8, opacity: 0.3 + Math.random() * 0.5,
      rotation: Math.random() * Math.PI * 2, rotationSpeed: (Math.random() - 0.5) * 0.02,
      color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)],
      life: 0, maxLife: 400 + Math.random() * 400,
      sway: Math.random() * Math.PI * 2, swaySpeed: 0.01 + Math.random() * 0.02,
    };
  }, []);

  const createSparkle = useCallback((x: number, y: number, color?: string): Sparkle => ({
    x, y, size: 1 + Math.random() * 3, opacity: 1, life: 0,
    maxLife: 15 + Math.random() * 25,
    speedX: (Math.random() - 0.5) * 2, speedY: (Math.random() - 0.5) * 2, color,
  }), []);

  useEffect(() => {
    setMounted(true);
    const t1 = setTimeout(() => setShowContent(true), 300);
    const t2 = setTimeout(() => setShowQuote(true), 1500);
    const tMilena = setTimeout(() => setShowMilena(true), 800);

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = window.innerWidth + 'px';
      canvas.style.height = window.innerHeight + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Regenerate stars on resize
      starsRef.current = [];
      const W = window.innerWidth;
      const H = window.innerHeight;
      for (let i = 0; i < 120; i++) {
        starsRef.current.push({
          x: Math.random() * W, y: Math.random() * H,
          size: 0.3 + Math.random() * 1.5,
          baseOpacity: 0.2 + Math.random() * 0.6,
          twinkleSpeed: 0.005 + Math.random() * 0.02,
          twinkleOffset: Math.random() * Math.PI * 2,
        });
      }
    };
    resize();
    window.addEventListener('resize', resize);

    const W = () => window.innerWidth;
    const H = () => window.innerHeight;

    // Initialize orbs
    const orbColors = [
      'rgba(255,23,68,0.06)', 'rgba(255,64,129,0.05)', 'rgba(245,0,87,0.06)',
      'rgba(233,30,99,0.04)', 'rgba(252,92,125,0.05)', 'rgba(255,128,171,0.04)',
    ];
    for (let i = 0; i < 8; i++) {
      orbsRef.current.push({
        x: Math.random() * W(), y: Math.random() * H(),
        radius: 120 + Math.random() * 280, color: orbColors[i % orbColors.length],
        vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25,
        opacity: 0.4 + Math.random() * 0.6, pulse: Math.random() * Math.PI * 2,
      });
    }
    for (let i = 0; i < 12; i++) {
      const h = createHeart('floating');
      if ('x' in h) { h.y = Math.random() * H(); h.life = Math.random() * h.maxLife; heartsRef.current.push(h); }
    }
    for (let i = 0; i < 6; i++) {
      const p = createPetal();
      if ('x' in p) { p.y = Math.random() * H(); p.life = Math.random() * p.maxLife; petalsRef.current.push(p); }
    }

    // Initialize motes (floating dust near center)
    for (let i = 0; i < 30; i++) {
      motesRef.current.push({
        x: W() * 0.2 + Math.random() * W() * 0.6,
        y: H() * 0.15 + Math.random() * H() * 0.5,
        size: 0.5 + Math.random() * 1.2,
        opacity: 0.1 + Math.random() * 0.2,
        speedX: (Math.random() - 0.5) * 0.15,
        speedY: -0.1 - Math.random() * 0.2,
        phase: Math.random() * Math.PI * 2,
        speed: 0.005 + Math.random() * 0.01,
      });
    }

    // ── Event Handlers ──
    const handleMouseMove = (e: MouseEvent) => {
      const m = mouseRef.current;
      m.prevX = m.x; m.prevY = m.y;
      m.x = e.clientX; m.y = e.clientY;
      m.speed = Math.sqrt((m.x - m.prevX) ** 2 + (m.y - m.prevY) ** 2);
      if (cursorRef.current) cursorRef.current.style.transform = `translate(${m.x - 12}px, ${m.y - 12}px)`;
      // Parallax
      const px = (m.x / W() - 0.5) * 12;
      const py = (m.y / H() - 0.5) * 8;
      parallaxRef.current = { x: px, y: py };
      ribbonRef.current.push({ x: m.x, y: m.y, age: 0 });
      if (ribbonRef.current.length > 30) ribbonRef.current.shift();
      const s = settingsRef.current;
      const trailCount = Math.min(Math.floor(m.speed / 10 * (s.trailIntensity / 50)) + 1, 6);
      for (let i = 0; i < trailCount; i++) {
        const h = createHeart('trail', m.x + (Math.random() - 0.5) * 25, m.y + (Math.random() - 0.5) * 25);
        if ('x' in h) heartsRef.current.push(h);
      }
      const sparkleCount = Math.min(Math.floor(m.speed / 6 * (s.trailIntensity / 50)) + 1, 8);
      for (let i = 0; i < sparkleCount; i++) {
        sparklesRef.current.push(createSparkle(m.x + (Math.random() - 0.5) * 35, m.y + (Math.random() - 0.5) * 35));
      }
      glowRef.current = Math.min(m.speed / 25, 1);
    };

    const handleClick = (e: MouseEvent) => {
      for (let i = 0; i < 25; i++) {
        const h = createHeart('burst', e.clientX, e.clientY);
        if ('x' in h) heartsRef.current.push(h);
      }
      for (let i = 0; i < 12; i++) {
        sparklesRef.current.push(createSparkle(e.clientX + (Math.random() - 0.5) * 80, e.clientY + (Math.random() - 0.5) * 80));
      }
      for (let i = 0; i < 5; i++) {
        const p = createPetal(e.clientX, e.clientY);
        if ('x' in p) { p.speedX = (Math.random() - 0.5) * 3; p.speedY = (Math.random() - 0.5) * 3; p.maxLife = 60 + Math.random() * 40; petalsRef.current.push(p); }
      }
    };

    const handleDblClick = (e: MouseEvent) => {
      // Firework ring burst
      const ring = createHeart('ring', e.clientX, e.clientY, 20, 0);
      if (Array.isArray(ring)) heartsRef.current.push(...ring);
      // Sparkle ring
      for (let i = 0; i < 30; i++) {
        const a = (Math.PI * 2 * i) / 30;
        const speed = 2 + Math.random() * 4;
        sparklesRef.current.push({
          x: e.clientX, y: e.clientY, size: 2 + Math.random() * 3,
          opacity: 1, life: 0, maxLife: 25 + Math.random() * 20,
          speedX: Math.cos(a) * speed, speedY: Math.sin(a) * speed,
          color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        });
      }
    };

    const handleMouseLeave = () => { if (cursorRef.current) cursorRef.current.style.opacity = '0'; };
    const handleMouseEnter = () => { if (cursorRef.current) cursorRef.current.style.opacity = '1'; };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('click', handleClick);
    window.addEventListener('dblclick', handleDblClick);
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);

    const handleTouchMove = (e: TouchEvent) => { e.preventDefault(); const t = e.touches[0]; handleMouseMove({ clientX: t.clientX, clientY: t.clientY } as MouseEvent); };
    const handleTouchStart = (e: TouchEvent) => { const t = e.touches[0]; handleClick({ clientX: t.clientX, clientY: t.clientY } as MouseEvent); };
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });

    let frame = 0;

    const animate = () => {
      const w = W();
      const h = H();
      const m = mouseRef.current;
      const s = settingsRef.current;

      ctx.clearRect(0, 0, w, h);

      // Background gradient (time-aware)
      const theme = getTimeTheme();
      const bg = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.7);
      bg.addColorStop(0, theme.bgCenter);
      bg.addColorStop(1, theme.bgEdge);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      frame++;

      // ── Stars ──
      starsRef.current.forEach(star => {
        const twinkle = Math.sin(frame * star.twinkleSpeed + star.twinkleOffset);
        const opacity = star.baseOpacity * (0.5 + twinkle * 0.5);
        ctx.globalAlpha = opacity;
        ctx.fillStyle = theme.starTint;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      // ── Shooting Stars ──
      const ssFreq = Math.max(100, Math.floor(400 - s.shootingStarFreq * 3));
      if (frame % ssFreq === Math.floor(ssFreq / 2) && Math.random() < 0.6) {
        shootingStarsRef.current.push({
          x: Math.random() * w * 0.8, y: Math.random() * h * 0.3,
          speedX: 4 + Math.random() * 4, speedY: 2 + Math.random() * 2,
          life: 0, maxLife: 40 + Math.random() * 30, length: 40 + Math.random() * 60, opacity: 1,
        });
      }
      shootingStarsRef.current = shootingStarsRef.current.filter(ss => {
        ss.life++;
        if (ss.life >= ss.maxLife) return false;
        ss.x += ss.speedX; ss.y += ss.speedY;
        ss.opacity = 1 - ss.life / ss.maxLife;
        const tailX = ss.x - (ss.speedX / Math.sqrt(ss.speedX ** 2 + ss.speedY ** 2)) * ss.length * ss.opacity;
        const tailY = ss.y - (ss.speedY / Math.sqrt(ss.speedX ** 2 + ss.speedY ** 2)) * ss.length * ss.opacity;
        const grad = ctx.createLinearGradient(tailX, tailY, ss.x, ss.y);
        grad.addColorStop(0, 'transparent');
        grad.addColorStop(0.7, `rgba(255,200,220,${ss.opacity * 0.3})`);
        grad.addColorStop(1, `rgba(255,255,255,${ss.opacity * 0.9})`);
        ctx.save();
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(ss.x, ss.y);
        ctx.stroke();
        // Bright head
        ctx.fillStyle = `rgba(255,255,255,${ss.opacity})`;
        ctx.shadowColor = '#ffd1dc';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(ss.x, ss.y, 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        return true;
      });

      // ── Aurora Borealis ──
      const auroraI = s.auroraIntensity / 100;
      if (auroraI > 0.05) {
        auroraPhaseRef.current += 0.003;
        const phase = auroraPhaseRef.current;
        ctx.save();
        ctx.globalAlpha = auroraI * 0.12;
        ctx.globalCompositeOperation = 'screen';
        // Multiple aurora waves
        for (let wave = 0; wave < 3; wave++) {
          const yBase = h * (0.15 + wave * 0.12);
          const amplitude = 30 + wave * 15;
          const freq = 0.003 + wave * 0.001;
          const speed = phase + wave * 0.7;
          ctx.beginPath();
          ctx.moveTo(0, yBase);
          for (let x = 0; x <= w; x += 4) {
            const y = yBase + Math.sin(x * freq + speed) * amplitude
              + Math.sin(x * freq * 2.3 + speed * 1.5) * amplitude * 0.3;
            ctx.lineTo(x, y);
          }
          ctx.lineTo(w, yBase + 80);
          ctx.lineTo(0, yBase + 80);
          ctx.closePath();
          const aGrad = ctx.createLinearGradient(0, yBase - amplitude, 0, yBase + 80);
          const colors = theme.auroraColors.map((c, ci) => {
            const a = parseFloat(c.match(/[\d.]+(?=\))/)?.[0] || '0.1');
            return [c, c.replace(/[\d.]+\)$/, String(a * 0.3)), 'transparent'];
          });
          const c = colors[wave];
          aGrad.addColorStop(0, c[0]);
          aGrad.addColorStop(0.5, c[1]);
          aGrad.addColorStop(1, c[2]);
          ctx.fillStyle = aGrad;
          ctx.fill();
        }
        ctx.restore();
      }

      // ── Orbs ──
      orbsRef.current.forEach(orb => {
        orb.pulse += 0.008;
        const pulseScale = 1 + Math.sin(orb.pulse) * 0.15;
        const r = orb.radius * pulseScale;
        const dx = m.x - orb.x; const dy = m.y - orb.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 400 && dist > 0) { const f = (400 - dist) / 400 * 0.003; orb.x += dx * f; orb.y += dy * f; }
        orb.x += orb.vx; orb.y += orb.vy;
        if (orb.x < -r) orb.x = w + r; if (orb.x > w + r) orb.x = -r;
        if (orb.y < -r) orb.y = h + r; if (orb.y > h + r) orb.y = -r;
        const g = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, r);
        g.addColorStop(0, orb.color); g.addColorStop(1, 'transparent');
        ctx.fillStyle = g; ctx.fillRect(orb.x - r, orb.y - r, r * 2, r * 2);
      });

      // ── Ribbon Trail ──
      const ribbon = ribbonRef.current;
      if (ribbon.length > 2) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (let i = 1; i < ribbon.length; i++) {
          ribbon[i].age++;
          const t = i / ribbon.length;
          const alpha = t * 0.35 * (s.trailIntensity / 50);
          const width = t * 3 + 0.5;
          ctx.beginPath();
          ctx.moveTo(ribbon[i - 1].x, ribbon[i - 1].y);
          ctx.lineTo(ribbon[i].x, ribbon[i].y);
          ctx.strokeStyle = `rgba(255,64,129,${alpha})`;
          ctx.lineWidth = width;
          ctx.stroke();
        }
        // Glow on ribbon
        if (ribbon.length > 4) {
          ctx.beginPath();
          ctx.moveTo(ribbon[0].x, ribbon[0].y);
          for (let i = 1; i < ribbon.length; i++) {
            ctx.lineTo(ribbon[i].x, ribbon[i].y);
          }
          ctx.strokeStyle = `rgba(255,23,68,${0.08 * (s.trailIntensity / 50)})`;
          ctx.lineWidth = 8;
          ctx.filter = 'blur(4px)';
          ctx.stroke();
          ctx.filter = 'none';
        }
        ctx.restore();
      }

      // ── Mouse Glow ──
      const gi = glowRef.current;
      if (s.cursorGlow) {
        const mg = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, 250);
        mg.addColorStop(0, `rgba(255,23,68,${0.1 + gi * 0.12})`);
        mg.addColorStop(0.4, `rgba(255,64,129,${0.05 + gi * 0.06})`);
        mg.addColorStop(1, 'transparent');
        ctx.fillStyle = mg; ctx.fillRect(m.x - 250, m.y - 250, 500, 500);
      }

      // ── Spawn ──
      const densityMult = s.particleDensity / 50;
      const maxFloating = Math.floor(10 + densityMult * 10);
      const maxPetals = Math.floor(6 + densityMult * 8);
      const spawnRate = Math.max(15, Math.floor(50 / densityMult));
      const petalRate = Math.max(20, Math.floor(60 / densityMult));

      if (frame % spawnRate === 0 && heartsRef.current.filter(x => x.type === 'floating').length < maxFloating) {
        const h = createHeart('floating');
        if ('x' in h) heartsRef.current.push(h);
      }
      if (frame % petalRate === 0 && petalsRef.current.length < maxPetals) {
        const p = createPetal();
        if ('x' in p) petalsRef.current.push(p);
      }

      // ── Petals ──
      petalsRef.current = petalsRef.current.filter(p => {
        if (!('x' in p)) return false;
        p.life++;
        if (p.life >= p.maxLife) return false;
        const lr = p.life / p.maxLife;
        p.sway += p.swaySpeed;
        p.x += p.speedX + Math.sin(p.sway) * 0.8;
        p.y += p.speedY;
        p.rotation += p.rotationSpeed + Math.sin(p.sway) * 0.01;
        if (lr < 0.1) p.opacity = lr / 0.1 * 0.4;
        else if (lr > 0.8) p.opacity *= 0.97;
        drawPetal(ctx, p.x, p.y, p.size, p.rotation, p.color, p.opacity);
        return true;
      });

      // ── Hearts ──
      heartsRef.current = heartsRef.current.filter(heart => {
        if (!('x' in heart)) return false;
        heart.life++;
        if (heart.life >= heart.maxLife) return false;
        const lr = heart.life / heart.maxLife;
        if (heart.type === 'floating') {
          heart.y += heart.speedY;
          heart.x += heart.speedX + Math.sin(heart.life * 0.015) * 0.4;
          const dx = heart.x - m.x; const dy = heart.y - m.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120 && dist > 0) { heart.x += (dx / dist) * 2; heart.y += (dy / dist) * 2; }
          if (lr < 0.08) heart.opacity = lr / 0.08 * (0.25 + Math.random() * 0.35);
          else if (lr > 0.75) heart.opacity *= 0.98;
        } else if (heart.type === 'trail') {
          heart.y += heart.speedY - 0.6; heart.x += heart.speedX;
          heart.opacity = (1 - lr) * 0.7; heart.size *= 1.004;
        } else if (heart.type === 'burst') {
          heart.speedX *= 0.95; heart.speedY *= 0.95;
          heart.x += heart.speedX; heart.y += heart.speedY;
          heart.opacity = (1 - lr) * 0.85; heart.size *= 0.995;
        } else if (heart.type === 'ring') {
          heart.speedX *= 0.94; heart.speedY *= 0.94;
          heart.x += heart.speedX; heart.y += heart.speedY;
          heart.speedY += 0.05; // gravity
          heart.opacity = (1 - lr) * 0.9; heart.size *= 0.998;
        }
        heart.rotation += heart.rotationSpeed;
        drawHeart(ctx, heart.x, heart.y, heart.size, heart.rotation, heart.color, heart.opacity);
        return true;
      });

      // ── Sparkles ──
      sparklesRef.current = sparklesRef.current.filter(sp => {
        sp.life++;
        if (sp.life >= sp.maxLife) return false;
        sp.x += sp.speedX; sp.y += sp.speedY;
        sp.speedX *= 0.95; sp.speedY *= 0.95;
        sp.opacity = 1 - sp.life / sp.maxLife;
        drawSparkle(ctx, sp);
        return true;
      });

      // ── Confetti ──
      confettiRef.current = confettiRef.current.filter(c => {
        c.life++;
        if (c.life >= c.maxLife) return false;
        const lr = c.life / c.maxLife;
        c.speedY += 0.12; // gravity
        c.speedX *= 0.99;
        c.x += c.speedX;
        c.y += c.speedY;
        c.rotation += c.rotationSpeed;
        c.opacity = lr > 0.7 ? (1 - lr) / 0.3 : 1;

        ctx.save();
        ctx.globalAlpha = c.opacity;
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rotation);
        ctx.fillStyle = c.color;

        if (c.shape === 'rect') {
          ctx.fillRect(-c.size / 2, -c.size / 4, c.size, c.size / 2);
        } else if (c.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, c.size / 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          drawMiniHeart(ctx, 0, 0, c.size * 0.5, c.color, c.opacity);
        }
        ctx.restore();
        return true;
      });

      // ── Constellation Lines ──
      const floatingHearts = heartsRef.current.filter(h => h.type === 'floating' && 'x' in h);
      ctx.save();
      for (let i = 0; i < floatingHearts.length; i++) {
        for (let j = i + 1; j < floatingHearts.length; j++) {
          const a = floatingHearts[i]; const b = floatingHearts[j];
          const dx = a.x - b.x; const dy = a.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120 && dist > 0) {
            const alpha = (1 - dist / 120) * 0.08 * Math.min(a.opacity, b.opacity);
            ctx.strokeStyle = `rgba(255,128,171,${alpha})`;
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      ctx.restore();

      // ── Floating Motes (dust particles) ──
      motesRef.current.forEach(mote => {
        mote.phase += mote.speed;
        mote.x += mote.speedX + Math.sin(mote.phase) * 0.2;
        mote.y += mote.speedY;
        mote.opacity = 0.15 + Math.sin(mote.phase * 1.5) * 0.1;
        if (mote.y < -10) { mote.y = h + 10; mote.x = w * 0.2 + Math.random() * w * 0.6; }
        if (mote.x < -10 || mote.x > w + 10) mote.speedX *= -1;
        ctx.globalAlpha = mote.opacity;
        ctx.fillStyle = '#ffd1dc';
        ctx.beginPath();
        ctx.arc(mote.x, mote.y, mote.size, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      // ── Parallax DOM update (throttled) ──
      if (frame % 3 === 0 && contentRef.current) {
        const p = parallaxRef.current;
        contentRef.current.style.transform = `translate3d(${p.x}px, ${p.y}px, 0px)`;
      }

      // ── Limits ──
      if (heartsRef.current.length > 250) heartsRef.current = heartsRef.current.slice(-250);
      if (sparklesRef.current.length > 300) sparklesRef.current = sparklesRef.current.slice(-300);
      if (petalsRef.current.length > 15) petalsRef.current = petalsRef.current.slice(-15);
      if (confettiRef.current.length > 200) confettiRef.current = confettiRef.current.slice(-200);

      glowRef.current *= 0.95;
      animFrameRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      clearTimeout(t1); clearTimeout(t2); clearTimeout(tMilena);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('click', handleClick);
      window.removeEventListener('dblclick', handleDblClick);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchstart', handleTouchStart);
      cancelAnimationFrame(animFrameRef.current);
    };
  }, [createHeart, createPetal, createSparkle, triggerConfetti]);

  useEffect(() => {
    if (!showQuote) return;
    const interval = setInterval(() => setQuoteIdx((prev) => (prev + 1) % LOVE_QUOTES.length), 5000);
    return () => clearInterval(interval);
  }, [showQuote]);

  const isTouchDevice = typeof window !== 'undefined' && 'ontouchstart' in window;

  const handleLetterOpen = useCallback(() => {
    // Burst confetti from center-top of screen
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    triggerConfetti(cx, cy);
  }, [triggerConfetti]);

  // Screenshot download
  const handleDownload = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = 'i-love-milena.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  }, []);

  // Fullscreen toggle
  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLInputElement) return;
      if (e.key === 'l' || e.key === 'L') { setLetterOpen((o) => !o); e.preventDefault(); }
      if (e.key === 'g' || e.key === 'G') { setGalleryOpen((o) => !o); e.preventDefault(); }
      if (e.key === 's' || e.key === 'S') { setSettingsOpen((o) => !o); e.preventDefault(); }
      if (e.key === 't' || e.key === 'T') { setTimelineOpen((o) => !o); e.preventDefault(); }
      if (e.key === 'f' || e.key === 'F') { toggleFullscreen(); e.preventDefault(); }
      if (e.key === 'Escape') { setLetterOpen(false); setGalleryOpen(false); setSettingsOpen(false); setTimelineOpen(false); }
      if (e.key === ' ') {
        e.preventDefault();
        const cx = window.innerWidth / 2;
        const cy = window.innerHeight / 2;
        for (let i = 0; i < 25; i++) {
          const h = createHeart('burst', cx, cy);
          if ('x' in h) heartsRef.current.push(h);
        }
        for (let i = 0; i < 15; i++) {
          sparklesRef.current.push(createSparkle(cx + (Math.random() - 0.5) * 100, cy + (Math.random() - 0.5) * 100));
        }
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [createHeart, createSparkle, toggleFullscreen]);

  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handler);
    return () => document.removeEventListener('fullscreenchange', handler);
  }, []);

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#08020a] select-none">
      <canvas ref={canvasRef} className="absolute inset-0 z-0"
        style={{ cursor: isTouchDevice ? 'default' : 'none' }} />

      {/* Custom Cursor */}
      {!isTouchDevice && (
        <div ref={cursorRef} className="pointer-events-none fixed z-[200] will-change-transform"
          style={{ left: 0, top: 0, width: 24, height: 24, opacity: 0, transition: 'opacity 0.3s ease',
            animation: 'cursorShimmer 3s ease-in-out infinite' }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <defs>
              <linearGradient id="cursorGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ff1744" />
                <stop offset="50%" stopColor="#ff6090" />
                <stop offset="100%" stopColor="#ff1744" />
              </linearGradient>
            </defs>
            <path d="M12 20C12 20 21 12 21 7.5C21 4.18629 18.3137 1.5 15 1.5C13.3431 1.5 11.8746 2.22924 10.8836 3.375C10.8352 3.4302 10.7648 3.4302 10.7164 3.375C9.72536 2.22924 8.25686 1.5 6.5 1.5C3.18629 1.5 0.5 4.18629 0.5 7.5C0.5 12 12 20 12 20Z"
              fill="url(#cursorGrad)" fillOpacity="0.9" stroke="#ffb6c1" strokeWidth="0.5" />
          </svg>
          <div className="absolute inset-0 rounded-full animate-ping" style={{
            background: 'radial-gradient(circle, rgba(255,23,68,0.25) 0%, transparent 70%)',
            animationDuration: '1.5s',
          }} />
        </div>
      )}

      {/* Sound Toggle */}
      <SoundToggle />

      {/* Top-right control cluster */}
      <div className={`absolute top-4 right-4 z-20 flex items-center gap-2 transition-opacity duration-500 ${isFullscreen ? 'opacity-0 pointer-events-none' : ''}`}>
        {/* Settings Button */}
        <button onClick={() => setSettingsOpen(true)} aria-label="Ajustes"
          className="w-11 h-11 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110 group relative"
          style={{
            background: 'rgba(255,23,68,0.08)',
            border: '1px solid rgba(255,23,68,0.15)',
            backdropFilter: 'blur(12px)',
            boxShadow: '0 0 20px rgba(255,23,68,0.05), inset 0 0 10px rgba(255,23,68,0.03)',
          }}>
          <span className="text-sm text-rose-300/50 group-hover:text-rose-200/80 transition-colors duration-300" style={{ transition: 'transform 500ms ease' }}>&#9881;</span>
          <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-rose-400/0 group-hover:text-rose-400/50 text-[8px] tracking-wider uppercase whitespace-nowrap transition-all duration-300 love-font pointer-events-none">
            Ajustes
          </span>
        </button>
      </div>

      {/* Top-left control cluster */}
      <div className={`absolute top-4 left-4 z-20 flex items-center gap-2 transition-opacity duration-500 ${isFullscreen ? 'opacity-0 pointer-events-none' : ''}`}>
        {/* Download Button */}
        <button onClick={handleDownload} aria-label="Descargar captura"
          className="w-11 h-11 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110 group relative"
          style={{
            background: 'rgba(255,23,68,0.08)',
            border: '1px solid rgba(255,23,68,0.15)',
            backdropFilter: 'blur(12px)',
            boxShadow: '0 0 20px rgba(255,23,68,0.05), inset 0 0 10px rgba(255,23,68,0.03)',
          }}>
          <span className="text-sm text-rose-300/50 group-hover:text-rose-200/80 transition-colors duration-300">&#128247;</span>
          <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-rose-400/0 group-hover:text-rose-400/50 text-[8px] tracking-wider uppercase whitespace-nowrap transition-all duration-300 love-font pointer-events-none">
            Captura
          </span>
        </button>
        {/* Fullscreen Button */}
        <button onClick={toggleFullscreen} aria-label={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
          className="w-11 h-11 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110 group relative"
          style={{
            background: 'rgba(255,23,68,0.08)',
            border: '1px solid rgba(255,23,68,0.15)',
            backdropFilter: 'blur(12px)',
            boxShadow: '0 0 20px rgba(255,23,68,0.05), inset 0 0 10px rgba(255,23,68,0.03)',
          }}>
          <span className="text-sm text-rose-300/50 group-hover:text-rose-200/80 transition-colors duration-300">{isFullscreen ? '\u29C9' : '\u26F6'}</span>
          <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-rose-400/0 group-hover:text-rose-400/50 text-[8px] tracking-wider uppercase whitespace-nowrap transition-all duration-300 love-font pointer-events-none">
            {isFullscreen ? 'Salir' : 'Inmersi\u00f3n'}
          </span>
        </button>
      </div>

      {/* Vignette */}
      <div className="pointer-events-none fixed inset-0 z-[2]"
        style={{ background: 'radial-gradient(ellipse at center, transparent 40%, rgba(5,1,3,0.7) 100%)' }} />

      {/* Noise */}
      <div className="pointer-events-none fixed inset-0 z-[3] opacity-[0.03]" style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        backgroundRepeat: 'repeat', backgroundSize: '128px 128px',
      }} />

      {/* ── Main Content ── */}
      <div ref={contentRef} className="relative z-10 flex min-h-screen flex-col items-center justify-center px-4 will-change-transform">
        {mounted && (
          <>
            <FloatingHeart delay={0} left="8%" size="text-2xl md:text-3xl" />
            <FloatingHeart delay={2} left="88%" size="text-xl md:text-2xl" />
            <FloatingHeart delay={3.5} left="18%" size="text-lg md:text-xl" />
            <FloatingHeart delay={5} left="78%" size="text-2xl md:text-3xl" />
            <FloatingHeart delay={1.5} left="4%" size="text-base md:text-lg" />
            <FloatingHeart delay={6} left="92%" size="text-xl md:text-2xl" />
            <FloatingHeart delay={1} left="45%" size="text-lg" />
            <FloatingHeart delay={4} left="65%" size="text-xl" />
            <FloatingHeart delay={2.5} left="30%" size="text-base" />
            <FloatingHeart delay={7} left="55%" size="text-lg" />
            <FloatingHeart delay={8.5} left="72%" size="text-base" />
            <FloatingHeart delay={0.8} left="38%" size="text-sm" />
          </>
        )}

        <div className="text-center transition-all duration-1000 ease-out"
          style={{ opacity: showContent ? 1 : 0, transform: showContent ? 'translateY(0)' : 'translateY(40px)' }}>
          {/* Ambient glow */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none" aria-hidden>
            <div className="w-[450px] h-[280px] md:w-[700px] md:h-[350px] rounded-full" style={{
              background: 'radial-gradient(ellipse, rgba(255,23,68,0.18) 0%, rgba(255,64,129,0.08) 35%, rgba(255,100,150,0.03) 55%, transparent 70%)',
              filter: 'blur(50px)', animation: 'ambientGlow 4s ease-in-out infinite alternate',
            }} />
            <div className="absolute w-[300px] h-[180px] md:w-[500px] md:h-[240px] rounded-full" style={{
              background: 'radial-gradient(ellipse, rgba(255,80,130,0.10) 0%, transparent 60%)',
              filter: 'blur(30px)', animation: 'ambientGlow 5s ease-in-out 1s infinite alternate-reverse',
            }} />
            <div className="absolute w-[200px] h-[120px] md:w-[350px] md:h-[180px] rounded-full" style={{
              background: 'radial-gradient(ellipse, rgba(255,120,160,0.08) 0%, transparent 55%)',
              filter: 'blur(40px)', animation: 'ambientGlow 6s ease-in-out 2s infinite alternate',
            }} />
          </div>

          <div className="relative">
            {/* Top decorative */}
            <div className="flex items-center justify-center gap-3 md:gap-5 mb-5 md:mb-8 pointer-events-none"
              style={{ animation: 'fadeInDown 1s ease 0.5s both' }}>
              <div className="h-px w-8 md:w-14 bg-gradient-to-r from-transparent to-rose-400/25" />
              <span className="text-xl md:text-2xl" style={{ animation: 'heartBeat 1.2s ease-in-out infinite', filter: 'drop-shadow(0 0 8px rgba(255,23,68,0.4))' }}>&#10084;&#65039;</span>
              <p className="text-rose-200/70 text-[10px] md:text-xs tracking-[0.4em] uppercase font-light love-font"
                style={{ textShadow: '0 0 20px rgba(255,64,129,0.2)' }}>
                para ti, siempre
              </p>
              {timeLabel && (
                <span className="text-rose-300/30 text-[8px] md:text-[9px] tracking-[0.25em] uppercase ml-1 px-2 py-0.5 rounded-full"
                  style={{ background: 'rgba(255,23,68,0.06)', border: '1px solid rgba(255,23,68,0.08)' }}>{timeLabel}</span>
              )}
              <span className="text-xl md:text-2xl" style={{ animation: 'heartBeat 1.2s ease-in-out infinite 0.3s', filter: 'drop-shadow(0 0 8px rgba(255,23,68,0.4))' }}>&#10084;&#65039;</span>
              <div className="h-px w-8 md:w-14 bg-gradient-to-l from-transparent to-rose-400/25" />
            </div>

            {/* I Love */}
            <h1 className="text-5xl sm:text-6xl md:text-8xl lg:text-9xl font-bold tracking-tight mb-2 md:mb-3"
              style={{
                fontFamily: "'Playfair Display', Georgia, serif",
                background: 'linear-gradient(135deg, #ff2d55 0%, #ff4081 20%, #ff80ab 40%, #ffd1dc 50%, #ff80ab 60%, #ff4081 80%, #ff2d55 100%)',
                backgroundSize: '400% 400%',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
                animation: 'gradientShift 5s ease infinite, textFloat 3.5s ease-in-out infinite, titlePulse 4s ease-in-out infinite',
                filter: 'drop-shadow(0 0 30px rgba(255,23,68,0.5)) drop-shadow(0 0 60px rgba(255,64,129,0.25)) drop-shadow(0 0 90px rgba(255,100,150,0.1))',
              }}>I Love</h1>

            {/* Decorative divider between I Love and Milena */}
            <div className="flex items-center justify-center gap-1.5 md:gap-2 mb-1 md:mb-2" style={{ animation: 'fadeInUp 0.8s ease 0.6s both' }}>
              <div className="h-px w-5 md:w-10 bg-gradient-to-r from-transparent to-rose-400/30" />
              <span className="text-rose-400/25 text-[7px] md:text-[9px]" style={{ animation: 'heartBeat 1.2s ease-in-out infinite 0.2s' }}>&#9829;</span>
              <span className="text-rose-400/40 text-[10px] md:text-xs" style={{ animation: 'heartBeat 1.2s ease-in-out infinite' }}>&#9829;</span>
              <span className="text-rose-400/25 text-[7px] md:text-[9px]" style={{ animation: 'heartBeat 1.2s ease-in-out infinite 0.2s' }}>&#9829;</span>
              <div className="h-px w-5 md:w-10 bg-gradient-to-l from-transparent to-rose-400/30" />
            </div>

            {/* Milena */}
            <CharReveal text="Milena" visible={showMilena}
              baseStyle={{
                fontFamily: "'Playfair Display', Georgia, serif",
                background: 'linear-gradient(135deg, #ffffff 0%, #ffe0e8 15%, #ffb6c8 30%, #ffd1dc 45%, #ffffff 55%, #ffc1d6 70%, #ffd1dc 85%, #ffffff 100%)',
                backgroundSize: '400% 400%',
                WebkitBackgroundClip: 'text', backgroundClip: 'text',
                animation: 'gradientShift 4s ease infinite',
                filter: 'drop-shadow(0 0 40px rgba(255,23,68,0.55)) drop-shadow(0 0 80px rgba(255,64,129,0.35)) drop-shadow(0 0 120px rgba(255,100,150,0.15))',
                marginTop: '-0.05em', lineHeight: 1,
                fontSize: 'clamp(3.5rem, 10vw, 11rem)',
                fontWeight: 900, letterSpacing: '-0.02em',
              }}
              delay={800} stagger={70} />

            {/* Heartbeat */}
            <div className="mt-4 md:mt-6 mb-1">
              <HeartbeatLine />
            </div>

            {/* Rotating quote */}
            <div className="h-10 md:h-14 flex items-center justify-center overflow-hidden relative pointer-events-none">
              {showQuote && (
                <p key={quoteIdx} className="text-rose-100/55 text-xs md:text-sm tracking-[0.18em] italic love-font max-w-md px-4"
                  style={{
                    animation: 'quoteSlideIn 1.2s cubic-bezier(0.16, 1, 0.3, 1) both',
                    textShadow: '0 0 15px rgba(255,64,129,0.15)',
                  }}>
                  &ldquo;{LOVE_QUOTES[quoteIdx]}&rdquo;
                </p>
              )}
            </div>

            {/* Days counter */}
            <DaysCounter />
          </div>

          {/* Buttons row */}
          <div className="mt-8 md:mt-12 flex flex-col items-center gap-3" style={{ animation: 'fadeInUp 1s ease 2s both' }}>
            {/* Row 1: Primary MagneticButtons */}
            <div className="flex items-center gap-2.5 md:gap-3 flex-wrap justify-center">
              <MagneticButton onClick={() => setLetterOpen(true)}
                className="!px-4 !py-2"
                style={{
                  background: 'linear-gradient(135deg, rgba(255,23,68,0.15), rgba(255,64,129,0.15))',
                  border: '1px solid rgba(255,23,68,0.25)', backdropFilter: 'blur(10px)',
                }}>
                <span className="text-base transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-12">&#128140;</span>
                <span className="text-rose-300/80 text-[11px] tracking-widest uppercase love-font group-hover:text-rose-200 transition-colors">
                  Carta
                </span>
                <span className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{ boxShadow: '0 0 25px rgba(255,23,68,0.2), inset 0 0 25px rgba(255,23,68,0.05)' }} />
              </MagneticButton>
              <MagneticButton onClick={() => setGalleryOpen(true)}
                className="!px-4 !py-2"
                style={{
                  background: 'linear-gradient(135deg, rgba(255,64,129,0.12), rgba(255,128,171,0.12))',
                  border: '1px solid rgba(255,64,129,0.2)', backdropFilter: 'blur(10px)',
                }}>
                <span className="text-base transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">&#127912;</span>
                <span className="text-rose-300/70 text-[11px] tracking-widest uppercase love-font group-hover:text-rose-200 transition-colors">
                  Galer&#237;a
                </span>
                <span className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{ boxShadow: '0 0 25px rgba(255,64,129,0.15), inset 0 0 25px rgba(255,64,129,0.05)' }} />
              </MagneticButton>
              <MagneticButton onClick={() => setTimelineOpen(true)}
                className="!px-4 !py-2"
                style={{
                  background: 'linear-gradient(135deg, rgba(255,182,193,0.12), rgba(255,105,135,0.12))',
                  border: '1px solid rgba(255,105,135,0.2)', backdropFilter: 'blur(10px)',
                }}>
                <span className="text-base transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">&#9203;</span>
                <span className="text-rose-300/70 text-[11px] tracking-widest uppercase love-font group-hover:text-rose-200 transition-colors">
                  Timeline
                </span>
                <span className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{ boxShadow: '0 0 25px rgba(255,105,135,0.15), inset 0 0 25px rgba(255,105,135,0.05)' }} />
              </MagneticButton>
            </div>
            {/* Row 2: Secondary buttons - compact scrollable grid */}
            <div className="max-h-[280px] md:max-h-[320px] overflow-y-auto w-full max-w-md md:max-w-lg px-1" style={{ scrollbarWidth: 'none' }}>
              <div className="flex flex-wrap gap-1.5 md:gap-2 justify-center">
                <PoemGenerator />
                <MessageEditor />
                <ReasonsLove />
                <LoveQuiz />
                <WishUponStar />
                <DateNightGenerator />
                <FortuneCookie />
                <LoveLock />
                <LoveMemory />
                <LoveThermometer />
                <LoveNotes />
                <LoveSongLyrics />
                <LoveCompatibility />
              </div>
            </div>
          </div>
        </div>

        {/* Bottom hint */}
        <div className="absolute bottom-5 md:bottom-7 left-1/2 -translate-x-1/2 text-center pointer-events-none"
          style={{ animation: 'fadeInUp 1s ease 2.5s both' }}>
          <div className="flex items-center gap-2.5 justify-center mb-2.5 relative">
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-8 rounded-full pointer-events-none" style={{
              background: 'radial-gradient(ellipse, rgba(255,64,129,0.08) 0%, transparent 70%)',
              animation: 'hintGlow 3s ease-in-out infinite',
            }} />
            <div className="h-px w-10 md:w-16 bg-gradient-to-r from-transparent to-rose-400/20" />
            <svg width="10" height="10" viewBox="0 0 10 10" className="opacity-30">
              <path d="M5 0L6 4L10 5L6 6L5 10L4 6L0 5L4 4Z" fill="#ff80ab"/>
            </svg>
            <p className="text-rose-200/40 text-[10px] md:text-xs tracking-[0.22em] uppercase love-font relative"
              style={{ textShadow: '0 0 12px rgba(255,64,129,0.15)' }}>
              mueve el cursor &middot; haz clic &middot; siente el amor
            </p>
            <svg width="10" height="10" viewBox="0 0 10 10" className="opacity-30">
              <path d="M5 0L6 4L10 5L6 6L5 10L4 6L0 5L4 4Z" fill="#ff80ab"/>
            </svg>
            <div className="h-px w-10 md:w-16 bg-gradient-to-l from-transparent to-rose-400/20" />
          </div>
          <div className="flex justify-center items-center gap-1.5 md:gap-2">
            {[{ sym: '&#9829;', color: 'text-rose-400/30' }, { sym: '&#10022;', color: 'text-rose-300/20' }, { sym: '&#9829;', color: 'text-rose-300/20' }, { sym: '&#10022;', color: 'text-rose-400/30' }, { sym: '&#9829;', color: 'text-rose-400/30' }].map((item, i) => (
              <span key={i} className={`${item.color} text-[10px] md:text-xs`} dangerouslySetInnerHTML={{ __html: item.sym }}
                style={{ animation: `heartWave 2s ease-in-out infinite ${i * 0.15}s`, transformOrigin: 'center bottom' }}></span>
            ))}
          </div>
        </div>
      </div>

      <LoveLetterModal open={letterOpen} onClose={() => setLetterOpen(false)} onOpen={handleLetterOpen} />
      <GalleryModal open={galleryOpen} onClose={() => setGalleryOpen(false)} />
      <LoveTimeline open={timelineOpen} onClose={() => setTimelineOpen(false)} />
      <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} settings={settings} onChange={setSettings} />

      <style jsx global>{`
        @keyframes gradientShift { 0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%} }
        @keyframes textFloat { 0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)} }
        @keyframes heartBeat { 0%,100%{transform:scale(1)}14%{transform:scale(1.25)}28%{transform:scale(1)}42%{transform:scale(1.15)}56%{transform:scale(1)} }
        @keyframes fadeInUp { from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)} }
        @keyframes fadeInDown { from{opacity:0;transform:translateY(-15px)}to{opacity:1;transform:translateY(0)} }
        @keyframes ambientGlow { 0%{opacity:0.08;transform:scale(0.9)}100%{opacity:0.18;transform:scale(1.1)} }
        @keyframes titlePulse { 0%,100%{transform:scale(1)}50%{transform:scale(1.005)} }
        @keyframes softPulse { 0%,100%{opacity:0.2;transform:scale(1)}50%{opacity:0.5;transform:scale(1.15)} }
        @keyframes quoteFadeIn { 0%{opacity:0;transform:translateY(8px)}100%{opacity:1;transform:translateY(0)} }
        @keyframes quoteSlideIn { 0%{opacity:0;transform:translateY(12px)}100%{opacity:1;transform:translateY(0)} }
        @keyframes musicPulse { 0%,100%{transform:scale(1);opacity:0.9}50%{transform:scale(1.1);opacity:1} }
        @keyframes daysGlowPulse { 0%,100%{opacity:0.5;transform:scale(0.95)}50%{opacity:1;transform:scale(1.1)} }
        @keyframes hintGlow { 0%,100%{opacity:0.3}50%{opacity:0.8} }
        @keyframes heartWave { 0%,100%{transform:translateY(0) scale(1)}25%{transform:translateY(-3px) scale(1.1)}50%{transform:translateY(0) scale(1)}75%{transform:translateY(2px) scale(0.95)} }
        @keyframes btnShimmer { 0%{background-position:200% 0}100%{background-position:-200% 0} }
        @keyframes btnGlowPulse { 0%,100%{opacity:0.5}50%{opacity:1} }
        @keyframes cursorShimmer {
          0% { filter: drop-shadow(0 0 6px rgba(255,23,68,0.6)) hue-rotate(0deg); }
          50% { filter: drop-shadow(0 0 12px rgba(255,100,150,0.8)) hue-rotate(15deg); }
          100% { filter: drop-shadow(0 0 6px rgba(255,23,68,0.6)) hue-rotate(0deg); }
        }
        @keyframes floatUpCSS {
          0%{transform:translateY(0) translateX(0) rotate(0deg) scale(0.5);opacity:0}
          5%{opacity:0.5}50%{transform:translateY(-50vh) translateX(25px) rotate(180deg) scale(0.85);opacity:0.35}
          95%{opacity:0.05}100%{transform:translateY(-110vh) translateX(-15px) rotate(360deg) scale(1);opacity:0}
        }
        .love-font { font-family: 'Playfair Display', Georgia, 'Times New Roman', serif; }
        .milena-char { transition: filter 0.3s ease, transform 0.3s ease; }
        .milena-char:hover { filter: drop-shadow(0 0 12px rgba(255,100,150,0.8)) drop-shadow(0 0 25px rgba(255,23,68,0.6)); transform: translateY(-3px) scale(1.08) !important; }
        @media (max-width: 640px) {
          h1 { filter: drop-shadow(0 0 12px rgba(255,23,68,0.4)) drop-shadow(0 0 25px rgba(255,64,129,0.2)) !important; }
        }
        ::-webkit-scrollbar { width: 0; height: 0; }
      `}</style>
    </div>
  );
}

/* ═══════════════════════════════════════════
   Floating Heart (CSS)
   ═══════════════════════════════════════════ */
function FloatingHeart({ delay, left, size }: { delay: number; left: string; size: string }) {
  const hearts = ['&#128149;', '&#128151;', '&#128152;', '&#9829;', '&#128158;', '&#129507;'];
  const idx = Math.floor(delay * 2) % hearts.length;
  return (
    <div className="fixed z-[4] pointer-events-none" style={{
      left, bottom: '-40px', fontSize: '1.2rem',
      animation: `floatUpCSS ${10 + delay * 1.8}s ease-in-out infinite`,
      animationDelay: `${delay}s`, opacity: 0,
    }}>
      <span className={size} dangerouslySetInnerHTML={{ __html: hearts[idx] }} style={{ filter: 'drop-shadow(0 0 6px rgba(255,23,68,0.3))' }} />
    </div>
  );
}

/* ═══════════════════════════════════════════
   Magnetic Button (attracts toward cursor)
   ═══════════════════════════════════════════ */
function MagneticButton({ children, onClick, style, className = '' }: {
  children: React.ReactNode; onClick: () => void; style?: React.CSSProperties; className?: string;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const posRef = useRef({ x: 0, y: 0 });

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const btn = ref.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) * 0.25;
    const dy = (e.clientY - cy) * 0.25;
    posRef.current = { x: dx, y: dy };
    btn.style.transform = `translate(${dx}px, ${dy}px) scale(1.05)`;
  }, []);

  const handleMouseLeave = useCallback(() => {
    const btn = ref.current;
    if (!btn) return;
    btn.style.transform = 'translate(0, 0) scale(1)';
    posRef.current = { x: 0, y: 0 };
  }, []);

  return (
    <button ref={ref} onClick={onClick}
      onMouseMove={handleMouseMove} onMouseLeave={handleMouseLeave}
      className={`group relative inline-flex items-center gap-2 px-5 py-2.5 rounded-full transition-all duration-500 active:scale-95 overflow-hidden ${className}`}
      style={{ ...style, willChange: 'transform' }}>
      {/* Inner glow ring on hover */}
      <span className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-700"
        style={{ boxShadow: 'inset 0 0 15px rgba(255,23,68,0.15)' }} />
      {/* Shimmer effect on hover */}
      <span className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{
          background: 'linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.08) 45%, rgba(255,255,255,0.15) 50%, rgba(255,255,255,0.08) 55%, transparent 60%)',
          backgroundSize: '200% 100%',
          animation: 'btnShimmer 1.5s ease-in-out infinite',
        }} />
      {/* Pulse glow ring on hover */}
      <span className="absolute -inset-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{
          boxShadow: '0 0 20px rgba(255,23,68,0.25), 0 0 40px rgba(255,64,129,0.15), 0 0 60px rgba(255,100,150,0.08)',
          animation: 'btnGlowPulse 2s ease-in-out infinite',
        }} />
      {children}
    </button>
  );
}

/* ═══════════════════════════════════════════
   Character-by-Character Reveal for "Milena"
   ═══════════════════════════════════════════ */
function CharReveal({ text, visible, baseStyle, delay = 0, stagger = 60 }: {
  text: string; visible: boolean; baseStyle: React.CSSProperties; delay?: number; stagger?: number;
}) {
  const chars = useMemo(() => text.split(''), [text]);
  return (
    <h1 style={{
      ...baseStyle,
      display: 'inline',
      fontFamily: "'Playfair Display', Georgia, serif",
      lineHeight: baseStyle.lineHeight || 1,
      margin: baseStyle.marginTop ? `${baseStyle.marginTop} 0 0 0` : undefined,
    }}>
      {chars.map((char, i) => (
        <span key={i} aria-hidden="true" className="milena-char"
          style={{
          display: 'inline-block',
          opacity: visible ? 1 : 0,
          transform: visible ? 'translateY(0) scale(1)' : 'translateY(25px) scale(0.8)',
          transition: `all 0.5s cubic-bezier(0.16, 1, 0.3, 1) ${delay + i * stagger}ms`,
          background: baseStyle.background as string || 'inherit',
          backgroundSize: baseStyle.backgroundSize as string || 'inherit',
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          color: 'transparent',
          animation: baseStyle.animation,
          filter: baseStyle.filter,
          cursor: 'default',
        }}>
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
      <span className="sr-only">{text}</span>
    </h1>
  );
}