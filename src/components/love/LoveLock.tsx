'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

/* ═══════════════════════════════════════════
   Types
   ═══════════════════════════════════════════ */
interface LockData {
  name1: string;
  name2: string;
  locked: boolean;
  date: string;
}

const STORAGE_KEY = 'loveLock';

function loadLock(): LockData | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveLock(data: LockData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // localStorage unavailable
  }
}

/* ═══════════════════════════════════════════
   SVG Lock Sub-component
   ═══════════════════════════════════════════ */
function PadlockSVG({
  isLocked,
  isAnimating,
  showHeart,
  showGlow,
}: {
  isLocked: boolean;
  isAnimating: boolean;
  showHeart: boolean;
  showGlow: boolean;
}) {
  const shackleRotation = isLocked || isAnimating ? 0 : -28;

  return (
    <div className="relative inline-block">
      {/* Glow pulse behind the lock */}
      {showGlow && (
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(255,215,0,0.25) 0%, rgba(255,23,68,0.15) 40%, transparent 70%)',
            animation: 'lockGlowPulse 2s ease-in-out infinite',
            transform: 'scale(1.8)',
          }}
        />
      )}

      <svg
        viewBox="0 0 120 150"
        width="140"
        height="175"
        style={{
          filter: showGlow ? 'drop-shadow(0 0 18px rgba(255,215,0,0.3))' : 'drop-shadow(0 4px 12px rgba(0,0,0,0.4))',
          transition: 'filter 0.6s ease',
        }}
      >
        <defs>
          {/* Lock body metallic gradient */}
          <linearGradient id="lockBodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#b8860b" />
            <stop offset="25%" stopColor="#daa520" />
            <stop offset="50%" stopColor="#ffd700" />
            <stop offset="75%" stopColor="#daa520" />
            <stop offset="100%" stopColor="#b8860b" />
          </linearGradient>

          {/* Shackle metallic gradient */}
          <linearGradient id="shackleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#a0a0a0" />
            <stop offset="30%" stopColor="#d4d4d4" />
            <stop offset="50%" stopColor="#e8e8e8" />
            <stop offset="70%" stopColor="#d4d4d4" />
            <stop offset="100%" stopColor="#a0a0a0" />
          </linearGradient>

          {/* Lock body border gradient (rose-gold) */}
          <linearGradient id="lockBorderGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8b4513" />
            <stop offset="50%" stopColor="#cd853f" />
            <stop offset="100%" stopColor="#8b4513" />
          </linearGradient>

          {/* Inner shadow overlay for depth */}
          <radialGradient id="lockInnerShadow" cx="50%" cy="30%" r="60%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.15)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.2)" />
          </radialGradient>

          {/* Keyhole gradient */}
          <radialGradient id="keyholeGrad" cx="50%" cy="40%" r="50%">
            <stop offset="0%" stopColor="#1a1a1a" />
            <stop offset="100%" stopColor="#333" />
          </radialGradient>
        </defs>

        {/* Shackle (U-shape) - pivots from left connection point */}
        <g
          style={{
            transformOrigin: '35px 72px',
            transform: `rotate(${shackleRotation}deg)`,
            transition: isAnimating ? 'transform 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)' : 'transform 0.4s ease',
          }}
        >
          {/* Shackle shadow */}
          <path
            d="M 35 72 L 35 30 C 35 12 60 2 60 2 C 60 2 85 12 85 30 L 85 72"
            stroke="rgba(0,0,0,0.3)"
            strokeWidth="11"
            fill="none"
            strokeLinecap="round"
            style={{ transform: 'translate(2px, 2px)' }}
          />
          {/* Shackle main */}
          <path
            d="M 35 72 L 35 30 C 35 12 60 2 60 2 C 60 2 85 12 85 30 L 85 72"
            stroke="url(#shackleGrad)"
            strokeWidth="9"
            fill="none"
            strokeLinecap="round"
          />
          {/* Shackle highlight */}
          <path
            d="M 40 70 L 40 32 C 40 18 60 8 60 8"
            stroke="rgba(255,255,255,0.25)"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
          />
        </g>

        {/* Lock body shadow */}
        <rect
          x="18" y="68"
          width="86" height="68"
          rx="10"
          fill="rgba(0,0,0,0.3)"
          style={{ transform: 'translate(2px, 3px)' }}
        />

        {/* Lock body main */}
        <rect
          x="18" y="68"
          width="86" height="68"
          rx="10"
          fill="url(#lockBodyGrad)"
          stroke="url(#lockBorderGrad)"
          strokeWidth="2"
        />

        {/* Lock body inner depth overlay */}
        <rect
          x="18" y="68"
          width="86" height="68"
          rx="10"
          fill="url(#lockInnerShadow)"
        />

        {/* Subtle top highlight on lock body */}
        <rect
          x="22" y="70"
          width="78" height="16"
          rx="8"
          fill="rgba(255,255,255,0.08)"
        />

        {/* Content inside lock body */}
        {showHeart ? (
          /* Heart inside the lock */
          <g
            style={{
              animation: 'lockHeartAppear 0.6s ease 0.2s both',
            }}
          >
            <path
              d="M 60 115
                 C 60 115 40 102 36 92
                 C 32 82 38 76 46 78
                 C 52 79 57 84 60 90
                 C 63 84 68 79 74 78
                 C 82 76 88 82 84 92
                 C 80 102 60 115 60 115 Z"
              fill="#ff1744"
              opacity="0.9"
            />
            <path
              d="M 60 115
                 C 60 115 40 102 36 92
                 C 32 82 38 76 46 78
                 C 52 79 57 84 60 90
                 C 63 84 68 79 74 78
                 C 82 76 88 82 84 92
                 C 80 102 60 115 60 115 Z"
              fill="url(#heartShineGrad)"
              opacity="0.3"
            />
            <defs>
              <linearGradient id="heartShineGrad" x1="30%" y1="0%" x2="70%" y2="100%">
                <stop offset="0%" stopColor="#fff" />
                <stop offset="100%" stopColor="transparent" />
              </linearGradient>
            </defs>
          </g>
        ) : (
          /* Keyhole */
          <g opacity="0.85">
            <circle
              cx="60" cy="96"
              r="8"
              fill="url(#keyholeGrad)"
              stroke="rgba(0,0,0,0.3)"
              strokeWidth="1"
            />
            <path
              d="M 55 99 L 60 110 L 65 99"
              fill="url(#keyholeGrad)"
              stroke="rgba(0,0,0,0.2)"
              strokeWidth="0.5"
            />
            {/* Keyhole highlight */}
            <circle
              cx="58" cy="94"
              r="3"
              fill="rgba(255,255,255,0.1)"
            />
          </g>
        )}
      </svg>
    </div>
  );
}

