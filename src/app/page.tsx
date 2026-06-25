'use client';

import { useEffect, useRef, useCallback, useState } from 'react';

/* ──────────────── Types ──────────────── */
interface Heart {
  x: number; y: number; size: number; speedX: number; speedY: number;
  opacity: number; rotation: number; rotationSpeed: number; color: string;
  life: number; maxLife: number; type: 'floating' | 'trail' | 'burst';
}

interface Petal {
  x: number; y: number; size: number; speedX: number; speedY: number;
  opacity: number; rotation: number; rotationSpeed: number;
  color: string; life: number; maxLife: number; sway: number; swaySpeed: number;
}

interface Sparkle {
  x: number; y: number; size: number; opacity: number;
  life: number; maxLife: number; speedX: number; speedY: number;
}

interface BackgroundOrb {
  x: number; y: number; radius: number; color: string;
  vx: number; vy: number; opacity: number; pulse: number;
}

/* ──────────────── Constants ──────────────── */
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

const LOVE_QUOTES = [
  'Eres la razón por la que mi corazón late',
  'Cada momento contigo es un regalo del universo',
  'Tu sonrisa ilumina mis días más oscuros',
  'En tus ojos encuentro mi hogar',
  'Eres el sueño que no quiero despertar',
  'Mi corazón es tuyo, hoy y siempre',
  'Juntos somos la historia de amor más bonita',
  'Eres mi persona favorita en todo el mundo',
];

