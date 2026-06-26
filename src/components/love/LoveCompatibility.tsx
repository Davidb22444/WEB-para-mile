'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

const ALL_FACTORS = [
  'Química ✨',
  'Compromiso 💍',
  'Pasión 🔥',
  'Confianza 🤝',
  'Diversión 🎉',
  'Romance 💕',
  'Comunicación 💬',
  'Aventura 🌟',
] as const;

type Factor = (typeof ALL_FACTORS)[number];

function deterministicHash(name1: string, name2: string): number {
  const combined = (name1.toLowerCase() + name2.toLowerCase()).trim();
  let sum = 0;
  for (let i = 0; i < combined.length; i++) {
    sum += combined.charCodeAt(i) * (i + 1);
  }
  return 85 + (sum % 16); // 85-100
}

function getFactors(seed: string): Factor[] {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  const count = 3 + (Math.abs(hash) % 2); // 3-4 factors
  const shuffled = [...ALL_FACTORS];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.abs((hash * (i + 7)) % (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, count);
}

function getResultMessage(pct: number): string {
  if (pct >= 95) return '¡Almas gemelas! 💕';
  if (pct >= 90) return 'Amor verdadero 💖';
  return 'Una conexión hermosa 💗';
}

function getRingGradient(pct: number): string {
  const deg = (pct / 100) * 360;
  return `conic-gradient(from 0deg, #fb7185 0deg, #f9a8d4 ${deg * 0.4}deg, #ef4444 ${deg}deg, rgba(255,255,255,0.06) ${deg}deg, rgba(255,255,255,0.06) 360deg)`;
}

function getGlowIntensity(pct: number): number {
  return 0.1 + (pct / 100) * 0.5;
}

export function LoveCompatibility() {
  const [open, setOpen] = useState(false);
  const [name2, setName2] = useState('');
  const [phase, setPhase] = useState<'input' | 'calculating' | 'result'>('input');
  const [currentPct, setCurrentPct] = useState(0);
  const [finalPct, setFinalPct] = useState(0);
  const [factors, setFactors] = useState<Factor[]>([]);
  const [showFactors, setShowFactors] = useState(false);
  const [bounce, setBounce] = useState(false);
  const animRef = useRef<ReturnType<typeof requestAnimationFrame> | null>(null);
  const startTimeRef = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Escape key handler
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open]);

  // Focus input when modal opens
  useEffect(() => {
    if (open && phase === 'input') {
      const t = setTimeout(() => inputRef.current?.focus(), 300);
      return () => clearTimeout(t);
    }
  }, [open, phase]);

  // Animation loop for ring fill
  const animateCalculation = useCallback((targetPct: number) => {
    const duration = 2500;
    startTimeRef.current = Date.now();

    const tick = () => {
      const elapsed = Date.now() - startTimeRef.current;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const pct = Math.round(eased * targetPct);
      setCurrentPct(pct);

      if (progress < 1) {
        animRef.current = requestAnimationFrame(tick);
      } else {
        setCurrentPct(targetPct);
        setPhase('result');
        setBounce(true);
        setTimeout(() => setBounce(false), 600);
        setTimeout(() => setShowFactors(true), 300);
      }
    };

    animRef.current = requestAnimationFrame(tick);
  }, []);

  // Cleanup animation frame
  useEffect(() => {
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, []);

  const handleCalculate = useCallback(() => {
    if (!name2.trim()) return;
    const hash = deterministicHash('Milena', name2.trim());
    setFinalPct(hash);
    setFactors(getFactors('Milena' + name2.trim()));
    setPhase('calculating');
    setCurrentPct(0);
    setShowFactors(false);
    setBounce(false);
    animateCalculation(hash);
  }, [name2, animateCalculation]);

  const handleRecalculate = useCallback(() => {
    setPhase('input');
    setCurrentPct(0);
    setShowFactors(false);
    setBounce(false);
    if (animRef.current) cancelAnimationFrame(animRef.current);
  }, []);

  const handleClose = useCallback(() => {
    setOpen(false);
    // Reset after close animation
    setTimeout(() => {
      setPhase('input');
      setCurrentPct(0);
      setShowFactors(false);
      setBounce(false);
      if (animRef.current) cancelAnimationFrame(animRef.current);
    }, 300);
  }, []);

  const isSoulmate = finalPct >= 95;
  const glowIntensity = phase === 'calculating'
    ? getGlowIntensity(currentPct)
    : phase === 'result'
      ? getGlowIntensity(finalPct)
      : 0.1;

  const ringSize = 180; // desktop, mobile handled via responsive class
  const glowColor = isSoulmate && phase === 'result'
    ? `rgba(255, 215, 0, ${glowIntensity})`
    : `rgba(244, 63, 94, ${glowIntensity})`;

  return (
    <>
      {/* Trigger button */}
      <button
        onClick={() => setOpen(true)}
        className="mt-1.5 inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-full transition-all duration-300 hover:scale-105 text-rose-400/30 hover:text-rose-300/60"
        style={{ border: '1px solid rgba(255,23,68,0.08)' }}
      >
        <span className="text-xs">💫</span>
        <span className="text-[9px] md:text-[10px] tracking-widest uppercase love-font">
          Compatibilidad
        </span>
      </button>

      {/* Modal */}
      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          onClick={handleClose}
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <div
            className="relative max-w-sm w-full rounded-2xl p-6"
            onClick={(e) => e.stopPropagation()}
            style={{
              background: 'linear-gradient(160deg, #1e0c14, #2c1222, #1e0c14)',
              border: '1px solid rgba(255,23,68,0.15)',
              boxShadow: `0 0 60px rgba(255,23,68,0.1), 0 0 120px rgba(255,64,129,0.05)`,
              animation: 'compatModalIn 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            {/* Golden sparkle particles for soulmate */}
            {isSoulmate && phase === 'result' && (
              <>
                {Array.from({ length: 8 }).map((_, i) => (
                  <div
                    key={i}
                    className="absolute pointer-events-none z-20"
                    style={{
                      width: '4px',
                      height: '4px',
                      borderRadius: '50%',
                      background: 'radial-gradient(circle, #ffd700, #ffaa00)',
                      boxShadow: '0 0 6px 2px rgba(255, 215, 0, 0.6)',
                      left: '50%',
                      top: '50%',
                      animation: `compatSparkleFloat ${2 + (i % 3)}s ease-in-out ${i * 0.3}s infinite`,
                      ['--sparkle-angle' as string]: `${i * 45}deg`,
                      ['--sparkle-dist' as string]: `${70 + (i % 3) * 15}px`,
                    }}
                  />
                ))}
              </>
            )}

            {/* Close button */}
            <button
              onClick={handleClose}
              className="absolute top-3 right-3 w-7 h-7 flex items-center justify-center rounded-full transition-all duration-300 hover:scale-110 z-10"
              style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,23,68,0.08)',
                color: 'rgba(255,128,171,0.3)',
              }}
            >
              <span className="text-xs">×</span>
            </button>

            {/* Header */}
            <div className="relative text-center mb-5">
              <span className="text-2xl block mb-1">💫</span>
              <h3
                className="love-font text-base md:text-lg font-semibold mb-0.5"
                style={{
                  background: 'linear-gradient(135deg, #ff80ab, #ffd1dc, #ff4081)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                Compatibilidad del Amor
              </h3>
              <p className="text-rose-200/35 text-[11px] love-font">
                Descubre vuestra conexión
              </p>
            </div>

            {/* Input Phase */}
            {phase === 'input' && (
              <div style={{ animation: 'compatFadeIn 0.4s ease both' }}>
                <div className="space-y-3 mb-5">
                  {/* Name 1: Milena (read-only) */}
                  <div>
                    <label className="block text-[10px] tracking-widest uppercase text-rose-300/30 love-font mb-1.5">
                      Nombre 1
                    </label>
                    <div
                      className="w-full px-3 py-2 rounded-lg love-font text-sm"
                      style={{
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid rgba(255,23,68,0.1)',
                        color: 'rgba(255,128,171,0.6)',
                      }}
                    >
                      Milena
                    </div>
                  </div>

                  {/* Name 2: editable */}
                  <div>
                    <label className="block text-[10px] tracking-widest uppercase text-rose-300/30 love-font mb-1.5">
                      Tu nombre
                    </label>
                    <input
                      ref={inputRef}
                      type="text"
                      value={name2}
                      onChange={(e) => setName2(e.target.value.slice(0, 20))}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleCalculate();
                      }}
                      placeholder="Escribe tu nombre..."
                      maxLength={20}
                      className="w-full px-3 py-2 rounded-lg love-font text-sm placeholder:text-rose-300/15 outline-none transition-all duration-300 focus:border-rose-500/30"
                      style={{
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid rgba(255,23,68,0.1)',
                        color: 'rgba(255,228,230,0.85)',
                      }}
                    />
                  </div>
                </div>

                {/* Calculate button */}
                <button
                  onClick={handleCalculate}
                  disabled={!name2.trim()}
                  className="w-full py-2.5 rounded-full text-xs tracking-widest uppercase love-font transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:scale-100"
                  style={{
                    background: name2.trim()
                      ? 'linear-gradient(135deg, rgba(244,63,94,0.2), rgba(255,128,171,0.12), rgba(244,63,94,0.08))'
                      : 'rgba(255,255,255,0.03)',
                    border: name2.trim()
                      ? '1px solid rgba(244,63,94,0.3)'
                      : '1px solid rgba(255,23,68,0.08)',
                    color: name2.trim()
                      ? '#fb7185'
                      : 'rgba(255,128,171,0.3)',
                    boxShadow: name2.trim()
                      ? '0 0 25px rgba(244,63,94,0.1)'
                      : 'none',
                  }}
                >
                  <span className="inline-flex items-center gap-2">
                    Calcular compatibilidad ♥
                  </span>
                </button>
              </div>
            )}

            {/* Calculating / Result Phase */}
            {(phase === 'calculating' || phase === 'result') && (
              <div className="flex flex-col items-center" style={{ animation: 'compatFadeIn 0.4s ease both' }}>
                {/* Ring visualization */}
                <div
                  className="relative flex items-center justify-center mb-4"
                  style={{
                    width: '140px',
                    height: '140px',
                  }}
                >
                  {/* Mobile-first sizing, desktop override via style below */}

                  {/* Outer ring */}
                  <div
                    className="absolute inset-0 rounded-full"
                    style={{
                      width: '180px',
                      height: '180px',
                      top: '50%',
                      left: '50%',
                      transform: 'translate(-50%, -50%)',
                      background: getRingGradient(currentPct),
                      boxShadow: `0 0 ${20 + glowIntensity * 40}px ${glowColor}, inset 0 0 15px rgba(0,0,0,0.3)`,
                      transition: phase === 'result' ? 'box-shadow 0.8s ease' : 'none',
                      // Responsive sizing
                    }}
                  />

                  {/* Inner circle (mask) */}
                  <div
                    className="absolute rounded-full flex flex-col items-center justify-center"
                    style={{
                      width: '140px',
                      height: '140px',
                      background: 'linear-gradient(160deg, #1e0c14, #2c1222, #1e0c14)',
                      boxShadow: 'inset 0 0 20px rgba(0,0,0,0.3)',
                    }}
                  >
                    {/* Percentage */}
                    <span
                      className="love-font text-3xl font-bold tabular-nums"
                      style={{
                        background: 'linear-gradient(135deg, #fb7185, #f9a8d4, #ef4444)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        backgroundClip: 'text',
                        animation: bounce ? 'compatBounce 0.6s cubic-bezier(0.68, -0.55, 0.27, 1.55)' : 'none',
                        filter: `drop-shadow(0 0 ${6 + glowIntensity * 12}px ${glowColor})`,
                      }}
                    >
                      {currentPct}%
                    </span>

                    {phase === 'calculating' && (
                      <span className="text-[9px] text-rose-300/30 love-font mt-0.5">
                        Analizando...
                      </span>
                    )}
                  </div>
                </div>

                {/* Result message */}
                {phase === 'result' && (
                  <div
                    className="text-center mb-4"
                    style={{ animation: 'compatFadeInUp 0.5s ease both' }}
                  >
                    <span
                      className="love-font text-lg font-semibold"
                      style={{
                        background: isSoulmate
                          ? 'linear-gradient(135deg, #ffd700, #ffaa00, #ffd700)'
                          : 'linear-gradient(135deg, #ff80ab, #ffd1dc, #ff4081)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        backgroundClip: 'text',
                        filter: isSoulmate ? 'drop-shadow(0 0 8px rgba(255,215,0,0.4))' : 'none',
                      }}
                    >
                      {getResultMessage(finalPct)}
                    </span>
                  </div>
                )}

                {/* Compatibility factors */}
                {showFactors && (
                  <div className="flex flex-wrap justify-center gap-2 mb-5">
                    {factors.map((factor, i) => (
                      <span
                        key={factor}
                        className="love-font text-[11px] px-3 py-1.5 rounded-full"
                        style={{
                          background: 'rgba(255,255,255,0.04)',
                          border: '1px solid rgba(255,23,68,0.12)',
                          color: 'rgba(255,180,200,0.7)',
                          animation: `compatFadeInUp 0.4s ease ${i * 0.1}s both`,
                        }}
                      >
                        {factor}
                      </span>
                    ))}
                  </div>
                )}

                {/* Recalculate button */}
                {phase === 'result' && (
                  <button
                    onClick={handleRecalculate}
                    className="love-font text-[10px] tracking-[0.15em] uppercase transition-all duration-300 hover:text-rose-300/50"
                    style={{ color: 'rgba(255,128,171,0.25)', animation: 'compatFadeIn 0.4s ease 0.5s both' }}
                  >
                    Recalcular
                  </button>
                )}
              </div>
            )}

            <style>{`
              @keyframes compatModalIn {
                from { opacity: 0; transform: scale(0.92) translateY(20px); }
                to { opacity: 1; transform: scale(1) translateY(0); }
              }
              @keyframes compatFadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
              }
              @keyframes compatFadeInUp {
                from { opacity: 0; transform: translateY(10px); }
                to { opacity: 1; transform: translateY(0); }
              }
              @keyframes compatBounce {
                0% { transform: scale(1); }
                30% { transform: scale(1.35); }
                50% { transform: scale(0.9); }
                70% { transform: scale(1.1); }
                100% { transform: scale(1); }
              }
              @keyframes compatSparkleFloat {
                0%, 100% {
                  opacity: 0.3;
                  transform: translate(-50%, -50%) rotate(var(--sparkle-angle, 0deg)) translateX(0px);
                }
                50% {
                  opacity: 1;
                  transform: translate(-50%, -50%) rotate(var(--sparkle-angle, 0deg)) translateX(var(--sparkle-dist, 80px));
                }
              }

              @media (min-width: 768px) {
                .compat-ring-outer {
                  width: 180px !important;
                  height: 180px !important;
                }
              }
            `}</style>
          </div>
        </div>
      )}
    </>
  );
}