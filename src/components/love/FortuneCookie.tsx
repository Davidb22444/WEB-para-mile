'use client';

import { useState, useCallback, useRef, useEffect } from 'react';

const FORTUNES: string[] = [
  "El amor que compartes durará más que las estrellas.",
  "Hoy es un buen día para decir 'te amo' una vez más.",
  "Tu corazón y el de Milena están conectados por hilos invisibles.",
  "Una sorpresa amorosa te espera antes del próximo atardecer.",
  "El destino sonríe a los que aman con el alma entera.",
  "Tu próxima cita será inolvidable.",
  "El amor verdadero no necesita palabras, se siente en el silencio.",
  "Alguien piensa en ti en este mismo instante con una sonrisa.",
  "Tu mejor capítulo de amor está por escribirse.",
  "Las almas gemelas no se buscan, se encuentran.",
  "Un abrazo sincero vale más que mil palabras.",
  "El universo conspira para unir a los corazones que se merecen.",
  "Tu sonrisa es la fortuna más grande de quien te ama.",
  "El amor es la respuesta, sin importar la pregunta.",
  "Cada amanecer contigo es un regalo del cielo.",
  "Los besos que das regresan multiplicados por diez.",
  "Tu pareja es la persona más afortunada del mundo.",
  "El amor no se mide en tiempo, se mide en intensidad.",
  "Hoy alguien descubrirá lo afortunado que es de tenerte.",
  "Los caminos del amor siempre llevan a casa.",
  "Tu corazón irradia una luz que enamora sin esfuerzo.",
  "El beso más dulce es el que llega inesperado.",
  "Juntos crean una magia que el mundo entero admira.",
  "Cada día a su lado es una nueva aventura hermosa.",
  "El amor que dan se multiplica y regresa a ustedes.",
];

type Phase = 'closed' | 'wobble' | 'cracking' | 'revealed';

function getRandomFortune(exclude?: string): string {
  let fortune: string;
  do {
    fortune = FORTUNES[Math.floor(Math.random() * FORTUNES.length)];
  } while (fortune === exclude && FORTUNES.length > 1);
  return fortune;
}