/* ──────────────── Canvas Drawing Helpers ──────────────── */
function drawHeart(
  ctx: CanvasRenderingContext2D, x: number, y: number,
  size: number, rotation: number, color: string, opacity: number
) {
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

  // inner highlight
  ctx.shadowBlur = 0;
  ctx.globalAlpha = opacity * 0.3;
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  const is = s * 0.3;
  ctx.ellipse(-s * 0.35, -s * 0.1, is * 0.6, is * 0.4, -0.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawPetal(
  ctx: CanvasRenderingContext2D, x: number, y: number,
  size: number, rotation: number, color: string, opacity: number
) {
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

  // vein
  ctx.strokeStyle = 'rgba(255,255,255,0.15)';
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
  ctx.fillStyle = SPARKLE_COLORS[Math.floor(sp.life) % SPARKLE_COLORS.length];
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

/* ──────────────── Love Letter Modal ──────────────── */
function LoveLetterModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      onClick={onClose}
      style={{ animation: 'fadeIn 0.4s ease' }}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

      {/* Letter card */}
      <div
        className="relative max-w-lg w-full rounded-2xl p-8 md:p-10 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'linear-gradient(145deg, #1a0a10, #2a1020, #1a0a10)',
          border: '1px solid rgba(255, 23, 68, 0.2)',
          boxShadow: '0 0 60px rgba(255, 23, 68, 0.15), 0 0 120px rgba(255, 64, 129, 0.08)',
          animation: 'letterSlideIn 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* Decorative corner hearts */}
        <div className="absolute top-3 left-4 text-rose-500/20 text-lg">♥</div>
        <div className="absolute top-3 right-4 text-rose-500/20 text-lg">♥</div>
        <div className="absolute bottom-3 left-4 text-rose-500/20 text-lg">♥</div>
        <div className="absolute bottom-3 right-4 text-rose-500/20 text-lg">♥</div>

        {/* Letter content */}
        <div className="text-center mb-6">
          <span className="text-4xl">💌</span>
          <h2 className="mt-3 text-2xl md:text-3xl font-bold" style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            background: 'linear-gradient(135deg, #ff80ab, #ffd1dc, #ff4081)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}>
            Carta de Amor
          </h2>
        </div>

        <div className="space-y-4 text-rose-100/80 leading-relaxed text-sm md:text-base" style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontStyle: 'italic',
        }}>
          <p>Mi preciosa Milena,</p>
          <p>
            Cada día que pasa, me doy cuenta de lo afortunado que soy de tenerte en mi vida.
            Eres la luz que guía mi camino, la sonrisa que alegra mis días y el amor que llena mi corazón.
          </p>
          <p>
            No hay un solo momento en el que no piense en ti. Tu voz es mi melodía favorita,
            tu abrazo es mi refugio seguro, y tu amor es el mayor regalo que la vida me ha dado.
          </p>
          <p>
            Prometo amarte hoy, mañana y todos los días de nuestra vida. Eres y siempre serás
            mi persona favorita en este mundo y en cualquier otro.
          </p>
          <p className="text-right text-rose-300/90 mt-6">
            Con todo mi amor,<br />
            <span className="text-lg font-bold not-italic" style={{
              background: 'linear-gradient(135deg, #ff1744, #ff4081)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>
              Para Siempre Tuyo ♥
            </span>
          </p>
        </div>

        {/* Close button */}
        <div className="mt-8 text-center">
          <button
            onClick={onClose}
            className="px-6 py-2 rounded-full text-sm tracking-wider uppercase transition-all duration-300 hover:scale-105"
            style={{
              background: 'linear-gradient(135deg, rgba(255,23,68,0.2), rgba(255,64,129,0.2))',
              border: '1px solid rgba(255, 23, 68, 0.3)',
              color: '#ff80ab',
              fontFamily: "'Playfair Display', Georgia, serif",
            }}
          >
            Cerrar ♥
          </button>
        </div>

        <style>{`
          @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
          @keyframes letterSlideIn {
            from { opacity: 0; transform: translateY(40px) scale(0.9); }
            to { opacity: 1; transform: translateY(0) scale(1); }
          }
        `}</style>
      </div>
    </div>
  );
}

/* ──────────────── Heartbeat Visualizer ──────────────── */
function HeartbeatLine() {
  return (
    <div className="w-full max-w-xs mx-auto">
      <svg viewBox="0 0 200 40" className="w-full h-6" preserveAspectRatio="none">
        <path
          d="M0,20 L40,20 L50,20 L55,5 L60,35 L65,10 L70,30 L75,20 L85,20 L90,20 L95,8 L100,32 L105,12 L110,28 L115,20 L125,20 L140,20 L145,20 L150,5 L155,35 L160,10 L165,30 L170,20 L200,20"
          fill="none"
          stroke="url(#heartbeatGrad)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="300"
          strokeDashoffset="300"
          style={{ animation: 'drawHeartbeat 2.5s ease-in-out infinite' }}
        />
        <defs>
          <linearGradient id="heartbeatGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ff1744" stopOpacity="0" />
            <stop offset="30%" stopColor="#ff4081" stopOpacity="0.8" />
            <stop offset="50%" stopColor="#ff80ab" stopOpacity="1" />
            <stop offset="70%" stopColor="#ff4081" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#ff1744" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
      <style>{`
        @keyframes drawHeartbeat {
          0% { stroke-dashoffset: 300; }
          50% { stroke-dashoffset: 0; }
          100% { stroke-dashoffset: -300; }
        }
      `}</style>
    </div>
  );
}

/* ──────────────── Main Page ──────────────── */
export default function LovePage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef({ x: -100, y: -100, prevX: 0, prevY: 0, speed: 0 });
  const heartsRef = useRef<Heart[]>([]);
  const petalsRef = useRef<Petal[]>([]);
  const sparklesRef = useRef<Sparkle[]>([]);
  const orbsRef = useRef<BackgroundOrb[]>([]);
  const animFrameRef = useRef<number>(0);
  const glowRef = useRef(0);
  const [mounted, setMounted] = useState(false);
  const [letterOpen, setLetterOpen] = useState(false);
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [showContent, setShowContent] = useState(false);
  const [showQuote, setShowQuote] = useState(false);

  const createHeart = useCallback(
    (type: Heart['type'], x?: number, y?: number): Heart => {
      const canvas = canvasRef.current;
      if (!canvas) return {} as Heart;
      const w = canvas.width;
      const h = canvas.height;
      const baseSize =
        type === 'burst' ? 8 + Math.random() * 14 :
        type === 'trail' ? 4 + Math.random() * 14 :
        8 + Math.random() * 20;
      return {
        x: x ?? Math.random() * w,
        y: type === 'floating' ? h + 20 : y ?? Math.random() * h,
        size: baseSize,
        speedX: type === 'burst' ? (Math.random() - 0.5) * 5 : (Math.random() - 0.5) * 0.4,
        speedY: type === 'floating' ? -(0.4 + Math.random() * 1.2) :
                type === 'burst' ? (Math.random() - 0.5) * 5 : (Math.random() - 0.5) * 0.3,
        opacity: 0.3 + Math.random() * 0.7,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.04,
        color: HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)],
        life: 0,
        maxLife: type === 'trail' ? 50 + Math.random() * 40 :
                 type === 'burst' ? 35 + Math.random() * 30 :
                 250 + Math.random() * 300,
        type,
      };
    },
    []
  );

  const createPetal = useCallback((x?: number, y?: number): Petal => {
    const canvas = canvasRef.current;
    if (!canvas) return {} as Petal;
    return {
      x: x ?? Math.random() * canvas.width,
      y: y ?? -20,
      size: 8 + Math.random() * 12,
      speedX: (Math.random() - 0.5) * 0.6,
      speedY: 0.3 + Math.random() * 0.8,
      opacity: 0.3 + Math.random() * 0.5,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.02,
      color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)],
      life: 0,
      maxLife: 400 + Math.random() * 400,
      sway: Math.random() * Math.PI * 2,
      swaySpeed: 0.01 + Math.random() * 0.02,
    };
  }, []);

  const createSparkle = useCallback((x: number, y: number): Sparkle => ({
    x, y,
    size: 1 + Math.random() * 3,
    opacity: 1,
    life: 0,
    maxLife: 15 + Math.random() * 25,
    speedX: (Math.random() - 0.5) * 2,
    speedY: (Math.random() - 0.5) * 2,
  }), []);

  useEffect(() => {
    setMounted(true);
    // Entrance sequence
    const t1 = setTimeout(() => setShowContent(true), 300);
    const t2 = setTimeout(() => setShowQuote(true), 1500);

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
      ctx.scale(dpr, dpr);
    };
    resize();
    window.addEventListener('resize', resize);

    const W = () => window.innerWidth;
    const H = () => window.innerHeight;

    // Initialize orbs
    const orbColors = [
      'rgba(255, 23, 68, 0.06)', 'rgba(255, 64, 129, 0.05)',
      'rgba(245, 0, 87, 0.06)', 'rgba(233, 30, 99, 0.04)',
      'rgba(252, 92, 125, 0.05)', 'rgba(255, 128, 171, 0.04)',
    ];
    for (let i = 0; i < 8; i++) {
      orbsRef.current.push({
        x: Math.random() * W(), y: Math.random() * H(),
        radius: 120 + Math.random() * 280,
        color: orbColors[i % orbColors.length],
        vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25,
        opacity: 0.4 + Math.random() * 0.6, pulse: Math.random() * Math.PI * 2,
      });
    }

    // Initial floating hearts
    for (let i = 0; i < 12; i++) {
      const h = createHeart('floating');
      h.y = Math.random() * H();
      h.life = Math.random() * h.maxLife;
      heartsRef.current.push(h);
    }
    // Initial petals
    for (let i = 0; i < 6; i++) {
      const p = createPetal();
      p.y = Math.random() * H();
      p.life = Math.random() * p.maxLife;
      petalsRef.current.push(p);
    }

    // ── Event Handlers ──
    const handleMouseMove = (e: MouseEvent) => {
      const m = mouseRef.current;
      m.prevX = m.x; m.prevY = m.y;
      m.x = e.clientX; m.y = e.clientY;
      m.speed = Math.sqrt((m.x - m.prevX) ** 2 + (m.y - m.prevY) ** 2);

      // Update custom cursor position via ref (no re-render)
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate(${m.x - 12}px, ${m.y - 12}px)`;
      }

      // Trail hearts
      const trailCount = Math.min(Math.floor(m.speed / 10) + 1, 4);
      for (let i = 0; i < trailCount; i++) {
        heartsRef.current.push(createHeart('trail',
          m.x + (Math.random() - 0.5) * 25,
          m.y + (Math.random() - 0.5) * 25
        ));
      }

      // Sparkles
      const sparkleCount = Math.min(Math.floor(m.speed / 6) + 1, 6);
      for (let i = 0; i < sparkleCount; i++) {
        sparklesRef.current.push(createSparkle(
          m.x + (Math.random() - 0.5) * 35,
          m.y + (Math.random() - 0.5) * 35
        ));
      }

      glowRef.current = Math.min(m.speed / 25, 1);
    };

    const handleClick = (e: MouseEvent) => {
      for (let i = 0; i < 25; i++) {
        heartsRef.current.push(createHeart('burst', e.clientX, e.clientY));
      }
      for (let i = 0; i < 12; i++) {
        sparklesRef.current.push(createSparkle(
          e.clientX + (Math.random() - 0.5) * 80,
          e.clientY + (Math.random() - 0.5) * 80
        ));
      }
      // Also create some petals on click
      for (let i = 0; i < 5; i++) {
        const p = createPetal(e.clientX, e.clientY);
        p.speedX = (Math.random() - 0.5) * 3;
        p.speedY = (Math.random() - 0.5) * 3;
        p.maxLife = 60 + Math.random() * 40;
        petalsRef.current.push(p);
      }
    };

    const handleMouseLeave = () => {
      if (cursorRef.current) {
        cursorRef.current.style.opacity = '0';
      }
    };
    const handleMouseEnter = () => {
      if (cursorRef.current) {
        cursorRef.current.style.opacity = '1';
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('click', handleClick);
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);

    // Touch support
    const handleTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      const t = e.touches[0];
      handleMouseMove({ clientX: t.clientX, clientY: t.clientY } as MouseEvent);
    };
    const handleTouchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      handleClick({ clientX: t.clientX, clientY: t.clientY } as MouseEvent);
    };
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });

    // ── Animation Loop ──
    let frame = 0;

    const animate = () => {
      const w = W();
      const h = H();
      const m = mouseRef.current;

      // Clear
      ctx.clearRect(0, 0, w, h);

      // Dark gradient background
      const bg = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.7);
      bg.addColorStop(0, '#150810');
      bg.addColorStop(1, '#08020a');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      frame++;

      // ── Background Orbs ──
      orbsRef.current.forEach((orb) => {
        orb.pulse += 0.008;
        const pulseScale = 1 + Math.sin(orb.pulse) * 0.15;
        const r = orb.radius * pulseScale;

        const dx = m.x - orb.x;
        const dy = m.y - orb.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 400 && dist > 0) {
          const force = (400 - dist) / 400 * 0.003;
          orb.x += dx * force;
          orb.y += dy * force;
        }

        orb.x += orb.vx;
        orb.y += orb.vy;
        if (orb.x < -r) orb.x = w + r;
        if (orb.x > w + r) orb.x = -r;
        if (orb.y < -r) orb.y = h + r;
        if (orb.y > h + r) orb.y = -r;

        const g = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, r);
        g.addColorStop(0, orb.color);
        g.addColorStop(1, 'transparent');
        ctx.fillStyle = g;
        ctx.fillRect(orb.x - r, orb.y - r, r * 2, r * 2);
      });

      // ── Mouse Glow ──
      const gi = glowRef.current;
      const mg = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, 250);
      mg.addColorStop(0, `rgba(255, 23, 68, ${0.1 + gi * 0.12})`);
      mg.addColorStop(0.4, `rgba(255, 64, 129, ${0.05 + gi * 0.06})`);
      mg.addColorStop(1, 'transparent');
      ctx.fillStyle = mg;
      ctx.fillRect(m.x - 250, m.y - 250, 500, 500);

      // ── Spawn Particles ──
      if (frame % 35 === 0 && heartsRef.current.filter(x => x.type === 'floating').length < 18) {
        heartsRef.current.push(createHeart('floating'));
      }
      if (frame % 50 === 0 && petalsRef.current.length < 12) {
        petalsRef.current.push(createPetal());
      }

      // ── Update & Draw Petals ──
      petalsRef.current = petalsRef.current.filter(p => {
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

      // ── Update & Draw Hearts ──
      heartsRef.current = heartsRef.current.filter(heart => {
        heart.life++;
        if (heart.life >= heart.maxLife) return false;
        const lr = heart.life / heart.maxLife;

        if (heart.type === 'floating') {
          heart.y += heart.speedY;
          heart.x += heart.speedX + Math.sin(heart.life * 0.015) * 0.4;
          const dx = heart.x - m.x;
          const dy = heart.y - m.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120 && dist > 0) {
            heart.x += (dx / dist) * 2;
            heart.y += (dy / dist) * 2;
          }
          if (lr < 0.08) heart.opacity = lr / 0.08 * (0.25 + Math.random() * 0.35);
          else if (lr > 0.75) heart.opacity *= 0.98;
        } else if (heart.type === 'trail') {
          heart.y += heart.speedY - 0.6;
          heart.x += heart.speedX;
          heart.opacity = (1 - lr) * 0.7;
          heart.size *= 1.004;
        } else if (heart.type === 'burst') {
          heart.speedX *= 0.95;
          heart.speedY *= 0.95;
          heart.x += heart.speedX;
          heart.y += heart.speedY;
          heart.opacity = (1 - lr) * 0.85;
          heart.size *= 0.995;
        }

        heart.rotation += heart.rotationSpeed;
        drawHeart(ctx, heart.x, heart.y, heart.size, heart.rotation, heart.color, heart.opacity);
        return true;
      });

      // ── Update & Draw Sparkles ──
      sparklesRef.current = sparklesRef.current.filter(sp => {
        sp.life++;
        if (sp.life >= sp.maxLife) return false;
        sp.x += sp.speedX; sp.y += sp.speedY;
        sp.speedX *= 0.95; sp.speedY *= 0.95;
        sp.opacity = 1 - sp.life / sp.maxLife;
        drawSparkle(ctx, sp);
        return true;
      });

      // ── Limit Particles ──
      if (heartsRef.current.length > 180) heartsRef.current = heartsRef.current.slice(-180);
      if (sparklesRef.current.length > 250) sparklesRef.current = sparklesRef.current.slice(-250);
      if (petalsRef.current.length > 15) petalsRef.current = petalsRef.current.slice(-15);

      // Decay glow
      glowRef.current *= 0.95;

      animFrameRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      clearTimeout(t1); clearTimeout(t2);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('click', handleClick);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchstart', handleTouchStart);
      cancelAnimationFrame(animFrameRef.current);
    };
  }, [createHeart, createPetal, createSparkle]);

  // Rotate love quotes
  useEffect(() => {
    if (!showQuote) return;
    const interval = setInterval(() => {
      setQuoteIdx((prev) => (prev + 1) % LOVE_QUOTES.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [showQuote]);

  const isTouchDevice = typeof window !== 'undefined' && 'ontouchstart' in window;

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#08020a] select-none">
      {/* Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 z-0"
        style={{ cursor: isTouchDevice ? 'default' : 'none' }}
      />

      {/* Custom Cursor (hidden on touch) */}
      {!isTouchDevice && (
        <div
          ref={cursorRef}
          className="pointer-events-none fixed z-[200] will-change-transform"
          style={{
            left: 0, top: 0,
            width: 24, height: 24,
            opacity: 0,
            transition: 'opacity 0.3s ease',
            filter: 'drop-shadow(0 0 6px rgba(255,23,68,0.6))',
          }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 20C12 20 21 12 21 7.5C21 4.18629 18.3137 1.5 15 1.5C13.3431 1.5 11.8746 2.22924 10.8836 3.375C10.8352 3.4302 10.7648 3.4302 10.7164 3.375C9.72536 2.22924 8.25686 1.5 6.5 1.5C3.18629 1.5 0.5 4.18629 0.5 7.5C0.5 12 12 20 12 20Z"
              fill="#ff1744" fillOpacity="0.85" stroke="#ff80ab" strokeWidth="0.5"
            />
          </svg>
          <div className="absolute inset-0 rounded-full animate-ping" style={{
            background: 'radial-gradient(circle, rgba(255,23,68,0.3) 0%, transparent 70%)',
            animationDuration: '1.5s',
          }} />
        </div>
      )}

      {/* Vignette Overlay */}
      <div className="pointer-events-none fixed inset-0 z-[2]" style={{
        background: 'radial-gradient(ellipse at center, transparent 40%, rgba(5,1,3,0.7) 100%)',
      }} />

      {/* Noise Texture Overlay */}
      <div className="pointer-events-none fixed inset-0 z-[3] opacity-[0.03]" style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        backgroundRepeat: 'repeat',
        backgroundSize: '128px 128px',
      }} />

      {/* ── Main Content ── */}
      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-4">
        {/* Floating CSS hearts */}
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
          </>
        )}

        {/* Main Text Block */}
        <div
          className="text-center transition-all duration-1000 ease-out"
          style={{
            opacity: showContent ? 1 : 0,
            transform: showContent ? 'translateY(0)' : 'translateY(40px)',
          }}
        >
          {/* Ambient glow behind text */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none" aria-hidden>
            <div className="w-[400px] h-[250px] md:w-[600px] md:h-[300px] rounded-full" style={{
              background: 'radial-gradient(ellipse, rgba(255,23,68,0.08) 0%, rgba(255,64,129,0.04) 40%, transparent 70%)',
              filter: 'blur(40px)',
              animation: 'ambientGlow 4s ease-in-out infinite alternate',
            }} />
          </div>

          <div className="relative">
            {/* Top decorative row */}
            <div className="flex items-center justify-center gap-3 md:gap-4 mb-4 md:mb-6"
              style={{ animation: 'fadeInDown 1s ease 0.5s both' }}
            >
              <span className="text-3xl md:text-4xl" style={{ animation: 'heartBeat 1.2s ease-in-out infinite' }}>
                ❤️
              </span>
              <p className="text-rose-300/70 text-xs md:text-sm tracking-[0.35em] uppercase font-light love-font">
                para ti, siempre
              </p>
              <span className="text-3xl md:text-4xl" style={{ animation: 'heartBeat 1.2s ease-in-out infinite 0.3s' }}>
                ❤️
              </span>
            </div>

            {/* I Love */}
            <h1 className="text-5xl sm:text-6xl md:text-8xl lg:text-9xl font-bold tracking-tight mb-1 md:mb-2"
              style={{
                fontFamily: "'Playfair Display', Georgia, serif",
                background: 'linear-gradient(135deg, #ff1744 0%, #ff4081 25%, #ff80ab 50%, #ff4081 75%, #ff1744 100%)',
                backgroundSize: '300% 300%',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
                animation: 'gradientShift 4s ease infinite, textFloat 3.5s ease-in-out infinite',
                filter: 'drop-shadow(0 0 25px rgba(255,23,68,0.4)) drop-shadow(0 0 50px rgba(255,64,129,0.2))',
              }}
            >
              I Love
            </h1>

            {/* Milena */}
            <h1 className="text-6xl sm:text-7xl md:text-9xl lg:text-[11rem] font-black tracking-tight"
              style={{
                fontFamily: "'Playfair Display', Georgia, serif",
                background: 'linear-gradient(135deg, #ffffff 0%, #ffd1dc 20%, #ff80ab 40%, #ffd1dc 60%, #ffffff 80%, #ffd1dc 100%)',
                backgroundSize: '300% 300%',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
                animation: 'gradientShift 3.5s ease infinite, textFloat 3.5s ease-in-out infinite 0.4s',
                filter: 'drop-shadow(0 0 35px rgba(255,23,68,0.5)) drop-shadow(0 0 70px rgba(255,64,129,0.3))',
                marginTop: '-0.05em',
                lineHeight: 1,
              }}
            >
              Milena
            </h1>

            {/* Heartbeat ECG line */}
            <div className="mt-4 md:mt-6 mb-2">
              <HeartbeatLine />
            </div>

            {/* Rotating love quote */}
            <div className="h-10 md:h-12 flex items-center justify-center overflow-hidden">
              {showQuote && (
                <p
                  key={quoteIdx}
                  className="text-rose-200/50 text-xs md:text-sm tracking-[0.15em] italic love-font max-w-md px-4"
                  style={{ animation: 'quoteFadeIn 1s ease both' }}
                >
                  &ldquo;{LOVE_QUOTES[quoteIdx]}&rdquo;
                </p>
              )}
            </div>
          </div>

          {/* Love Letter Button */}
          <div className="mt-6 md:mt-8" style={{ animation: 'fadeInUp 1s ease 2s both' }}>
            <button
              onClick={() => setLetterOpen(true)}
              className="group relative inline-flex items-center gap-2 px-6 py-3 rounded-full transition-all duration-500 hover:scale-105 active:scale-95"
              style={{
                background: 'linear-gradient(135deg, rgba(255,23,68,0.15), rgba(255,64,129,0.15))',
                border: '1px solid rgba(255,23,68,0.25)',
                backdropFilter: 'blur(10px)',
              }}
            >
              <span className="text-xl transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-12">
                💌
              </span>
              <span className="text-rose-300/80 text-sm tracking-widest uppercase love-font group-hover:text-rose-200 transition-colors">
                Abrir Carta
              </span>
              <span className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                style={{ boxShadow: '0 0 30px rgba(255,23,68,0.2), inset 0 0 30px rgba(255,23,68,0.05)' }}
              />
            </button>
          </div>
        </div>

        {/* Bottom hint */}
        <div
          className="absolute bottom-6 md:bottom-8 left-1/2 -translate-x-1/2 text-center"
          style={{ animation: 'fadeInUp 1s ease 2.5s both' }}
        >
          <div className="flex items-center gap-3 justify-center mb-2">
            <div className="h-px w-12 bg-gradient-to-r from-transparent to-rose-500/20" />
            <p className="text-rose-400/30 text-[10px] md:text-xs tracking-[0.2em] uppercase">
              mueve el cursor &middot; haz clic &middot; siente el amor
            </p>
            <div className="h-px w-12 bg-gradient-to-l from-transparent to-rose-500/20" />
          </div>
          <div className="flex justify-center gap-2">
            {['♥', '♥', '♥'].map((h, i) => (
              <span key={i} className="text-rose-500/20 text-xs" style={{
                animation: `softPulse 2.5s ease-in-out infinite ${i * 0.4}s`,
              }}>
                {h}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Love Letter Modal */}
      <LoveLetterModal open={letterOpen} onClose={() => setLetterOpen(false)} />

      {/* ── Global Animations ── */}
      <style jsx global>{`
        @keyframes gradientShift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes textFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
        @keyframes heartBeat {
          0%, 100% { transform: scale(1); }
          14% { transform: scale(1.25); }
          28% { transform: scale(1); }
          42% { transform: scale(1.15); }
          56% { transform: scale(1); }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeInDown {
          from { opacity: 0; transform: translateY(-15px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes ambientGlow {
          0% { opacity: 0.6; transform: scale(0.9); }
          100% { opacity: 1; transform: scale(1.1); }
        }
        @keyframes softPulse {
          0%, 100% { opacity: 0.2; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.15); }
        }
        @keyframes quoteFadeIn {
          0% { opacity: 0; transform: translateY(8px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes floatUpCSS {
          0% {
            transform: translateY(0) translateX(0) rotate(0deg) scale(0.5);
            opacity: 0;
          }
          5% { opacity: 0.5; }
          50% {
            transform: translateY(-50vh) translateX(25px) rotate(180deg) scale(0.85);
            opacity: 0.35;
          }
          95% { opacity: 0.05; }
          100% {
            transform: translateY(-110vh) translateX(-15px) rotate(360deg) scale(1);
            opacity: 0;
          }
        }
        .love-font {
          font-family: 'Playfair Display', Georgia, 'Times New Roman', serif;
        }
        @media (max-width: 640px) {
          h1 {
            filter: drop-shadow(0 0 12px rgba(255,23,68,0.4)) drop-shadow(0 0 25px rgba(255,64,129,0.2)) !important;
          }
        }
        ::-webkit-scrollbar { width: 0; height: 0; }
      `}</style>
    </div>
  );
}

/* ──────────────── Floating Heart (CSS) ──────────────── */
function FloatingHeart({ delay, left, size }: { delay: number; left: string; size: string }) {
  const hearts = ['💕', '💗', '💖', '♥', '💘', '🩷'];
  const heart = hearts[Math.floor(delay * 2) % hearts.length];
  return (
    <div
      className="fixed z-[4] pointer-events-none"
      style={{
        left, bottom: '-40px', fontSize: '1.2rem',
        animation: `floatUpCSS ${10 + delay * 1.8}s ease-in-out infinite`,
        animationDelay: `${delay}s`, opacity: 0,
      }}
    >
      <span className={size}>{heart}</span>
    </div>
  );
}