/* ═══════════════════════════════════════════
   LoveLock Component
   ═══════════════════════════════════════════ */
export function LoveLock() {
  const [open, setOpen] = useState(false);
  const [name1, setName1] = useState('');
  const [name2] = useState('Milena');
  const [isLocked, setIsLocked] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [showHeart, setShowHeart] = useState(false);
  const [showGlow, setShowGlow] = useState(false);
  const [showNames, setShowNames] = useState(false);
  const [showMessage, setShowMessage] = useState(false);
  const [confirmUnlock, setConfirmUnlock] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load saved state on mount
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const saved = loadLock();
      if (saved) {
        setName1(saved.name1);
        if (saved.locked) {
          setIsLocked(true);
          setShowHeart(true);
          setShowGlow(true);
          setShowNames(true);
          setShowMessage(true);
        }
      }
    });
    return () => cancelAnimationFrame(id);
  }, []);

  // Focus input when modal opens and not locked
  useEffect(() => {
    if (open && !isLocked && !isAnimating && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [open, isLocked, isAnimating]);

  // Escape key to close
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setConfirmUnlock(false);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open]);

  const handleLock = useCallback(() => {
    const trimmed = name1.trim();
    if (!trimmed || isAnimating) return;

    setIsAnimating(true);

    // Step 1: Start shackle close animation (via isAnimating -> triggers rotation to 0)
    // Already triggered by state change above

    // Step 2: After shackle closes, show heart
    setTimeout(() => {
      setShowHeart(true);
    }, 900);

    // Step 3: After heart appears, show names
    setTimeout(() => {
      setShowNames(true);
      setIsAnimating(false);
      setIsLocked(true);
    }, 1500);

    // Step 4: Show glow and message
    setTimeout(() => {
      setShowGlow(true);
    }, 1600);

    setTimeout(() => {
      setShowMessage(true);
      // Save to localStorage
      saveLock({
        name1: trimmed,
        name2,
        locked: true,
        date: new Date().toISOString(),
      });
    }, 1900);
  }, [name1, name2, isAnimating]);

  const handleUnlock = useCallback(() => {
    if (!confirmUnlock) {
      setConfirmUnlock(true);
      return;
    }

    // Perform unlock
    setIsLocked(false);
    setShowHeart(false);
    setShowGlow(false);
    setShowNames(false);
    setShowMessage(false);
    setConfirmUnlock(false);

    // Clear localStorage
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, [confirmUnlock]);

  const handleClose = useCallback(() => {
    if (isAnimating) return;
    setOpen(false);
    setConfirmUnlock(false);
  }, [isAnimating]);

  const handleBackdropClick = useCallback(() => {
    if (isAnimating) return;
    handleClose();
  }, [handleClose, isAnimating]);

  return (
    <>
      {/* Trigger button */}
      <button
        onClick={() => setOpen(true)}
        className="mt-1 inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-full transition-all duration-300 hover:scale-105 text-rose-400/30 hover:text-rose-300/60"
        style={{ border: '1px solid rgba(255,23,68,0.08)' }}
        aria-label="Candado de amor"
      >
        <span className="text-xs">🔒</span>
        <span className="text-[9px] md:text-[10px] tracking-widest uppercase love-font">
          Candado
        </span>
      </button>

      {/* Modal */}
      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          onClick={handleBackdropClick}
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

          <div
            className="relative max-w-sm w-full rounded-2xl p-6 md:p-8 text-center"
            onClick={(e) => e.stopPropagation()}
            style={{
              background: 'linear-gradient(160deg, #1e0c14, #2c1222, #1e0c14)',
              border: '1px solid rgba(255,23,68,0.15)',
              boxShadow: '0 0 60px rgba(255,23,68,0.1), 0 0 120px rgba(255,64,129,0.05)',
              animation: 'lockModalIn 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            {/* Decorative corner hearts */}
            <div className="absolute top-4 left-4 text-rose-500/10 text-xl" style={{ animation: 'softPulse 3s ease-in-out infinite' }}>♥</div>
            <div className="absolute top-4 right-4 text-rose-500/10 text-xl" style={{ animation: 'softPulse 3s ease-in-out infinite 1.2s' }}>♥</div>
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-rose-500/10 text-sm" style={{ animation: 'softPulse 3s ease-in-out infinite 0.6s' }}>♥</div>

            {/* Close button */}
            {!isAnimating && (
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
            )}

            {/* Title */}
            <h3
              className="text-rose-200/80 text-base md:text-lg font-semibold love-font mb-1"
              style={{
                background: 'linear-gradient(135deg, #ff80ab, #ffd1dc, #ff4081)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              Candado de Amor
            </h3>
            <p className="text-rose-200/35 text-[11px] love-font mb-5 leading-relaxed">
              Cierra tu amor con llave para siempre
            </p>

            {/* SVG Lock */}
            <div className="flex justify-center mb-5">
              <PadlockSVG
                isLocked={isLocked}
                isAnimating={isAnimating}
                showHeart={showHeart}
                showGlow={showGlow}
              />
            </div>

            {/* Names engraved (after locking) */}
            {showNames && (
              <div
                className="mb-3"
                style={{ animation: 'lockNamesFadeIn 0.8s ease both' }}
              >
                <p
                  className="love-font text-sm md:text-base italic tracking-wide"
                  style={{
                    background: 'linear-gradient(135deg, #ffd700, #ffec8b, #daa520)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                    textShadow: 'none',
                  }}
                >
                  {name1} & Milena
                </p>
              </div>
            )}

            {/* Locked forever message */}
            {showMessage && (
              <div
                className="mb-4"
                style={{ animation: 'lockMsgFadeIn 0.6s ease both' }}
              >
                <div className="flex items-center justify-center gap-2 mb-2">
                  <div className="h-px w-10 bg-gradient-to-r from-transparent to-rose-400/25" />
                  <span className="text-rose-400/30 text-[9px] tracking-[0.25em] uppercase love-font">
                    bloqueado para siempre
                  </span>
                  <div className="h-px w-10 bg-gradient-to-l from-transparent to-rose-400/25" />
                </div>
                <p className="text-rose-300/40 text-[10px] love-font italic">
                  ♥ Un amor que nunca se abrirá ♥
                </p>
              </div>
            )}

            {/* Input section (before locking) */}
            {!isLocked && !isAnimating && (
              <div style={{ animation: 'lockInputFadeIn 0.4s ease 0.2s both' }}>
                {/* Name input */}
                <div className="mb-3">
                  <label className="block text-rose-300/40 text-[9px] tracking-[0.2em] uppercase love-font mb-1.5 text-left">
                    Tu nombre
                  </label>
                  <input
                    ref={inputRef}
                    type="text"
                    maxLength={30}
                    value={name1}
                    onChange={(e) => setName1(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleLock();
                    }}
                    placeholder="Escribe tu nombre..."
                    className="w-full px-4 py-2.5 rounded-xl text-sm love-font outline-none transition-all duration-300"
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
                </div>

                {/* Milena name display */}
                <div className="mb-4">
                  <label className="block text-rose-300/40 text-[9px] tracking-[0.2em] uppercase love-font mb-1.5 text-left">
                    Tu amor
                  </label>
                  <div
                    className="w-full px-4 py-2.5 rounded-xl text-sm love-font"
                    style={{
                      background: 'rgba(0,0,0,0.2)',
                      border: '1px solid rgba(255,23,68,0.15)',
                      color: '#ff80ab',
                    }}
                  >
                    Milena
                  </div>
                </div>

                {/* Lock button */}
                <button
                  onClick={handleLock}
                  disabled={!name1.trim()}
                  className="w-full py-2.5 rounded-full text-xs tracking-widest uppercase love-font transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:scale-100"
                  style={{
                    background: name1.trim()
                      ? 'linear-gradient(135deg, rgba(255,23,68,0.25), rgba(255,64,129,0.2), rgba(255,128,171,0.15))'
                      : 'rgba(255,255,255,0.03)',
                    border: name1.trim()
                      ? '1px solid rgba(255,23,68,0.35)'
                      : '1px solid rgba(255,23,68,0.08)',
                    color: name1.trim() ? '#ff80ab' : 'rgba(255,128,171,0.3)',
                    boxShadow: name1.trim() ? '0 0 25px rgba(255,23,68,0.12)' : 'none',
                  }}
                >
                  Cerrar con llave ♥
                </button>
              </div>
            )}

            {/* Animation in progress */}
            {isAnimating && (
              <div style={{ animation: 'lockInputFadeIn 0.3s ease both' }}>
                <p className="text-rose-300/50 text-xs love-font tracking-wider">
                  Cerrando el candado...
                </p>
              </div>
            )}

            {/* Unlock button (after locked) */}
            {isLocked && !isAnimating && (
              <div style={{ animation: 'lockInputFadeIn 0.4s ease 0.3s both' }}>
                {!confirmUnlock ? (
                  <button
                    onClick={handleUnlock}
                    className="px-5 py-2 rounded-full text-[10px] tracking-wider uppercase transition-all duration-300 hover:scale-105 love-font"
                    style={{
                      border: '1px solid rgba(255,255,255,0.06)',
                      color: 'rgba(255,255,255,0.25)',
                    }}
                  >
                    Desbloquear
                  </button>
                ) : (
                  <div className="space-y-2">
                    <p className="text-rose-300/50 text-[11px] love-font italic">
                      ¿Seguro que quieres desbloquear? Tu amor se perderá...
                    </p>
                    <div className="flex gap-2 justify-center">
                      <button
                        onClick={() => setConfirmUnlock(false)}
                        className="px-4 py-1.5 rounded-full text-[10px] tracking-wider uppercase transition-all duration-300 hover:scale-105 love-font"
                        style={{
                          border: '1px solid rgba(255,255,255,0.1)',
                          color: 'rgba(255,255,255,0.5)',
                        }}
                      >
                        No, mantener
                      </button>
                      <button
                        onClick={handleUnlock}
                        className="px-4 py-1.5 rounded-full text-[10px] tracking-wider uppercase transition-all duration-300 hover:scale-105 love-font"
                        style={{
                          background: 'rgba(255,23,68,0.15)',
                          border: '1px solid rgba(255,23,68,0.3)',
                          color: '#ff6b81',
                        }}
                      >
                        Sí, desbloquear
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            <style>{`
              @keyframes lockModalIn {
                from { opacity: 0; transform: scale(0.92) translateY(20px); }
                to { opacity: 1; transform: scale(1) translateY(0); }
              }
              @keyframes softPulse {
                0%, 100% { opacity: 0.1; transform: scale(1); }
                50% { opacity: 0.35; transform: scale(1.2); }
              }
              @keyframes lockGlowPulse {
                0%, 100% { opacity: 0.4; transform: scale(1.8); }
                50% { opacity: 0.8; transform: scale(2.1); }
              }
              @keyframes lockHeartAppear {
                from { opacity: 0; transform: scale(0.3); }
                50% { opacity: 1; transform: scale(1.2); }
                to { opacity: 1; transform: scale(1); }
              }
              @keyframes lockNamesFadeIn {
                from { opacity: 0; transform: translateY(8px); }
                to { opacity: 1; transform: translateY(0); }
              }
              @keyframes lockMsgFadeIn {
                from { opacity: 0; transform: translateY(6px); }
                to { opacity: 1; transform: translateY(0); }
              }
              @keyframes lockInputFadeIn {
                from { opacity: 0; transform: translateY(10px); }
                to { opacity: 1; transform: translateY(0); }
              }
              .love-font { font-family: 'Playfair Display', Georgia, serif; }
            `}</style>
          </div>
        </div>
      )}

      <style jsx global>{`.love-font { font-family: 'Playfair Display', Georgia, serif; }`}</style>
    </>
  );
}