export function FortuneCookie() {
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<Phase>('closed');
  const [fortune, setFortune] = useState('');
  const [sparkles, setSparkles] = useState<{ id: number; x: number; y: number; delay: number; size: number; color: string }[]>([]);
  const sparkleIdRef = useRef(0);
  const fortuneRef = useRef('');

  const handleOpen = useCallback(() => {
    fortuneRef.current = getRandomFortune(fortuneRef.current);
    setFortune(fortuneRef.current);
    setPhase('wobble');
    setOpen(true);
  }, []);

  // Escape key to close
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); setPhase('closed'); } };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open]);

  const handleCrack = useCallback(() => {
    setPhase('cracking');
    // Generate sparkles
    const newSparkles = Array.from({ length: 6 }, (_, i) => ({
      id: sparkleIdRef.current++,
      x: (Math.random() - 0.5) * 200,
      y: (Math.random() - 0.5) * 160 - 20,
      delay: 0.4 + Math.random() * 0.5,
      size: 8 + Math.random() * 10,
      color: ['#ffd1dc', '#ff80ab', '#ffc1e3', '#d4a574', '#ffebc2'][i % 5],
    }));
    setSparkles(newSparkles);

    setTimeout(() => {
      setPhase('revealed');
    }, 800);
  }, []);

  const handleNewFortune = useCallback(() => {
    fortuneRef.current = getRandomFortune(fortuneRef.current);
    setFortune(fortuneRef.current);
    setSparkles([]);
    setPhase('closed');
    // Small delay then wobble again
    setTimeout(() => setPhase('wobble'), 50);
  }, []);

  const handleClose = useCallback(() => {
    setOpen(false);
    setPhase('closed');
    setSparkles([]);
  }, []);

  // Cleanup sparkles after they animate
  useEffect(() => {
    if (sparkles.length > 0) {
      const timer = setTimeout(() => setSparkles([]), 2500);
      return () => clearTimeout(timer);
    }
  }, [sparkles]);

  return (
    <>
      {/* Trigger button */}
      <button
        onClick={handleOpen}
        className="mt-1 inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-full transition-all duration-300 hover:scale-105 text-rose-400/30 hover:text-rose-300/60"
        style={{ border: '1px solid rgba(255,23,68,0.08)' }}
      >
        <span className="text-sm">🥠</span>
        <span className="text-[9px] md:text-[10px] tracking-widest uppercase love-font">
          Fortuna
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
              boxShadow: '0 0 60px rgba(255,23,68,0.1), 0 0 120px rgba(255,64,129,0.05)',
              animation: 'fortuneModalIn 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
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
            <div className="relative text-center mb-6">
              <span className="text-3xl block mb-2">🥠</span>
              <h3
                className="text-rose-200/80 text-base md:text-lg font-semibold love-font mb-1"
                style={{
                  background: 'linear-gradient(135deg, #ff80ab, #ffd1dc, #d4a574)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                Galleta de la Fortuna
              </h3>
              <p className="text-rose-200/35 text-[11px] love-font leading-relaxed">
                Rompe la galleta y descubre tu mensaje del amor
              </p>
            </div>

            {/* Cookie area */}
            <div className="relative flex items-center justify-center" style={{ minHeight: '200px' }}>
              {/* Sparkle particles */}
              {sparkles.map((s) => (
                <span
                  key={s.id}
                  className="absolute pointer-events-none"
                  style={{
                    left: '50%',
                    top: '50%',
                    fontSize: `${s.size}px`,
                    color: s.color,
                    animation: `fortuneSparkle 2s ease ${s.delay}s both`,
                    ['--fs-x' as string]: `${s.x}px`,
                    ['--fs-y' as string]: `${s.y}px`,
                  }}
                >
                  ✦
                </span>
              ))}

              {/* Cookie container */}
              <div
                className="relative flex items-center justify-center"
                style={{ width: '180px', height: '100px' }}
              >
                {/* Left half */}
                <div
                  className="absolute"
                  style={{
                    width: '90px',
                    height: '90px',
                    borderRadius: '90px 0 0 90px',
                    background: 'linear-gradient(135deg, #d4a574, #c4956a)',
                    boxShadow: 'inset -3px 0 8px rgba(0,0,0,0.15), -4px 4px 12px rgba(0,0,0,0.3)',
                    right: '50%',
                    transformOrigin: 'right center',
                    animation: phase === 'wobble'
                      ? 'cookieWobble 1.5s ease-in-out infinite'
                      : phase === 'cracking' || phase === 'revealed'
                        ? 'cookieLeftCrack 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) forwards'
                        : 'none',
                    zIndex: phase === 'revealed' ? 1 : 2,
                  }}
                >
                  {/* Cookie texture dots - left half */}
                  <div className="absolute" style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'rgba(180,120,60,0.3)', top: '20px', left: '18px' }} />
                  <div className="absolute" style={{ width: '5px', height: '5px', borderRadius: '50%', background: 'rgba(180,120,60,0.25)', top: '50px', left: '30px' }} />
                  <div className="absolute" style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'rgba(180,120,60,0.2)', top: '35px', left: '50px' }} />
                </div>

                {/* Right half */}
                <div
                  className="absolute"
                  style={{
                    width: '90px',
                    height: '90px',
                    borderRadius: '0 90px 90px 0',
                    background: 'linear-gradient(225deg, #d4a574, #c4956a)',
                    boxShadow: 'inset 3px 0 8px rgba(0,0,0,0.15), 4px 4px 12px rgba(0,0,0,0.3)',
                    left: '50%',
                    transformOrigin: 'left center',
                    animation: phase === 'wobble'
                      ? 'cookieWobble 1.5s ease-in-out infinite'
                      : phase === 'cracking' || phase === 'revealed'
                        ? 'cookieRightCrack 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) forwards'
                        : 'none',
                    zIndex: phase === 'revealed' ? 1 : 2,
                  }}
                >
                  {/* Cookie texture dots - right half */}
                  <div className="absolute" style={{ width: '5px', height: '5px', borderRadius: '50%', background: 'rgba(180,120,60,0.3)', top: '25px', right: '20px' }} />
                  <div className="absolute" style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'rgba(180,120,60,0.25)', top: '55px', right: '35px' }} />
                  <div className="absolute" style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'rgba(180,120,60,0.2)', top: '40px', right: '12px' }} />
                </div>

                {/* Center fold line (visible when closed/wobble) */}
                {(phase === 'closed' || phase === 'wobble') && (
                  <div
                    className="absolute"
                    style={{
                      width: '3px',
                      height: '70px',
                      left: '50%',
                      top: '50%',
                      transform: 'translate(-50%, -50%)',
                      background: 'linear-gradient(to bottom, transparent, rgba(139,90,43,0.3), transparent)',
                      borderRadius: '2px',
                    }}
                  />
                )}

                {/* Paper slip */}
                <div
                  className="absolute flex items-center justify-center"
                  style={{
                    width: '120px',
                    height: phase === 'revealed' ? '160px' : '0px',
                    left: '50%',
                    top: '50%',
                    transform: 'translate(-50%, -50%)',
                    background: 'linear-gradient(180deg, #fdf6e3, #f5e6c8)',
                    borderRadius: '4px',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.3), inset 0 0 10px rgba(139,90,43,0.05)',
                    zIndex: phase === 'revealed' ? 3 : 0,
                    animation: phase === 'revealed' ? 'paperSlideUp 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards' : 'none',
                    overflow: 'hidden',
                    transition: 'height 0.6s ease',
                  }}
                >
                  {/* Decorative top line */}
                  <div
                    className="absolute top-0 left-0 right-0"
                    style={{ height: '3px', background: 'linear-gradient(90deg, #d4a574, #e8c99b, #d4a574)' }}
                  />
                  {/* Fortune text */}
                  <p
                    className="px-4 py-3 text-center love-font text-[11px] md:text-xs leading-relaxed"
                    style={{
                      color: '#5c3d1e',
                      opacity: phase === 'revealed' ? 1 : 0,
                      animation: phase === 'revealed' ? 'fortuneTextFade 0.6s ease 0.5s both' : 'none',
                    }}
                  >
                    {fortune}
                  </p>
                  {/* Decorative bottom line */}
                  <div
                    className="absolute bottom-0 left-0 right-0"
                    style={{ height: '3px', background: 'linear-gradient(90deg, #d4a574, #e8c99b, #d4a574)' }}
                  />
                </div>
              </div>
            </div>

            {/* Action button */}
            <div className="mt-6 text-center">
              {phase === 'wobble' && (
                <button
                  onClick={handleCrack}
                  className="px-6 py-2.5 rounded-full text-xs tracking-widest uppercase love-font transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
                  style={{
                    background: 'linear-gradient(135deg, rgba(212,165,116,0.25), rgba(196,149,106,0.2))',
                    border: '1px solid rgba(212,165,116,0.35)',
                    color: '#d4a574',
                    boxShadow: '0 0 25px rgba(212,165,116,0.1)',
                    animation: 'buttonPulse 2s ease-in-out infinite',
                  }}
                >
                  Abrir galleta ✨
                </button>
              )}
              {phase === 'revealed' && (
                <button
                  onClick={handleNewFortune}
                  className="px-6 py-2.5 rounded-full text-xs tracking-widest uppercase love-font transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
                  style={{
                    background: 'linear-gradient(135deg, rgba(255,23,68,0.2), rgba(255,64,129,0.15))',
                    border: '1px solid rgba(255,23,68,0.3)',
                    color: '#ff80ab',
                    boxShadow: '0 0 25px rgba(255,23,68,0.1)',
                  }}
                >
                  Otra fortuna 🥠
                </button>
              )}
              {phase === 'cracking' && (
                <span
                  className="inline-block text-[11px] love-font tracking-wider"
                  style={{
                    color: 'rgba(212,165,116,0.5)',
                    animation: 'dotsFade 1s ease-in-out infinite',
                  }}
                >
                  Abriendo...
                </span>
              )}
            </div>

            <style>{`
              .love-font { font-family: 'Playfair Display', Georgia, serif; }

              @keyframes fortuneModalIn {
                from { opacity: 0; transform: scale(0.92) translateY(20px); }
                to { opacity: 1; transform: scale(1) translateY(0); }
              }

              @keyframes cookieWobble {
                0%, 100% { transform: rotate(0deg); }
                15% { transform: rotate(2deg) scale(1.02); }
                30% { transform: rotate(-2deg) scale(1.01); }
                45% { transform: rotate(1.5deg) scale(1.015); }
                60% { transform: rotate(-1deg) scale(1.005); }
                75% { transform: rotate(0.5deg); }
              }

              @keyframes cookieLeftCrack {
                0% { transform: rotate(0deg) scale(1); }
                40% { transform: rotate(-8deg) scale(1.05); }
                100% { transform: rotate(-30deg) scale(1.08) translateX(-12px); }
              }

              @keyframes cookieRightCrack {
                0% { transform: rotate(0deg) scale(1); }
                40% { transform: rotate(8deg) scale(1.05); }
                100% { transform: rotate(30deg) scale(1.08) translateX(12px); }
              }

              @keyframes paperSlideUp {
                0% { height: 0px; opacity: 0; transform: translate(-50%, -50%) translateY(20px); }
                50% { height: 160px; opacity: 0.5; transform: translate(-50%, -50%) translateY(5px); }
                100% { height: 160px; opacity: 1; transform: translate(-50%, -50%) translateY(0); }
              }

              @keyframes fortuneTextFade {
                from { opacity: 0; transform: translateY(8px); }
                to { opacity: 1; transform: translateY(0); }
              }

              @keyframes fortuneSparkle {
                0% { opacity: 0; transform: translate(-50%, -50%) translate(var(--fs-x, 0), var(--fs-y, 0)) scale(0); }
                20% { opacity: 1; transform: translate(-50%, -50%) translate(var(--fs-x, 0), var(--fs-y, 0)) scale(1.4); }
                100% { opacity: 0; transform: translate(-50%, -50%) translate(calc(var(--fs-x, 0) * 1.3), calc(var(--fs-y, 0) - 25px)) scale(0.1); }
              }

              @keyframes buttonPulse {
                0%, 100% { box-shadow: 0 0 25px rgba(212,165,116,0.1); }
                50% { box-shadow: 0 0 35px rgba(212,165,116,0.2), 0 0 15px rgba(212,165,116,0.1); }
              }

              @keyframes dotsFade {
                0%, 100% { opacity: 0.3; }
                50% { opacity: 0.7; }
              }
            `}</style>
          </div>
        </div>
      )}
    </>
  );
}