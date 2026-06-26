'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

interface SavedWish {
  text: string;
  date: string;
}

const STORAGE_KEY = 'love-wishes';

function loadWishes(): SavedWish[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveWishes(wishes: SavedWish[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(wishes));
  } catch {
    // localStorage might be full or unavailable
  }
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
}

export function WishUponStar() {
  const [open, setOpen] = useState(false);
  const [wish, setWish] = useState('');
  const [wishes, setWishes] = useState<SavedWish[]>([]);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [sentText, setSentText] = useState('');
  const [sparkles, setSparkles] = useState<{ id: number; x: number; y: number; delay: number; size: number }[]>([]);
  const sparkleIdRef = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Load wishes from localStorage via rAF to avoid synchronous setState in effect
    const id = requestAnimationFrame(() => {
      setWishes(loadWishes());
    });
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (open && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [open]);

  // Escape key to close
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open]);

  const generateSparkles = useCallback(() => {
    const newSparkles = Array.from({ length: 16 }, () => ({
      id: sparkleIdRef.current++,
      x: (Math.random() - 0.5) * 240,
      y: (Math.random() - 0.5) * 180,
      delay: Math.random() * 0.8,
      size: 10 + Math.random() * 14,
    }));
    setSparkles(newSparkles);
    setTimeout(() => setSparkles([]), 3500);
  }, []);

  const sendWish = useCallback(() => {
    const trimmed = wish.trim();
    if (!trimmed || sending) return;

    setSending(true);
    const newWish: SavedWish = { text: trimmed, date: new Date().toISOString() };

    setTimeout(() => {
      const updated = [newWish, ...wishes].slice(0, 20);
      setWishes(updated);
      saveWishes(updated);
      setSentText(trimmed);
      setSent(true);
      setSending(false);
      setWish('');
      generateSparkles();

      setTimeout(() => {
        setSent(false);
        setOpen(false);
      }, 3000);
    }, 600);
  }, [wish, wishes, sending, generateSparkles]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendWish();
    }
  }, [sendWish]);

  return (
    <>
      {/* Trigger button */}
      <button
        onClick={() => setOpen(true)}
        className="mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all duration-300 hover:scale-105 text-rose-400/30 hover:text-rose-300/60"
        style={{ border: '1px solid rgba(255,23,68,0.08)' }}
      >
        <span className="text-xs">✨</span>
        <span className="text-[9px] md:text-[10px] tracking-widest uppercase love-font">
          Deseo
        </span>
      </button>

      {/* Wish sent floating animation overlay */}
      {sent && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center pointer-events-none"
          style={{ animation: 'wishBgFade 3s ease both' }}
        >
          {/* Sparkle particles - each uses CSS custom properties for unique position */}
          {sparkles.map((s) => (
            <span
              key={s.id}
              className="absolute pointer-events-none"
              style={{
                left: '50%',
                top: '50%',
                fontSize: `${s.size}px`,
                color: s.id % 3 === 0 ? '#ff80ab' : s.id % 3 === 1 ? '#ffd1dc' : '#ffc1e3',
                animation: `sparkleBurst 2s ease ${s.delay}s both`,
                // CSS custom properties consumed by the animation
                ['--spark-x' as string]: `${s.x}px`,
                ['--spark-y' as string]: `${s.y}px`,
              }}
            >
              ✦
            </span>
          ))}
          {/* Floating wish text */}
          <div
            className="absolute text-center max-w-xs px-6"
            style={{
              animation: 'wishFloat 3s cubic-bezier(0.25, 0.46, 0.45, 0.94) both',
            }}
          >
            <p
              className="love-font text-lg md:text-xl leading-relaxed"
              style={{
                background: 'linear-gradient(135deg, #ff80ab, #ffd1dc, #ff4081, #ffc1e3)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                filter: 'drop-shadow(0 0 20px rgba(255,64,129,0.4))',
              }}
            >
              &ldquo;{sentText}&rdquo;
            </p>
            <p className="text-rose-300/40 text-[10px] tracking-[0.3em] uppercase mt-3 love-font">
              enviado al universo ✨
            </p>
          </div>
        </div>
      )}

      {/* Modal */}
      {open && !sent && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          onClick={() => setOpen(false)}
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <div
            className="relative max-w-sm w-full rounded-2xl p-6"
            onClick={(e) => e.stopPropagation()}
            style={{
              background: 'linear-gradient(160deg, #1e0c14, #2c1222, #1e0c14)',
              border: '1px solid rgba(255,23,68,0.15)',
              boxShadow: '0 0 60px rgba(255,23,68,0.1), 0 0 120px rgba(255,64,129,0.05)',
              animation: 'wishModalIn 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            {/* Starfield background effect */}
            <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none">
              {Array.from({ length: 30 }).map((_, i) => (
                <span
                  key={i}
                  className="absolute rounded-full"
                  style={{
                    width: `${1 + (i % 3)}px`,
                    height: `${1 + (i % 3)}px`,
                    left: `${(i * 37 + 13) % 100}%`,
                    top: `${(i * 53 + 7) % 100}%`,
                    background: 'rgba(255,200,220,0.4)',
                    animation: `twinkleStar ${2 + (i % 4)}s ease-in-out ${(i % 3) * 0.8}s infinite`,
                  }}
                />
              ))}
            </div>

            {/* Decorative corner stars */}
            <div className="absolute top-4 left-4 text-rose-500/10 text-lg" style={{ animation: 'softPulse 3s ease-in-out infinite' }}>✦</div>
            <div className="absolute top-4 right-4 text-rose-500/10 text-sm" style={{ animation: 'softPulse 3s ease-in-out infinite 1.2s' }}>✦</div>
            <div className="absolute bottom-4 right-4 text-rose-500/10 text-xs" style={{ animation: 'softPulse 3s ease-in-out infinite 0.6s' }}>✦</div>

            {/* Close button */}
            <button
              onClick={() => setOpen(false)}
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
              <span className="text-3xl block mb-2">⭐</span>
              <h3
                className="text-rose-200/80 text-base md:text-lg font-semibold love-font mb-1"
                style={{
                  background: 'linear-gradient(135deg, #ff80ab, #ffd1dc, #ff4081)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                Deseo de Estrella
              </h3>
              <p className="text-rose-200/35 text-[11px] love-font leading-relaxed">
                Escribe tu deseo para el amor de tu vida
              </p>
            </div>

            {/* Input */}
            <div className="relative mb-4">
              <input
                ref={inputRef}
                type="text"
                maxLength={150}
                value={wish}
                onChange={(e) => setWish(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Pide un deseo al universo..."
                className="w-full px-4 py-3 rounded-xl text-sm love-font outline-none transition-all duration-300 placeholder:italic"
                style={{
                  background: 'rgba(0,0,0,0.3)',
                  border: '1px solid rgba(255,23,68,0.1)',
                  color: 'rgba(255,241,242,0.9)',
                  caretColor: '#ff4081',
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = 'rgba(255,23,68,0.25)';
                  e.target.style.boxShadow = '0 0 15px rgba(255,23,68,0.08), inset 0 0 15px rgba(255,23,68,0.03)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'rgba(255,23,68,0.1)';
                  e.target.style.boxShadow = 'none';
                }}
              />
              <div className="flex justify-end mt-1.5">
                <span
                  className="text-[9px] tabular-nums"
                  style={{ color: wish.length > 130 ? 'rgba(255,64,129,0.5)' : 'rgba(255,128,171,0.2)' }}
                >
                  {wish.length}/150
                </span>
              </div>
            </div>

            {/* Send button */}
            <button
              onClick={sendWish}
              disabled={!wish.trim() || sending}
              className="w-full py-2.5 rounded-full text-xs tracking-widest uppercase love-font transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:scale-100"
              style={{
                background: wish.trim() && !sending
                  ? 'linear-gradient(135deg, rgba(255,23,68,0.25), rgba(255,64,129,0.2), rgba(255,128,171,0.15))'
                  : 'rgba(255,255,255,0.03)',
                border: wish.trim() && !sending
                  ? '1px solid rgba(255,23,68,0.35)'
                  : '1px solid rgba(255,23,68,0.08)',
                color: wish.trim() ? '#ff80ab' : 'rgba(255,128,171,0.3)',
                boxShadow: wish.trim() && !sending ? '0 0 25px rgba(255,23,68,0.12)' : 'none',
              }}
            >
              {sending ? (
                <span className="inline-flex items-center gap-2">
                  <span className="inline-block" style={{ animation: 'spinStar 1s linear infinite' }}>✨</span>
                  Enviando...
                </span>
              ) : (
                <span>Enviar deseo al universo ✨</span>
              )}
            </button>

            {/* Previous wishes */}
            {wishes.length > 0 && (
              <div className="mt-5">
                <div className="flex items-center gap-2 mb-2.5">
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent to-rose-400/10" />
                  <span className="text-rose-400/25 text-[9px] tracking-[0.25em] uppercase love-font">
                    Deseos previos ({wishes.length})
                  </span>
                  <div className="h-px flex-1 bg-gradient-to-l from-transparent to-rose-400/10" />
                </div>
                <div
                  className="space-y-1.5 max-h-32 overflow-y-auto pr-1"
                  style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                >
                  {wishes.map((w, i) => (
                    <div
                      key={w.date}
                      className="px-3 py-2 rounded-lg transition-all"
                      style={{
                        background: 'rgba(255,23,68,0.03)',
                        border: '1px solid rgba(255,23,68,0.06)',
                        animation: i === 0 ? 'wishSlideIn 0.4s ease both' : 'none',
                      }}
                    >
                      <p className="text-rose-200/40 text-[11px] love-font leading-relaxed truncate">
                        {w.text}
                      </p>
                      <p className="text-rose-400/15 text-[8px] mt-0.5 tracking-wider">
                        ⭐ {formatDate(w.date)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <style>{`
              @keyframes wishModalIn {
                from { opacity: 0; transform: scale(0.92) translateY(20px); }
                to { opacity: 1; transform: scale(1) translateY(0); }
              }
              @keyframes twinkleStar {
                0%, 100% { opacity: 0.1; }
                50% { opacity: 0.6; }
              }
              @keyframes softPulse {
                0%, 100% { opacity: 0.1; transform: scale(1); }
                50% { opacity: 0.35; transform: scale(1.2); }
              }
              @keyframes spinStar {
                from { transform: rotate(0deg); }
                to { transform: rotate(360deg); }
              }
              @keyframes wishSlideIn {
                from { opacity: 0; transform: translateY(-8px); }
                to { opacity: 1; transform: translateY(0); }
              }
              @keyframes wishFloat {
                0% { opacity: 0; transform: translateY(40px) scale(0.9); }
                15% { opacity: 1; transform: translateY(0) scale(1); }
                60% { opacity: 1; transform: translateY(-30px) scale(1); }
                100% { opacity: 0; transform: translateY(-80px) scale(1.05); }
              }
              @keyframes sparkleBurst {
                0% { opacity: 0; transform: translate(-50%, -50%) translate(var(--spark-x, 0), var(--spark-y, 0)) scale(0); }
                25% { opacity: 1; transform: translate(-50%, -50%) translate(var(--spark-x, 0), var(--spark-y, 0)) scale(1.3); }
                100% { opacity: 0; transform: translate(-50%, -50%) translate(var(--spark-x, 0), calc(var(--spark-y, 0) - 30px)) scale(0.2); }
              }
              @keyframes wishBgFade {
                0% { background: rgba(30,12,20,0); }
                15% { background: rgba(30,12,20,0.4); }
                60% { background: rgba(30,12,20,0.4); }
                100% { background: rgba(30,12,20,0); }
              }
              .love-font { font-family: 'Playfair Display', Georgia, serif; }
            `}</style>
          </div>
        </div>
      )}

      {/* Global keyframes for floating overlay (always available when sent) */}
      {sent && (
        <style>{`
          @keyframes wishFloat {
            0% { opacity: 0; transform: translateY(40px) scale(0.9); }
            15% { opacity: 1; transform: translateY(0) scale(1); }
            60% { opacity: 1; transform: translateY(-30px) scale(1); }
            100% { opacity: 0; transform: translateY(-80px) scale(1.05); }
          }
          @keyframes sparkleBurst {
            0% { opacity: 0; transform: translate(-50%, -50%) translate(var(--spark-x, 0), var(--spark-y, 0)) scale(0); }
            25% { opacity: 1; transform: translate(-50%, -50%) translate(var(--spark-x, 0), var(--spark-y, 0)) scale(1.3); }
            100% { opacity: 0; transform: translate(-50%, -50%) translate(var(--spark-x, 0), calc(var(--spark-y, 0) - 30px)) scale(0.2); }
          }
          @keyframes wishBgFade {
            0% { background: rgba(30,12,20,0); }
            15% { background: rgba(30,12,20,0.4); }
            60% { background: rgba(30,12,20,0.4); }
            100% { background: rgba(30,12,20,0); }
          }
        `}</style>
      )}
    </>
  );
}