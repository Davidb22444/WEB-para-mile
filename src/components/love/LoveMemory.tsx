'use client';

import { useState, useCallback, useEffect, useRef } from 'react';

/* ═══════════════════════════════════════════
   Constants
   ═══════════════════════════════════════════ */
const ALL_EMOJIS = ['💝', '🌹', '💘', '🥂', '✨', '🌙', '💎', '💐', '🦋'];

interface Card {
  id: number;
  emoji: string;
  flipped: boolean;
  matched: boolean;
}

const STORAGE_KEY = 'loveMemoryBest';

function loadBest(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? parseInt(raw, 10) : 0;
  } catch {
    return 0;
  }
}

function saveBest(moves: number) {
  try {
    localStorage.setItem(STORAGE_KEY, String(moves));
  } catch {
    // ignore
  }
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function createCards(pairCount: number): Card[] {
  const emojis = shuffle(ALL_EMOJIS).slice(0, pairCount);
  const pairs = [...emojis, ...emojis];
  const shuffled = shuffle(pairs);
  return shuffled.map((emoji, i) => ({
    id: i,
    emoji,
    flipped: false,
    matched: false,
  }));
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function isMobileWidth(): boolean {
  return typeof window !== 'undefined' && window.innerWidth < 640;
}

/* ═══════════════════════════════════════════
   Confetti Burst
   ═══════════════════════════════════════════ */
function ConfettiBurst() {
  const confetti = [
    '💝', '🌹', '💕', '✨', '🦋', '💫', '💝', '🌹',
    '💘', '🌟', '🎀', '💝', '🌹', '💫', '✨', '🦋',
    '💕', '💘', '🌟', '💝', '✨', '🎀', '🌹', '💫',
  ];

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {confetti.map((emoji, i) => {
        const left = Math.random() * 100;
        const delay = Math.random() * 1.5;
        const duration = 2 + Math.random() * 2;
        const size = 14 + Math.random() * 14;
        return (
          <span
            key={i}
            className="absolute"
            style={{
              left: `${left}%`,
              top: '-20px',
              fontSize: `${size}px`,
              animation: `confettiFall ${duration}s ease-in ${delay}s both`,
            }}
          >
            {emoji}
          </span>
        );
      })}
    </div>
  );
}

/* ═══════════════════════════════════════════
   Single Card Component
   ═══════════════════════════════════════════ */
function MemoryCard({
  card,
  onClick,
}: {
  card: Card;
  onClick: (id: number) => void;
}) {
  const isFlipped = card.flipped || card.matched;

  return (
    <button
      onClick={() => onClick(card.id)}
      className="relative cursor-pointer select-none"
      style={{
        perspective: '800px',
        width: '100%',
        aspectRatio: '3 / 4',
      }}
      aria-label={isFlipped ? card.emoji : 'Carta oculta'}
    >
      <div
        className="w-full h-full relative"
        style={{
          transformStyle: 'preserve-3d',
          transition: 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
          transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
        }}
      >
        {/* ── Back face ── */}
        <div
          className="absolute inset-0 rounded-xl flex items-center justify-center overflow-hidden"
          style={{
            backfaceVisibility: 'hidden',
            background:
              'linear-gradient(145deg, #2a0e1a, #1a0812, #2a0e1a)',
            border: '1px solid rgba(255,23,68,0.12)',
            boxShadow:
              '0 2px 12px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,23,68,0.05)',
          }}
        >
          {/* Subtle rose dot pattern */}
          <div
            className="absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage: `
                radial-gradient(circle at 20% 30%, #ff1744 1px, transparent 1px),
                radial-gradient(circle at 70% 60%, #ff1744 1px, transparent 1px),
                radial-gradient(circle at 50% 80%, #ff1744 1px, transparent 1px),
                radial-gradient(circle at 30% 70%, #ff1744 0.5px, transparent 0.5px),
                radial-gradient(circle at 80% 20%, #ff1744 0.5px, transparent 0.5px)
              `,
              backgroundSize:
                '28px 28px, 32px 32px, 24px 24px, 20px 20px, 36px 36px',
            }}
          />
          {/* Center heart symbol */}
          <span className="text-rose-500/20 text-xl select-none">♥</span>
        </div>

        {/* ── Front face ── */}
        <div
          className="absolute inset-0 rounded-xl flex items-center justify-center overflow-hidden"
          style={{
            backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
            background:
              'linear-gradient(160deg, rgba(30,12,20,0.95), rgba(44,18,34,0.95), rgba(30,12,20,0.95))',
            border: card.matched
              ? '1px solid rgba(255,215,0,0.4)'
              : '1px solid rgba(255,23,68,0.2)',
            boxShadow: card.matched
              ? '0 0 20px rgba(255,215,0,0.15), 0 0 40px rgba(255,215,0,0.05), inset 0 0 20px rgba(255,215,0,0.03)'
              : '0 2px 12px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,23,68,0.05)',
            animation: card.matched ? 'matchGlow 2s ease-in-out infinite' : 'none',
          }}
        >
          <span
            className="text-2xl sm:text-3xl md:text-4xl select-none"
            style={{
              filter: card.matched
                ? 'drop-shadow(0 0 8px rgba(255,215,0,0.3))'
                : 'none',
              transition: 'filter 0.4s ease',
            }}
          >
            {card.emoji}
          </span>
        </div>
      </div>
    </button>
  );
}

/* ═══════════════════════════════════════════
   LoveMemory Component
   ═══════════════════════════════════════════ */
export function LoveMemory() {
  const [open, setOpen] = useState(false);
  const [pairCount, setPairCount] = useState(8);
  const [cards, setCards] = useState<Card[]>([]);
  const [flippedIds, setFlippedIds] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matchedPairs, setMatchedPairs] = useState(0);
  const [timer, setTimer] = useState(0);
  const [gameActive, setGameActive] = useState(false);
  const [won, setWon] = useState(false);
  const [bestScore, setBestScore] = useState(0);
  const [isChecking, setIsChecking] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const movesRef = useRef(0);
  const pairCountRef = useRef(8);

  const initGame = useCallback((pairs: number) => {
    setCards(createCards(pairs));
    setFlippedIds([]);
    setMoves(0);
    setMatchedPairs(0);
    setTimer(0);
    setGameActive(false);
    setWon(false);
    setIsChecking(false);
    movesRef.current = 0;
    pairCountRef.current = pairs;
    setPairCount(pairs);
  }, []);

  const resetGame = useCallback(() => {
    initGame(pairCountRef.current);
  }, [initGame]);

  // Load best score on mount
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setBestScore(loadBest());
    });
    return () => cancelAnimationFrame(id);
  }, []);

  // Timer
  useEffect(() => {
    if (gameActive && !won) {
      timerRef.current = setInterval(() => {
        setTimer((t) => t + 1);
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameActive, won]);

  // Escape key
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        resetGame();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, resetGame]);

  const handleOpen = useCallback(() => {
    const pairs = isMobileWidth() ? 6 : 8;
    setBestScore(loadBest());
    initGame(pairs);
    setOpen(true);
  }, [initGame]);

  const handleBackdropClick = useCallback(() => {
    setOpen(false);
    resetGame();
  }, [resetGame]);

  const handleClose = useCallback(() => {
    setOpen(false);
    resetGame();
  }, [resetGame]);

  const handleCardClick = useCallback(
    (id: number) => {
      if (isChecking) return;
      if (won) return;

      const card = cards.find((c) => c.id === id);
      if (!card || card.flipped || card.matched) return;
      if (flippedIds.includes(id)) return;

      // Start timer on first flip
      if (!gameActive) setGameActive(true);

      // Flip the card
      const newCards = cards.map((c) =>
        c.id === id ? { ...c, flipped: true } : c
      );
      setCards(newCards);

      const newFlipped = [...flippedIds, id];
      setFlippedIds(newFlipped);

      if (newFlipped.length === 2) {
        const newMoveCount = moves + 1;
        setMoves(newMoveCount);
        movesRef.current = newMoveCount;

        const [firstId, secondId] = newFlipped;
        const first = newCards.find((c) => c.id === firstId)!;
        const second = newCards.find((c) => c.id === secondId)!;

        if (first.emoji === second.emoji) {
          // Match found
          setIsChecking(true);
          setTimeout(() => {
            setCards((prev) =>
              prev.map((c) =>
                c.id === firstId || c.id === secondId
                  ? { ...c, matched: true }
                  : c
              )
            );
            setMatchedPairs((prev) => {
              const newCount = prev + 1;
              if (newCount === pairCountRef.current) {
                setWon(true);
                setGameActive(false);
                // Check and update best score
                const currentBest = loadBest();
                if (currentBest === 0 || movesRef.current < currentBest) {
                  saveBest(movesRef.current);
                  setBestScore(movesRef.current);
                } else {
                  setBestScore(currentBest);
                }
              }
              return newCount;
            });
            setFlippedIds([]);
            setIsChecking(false);
          }, 400);
        } else {
          // No match — flip back after 0.8s
          setIsChecking(true);
          setTimeout(() => {
            setCards((prev) =>
              prev.map((c) =>
                c.id === firstId || c.id === secondId
                  ? { ...c, flipped: false }
                  : c
              )
            );
            setFlippedIds([]);
            setIsChecking(false);
          }, 800);
        }
      }
    },
    [cards, flippedIds, isChecking, won, gameActive, moves]
  );

  const handlePlayAgain = useCallback(() => {
    const pairs = isMobileWidth() ? 6 : 8;
    setBestScore(loadBest());
    initGame(pairs);
  }, [initGame]);

  /* ═══════════════════════════════════════════
     Win Screen
     ═══════════════════════════════════════════ */
  if (open && won) {
    const isNewRecord = bestScore === 0 || moves < bestScore;

    return (
      <div
        className="fixed inset-0 z-[100] flex items-center justify-center p-4"
        onClick={handleClose}
      >
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

        <div
          className="relative max-w-sm w-full rounded-2xl p-6 md:p-8 text-center overflow-hidden"
          onClick={(e) => e.stopPropagation()}
          style={{
            background:
              'linear-gradient(160deg, #1e0c14, #2c1222, #1e0c14)',
            border: '1px solid rgba(255,215,0,0.2)',
            boxShadow:
              '0 0 80px rgba(255,215,0,0.1), 0 0 120px rgba(255,23,68,0.05)',
            animation:
              'memoryModalIn 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <ConfettiBurst />

          {/* Decorative hearts */}
          <div
            className="absolute top-4 left-4 text-rose-500/10 text-xl"
            style={{ animation: 'softPulse 3s ease-in-out infinite' }}
          >
            ♥
          </div>
          <div
            className="absolute top-4 right-4 text-rose-500/10 text-xl"
            style={{
              animation: 'softPulse 3s ease-in-out infinite 1.2s',
            }}
          >
            ♥
          </div>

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

          <div
            style={{
              animation:
                'winBounce 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) both',
            }}
          >
            <span className="text-5xl block mb-3">🎉</span>
            <h3
              className="text-2xl font-bold love-font mb-2"
              style={{
                background:
                  'linear-gradient(135deg, #ffd700, #ffec8b, #ffd700)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              ¡Felicidades!
            </h3>
          </div>

          <p
            className="text-rose-200/40 text-xs love-font mb-5 leading-relaxed"
            style={{ animation: 'memoryFadeIn 0.6s ease 0.3s both' }}
          >
            ¡Encontraste todos los pares de amor!
          </p>

          {/* Stats */}
          <div
            className="grid grid-cols-2 gap-3 mb-5"
            style={{ animation: 'memoryFadeIn 0.6s ease 0.5s both' }}
          >
            <div
              className="rounded-xl p-3"
              style={{
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid rgba(255,23,68,0.1)',
              }}
            >
              <p className="text-rose-400/30 text-[9px] tracking-[0.2em] uppercase love-font mb-1">
                Movimientos
              </p>
              <p
                className="text-xl font-bold love-font"
                style={{
                  background:
                    'linear-gradient(135deg, #ff80ab, #ffd1dc)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                {moves}
              </p>
            </div>
            <div
              className="rounded-xl p-3"
              style={{
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid rgba(255,23,68,0.1)',
              }}
            >
              <p className="text-rose-400/30 text-[9px] tracking-[0.2em] uppercase love-font mb-1">
                Tiempo
              </p>
              <p
                className="text-xl font-bold love-font"
                style={{
                  background:
                    'linear-gradient(135deg, #ff80ab, #ffd1dc)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                {formatTime(timer)}
              </p>
            </div>
          </div>

          {/* Best score */}
          {bestScore > 0 && (
            <div
              className="mb-4"
              style={{ animation: 'memoryFadeIn 0.6s ease 0.7s both' }}
            >
              <div className="flex items-center justify-center gap-2">
                <div className="h-px w-8 bg-gradient-to-r from-transparent to-rose-400/20" />
                <span
                  className="text-[9px] tracking-[0.2em] uppercase love-font"
                  style={{
                    background:
                      'linear-gradient(135deg, #ffd700, #daa520)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  {isNewRecord
                    ? '¡Nuevo récord!'
                    : `Mejor: ${bestScore} movimientos`}
                </span>
                <div className="h-px w-8 bg-gradient-to-l from-transparent to-rose-400/20" />
              </div>
            </div>
          )}

          {/* Play again */}
          <div style={{ animation: 'memoryFadeIn 0.6s ease 0.9s both' }}>
            <button
              onClick={handlePlayAgain}
              className="w-full py-2.5 rounded-full text-xs tracking-widest uppercase love-font transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
              style={{
                background:
                  'linear-gradient(135deg, rgba(255,215,0,0.15), rgba(255,23,68,0.15), rgba(255,215,0,0.1))',
                border: '1px solid rgba(255,215,0,0.25)',
                color: '#ffd700',
                boxShadow: '0 0 25px rgba(255,215,0,0.08)',
              }}
            >
              Jugar de nuevo ♥
            </button>
          </div>

          <style>{`
            @keyframes memoryModalIn {
              from { opacity: 0; transform: scale(0.92) translateY(20px); }
              to { opacity: 1; transform: scale(1) translateY(0); }
            }
            @keyframes softPulse {
              0%, 100% { opacity: 0.1; transform: scale(1); }
              50% { opacity: 0.35; transform: scale(1.2); }
            }
            @keyframes winBounce {
              0% { opacity: 0; transform: scale(0.3); }
              50% { opacity: 1; transform: scale(1.15); }
              70% { transform: scale(0.95); }
              100% { opacity: 1; transform: scale(1); }
            }
            @keyframes memoryFadeIn {
              from { opacity: 0; transform: translateY(8px); }
              to { opacity: 1; transform: translateY(0); }
            }
            @keyframes matchGlow {
              0%, 100% { box-shadow: 0 0 20px rgba(255,215,0,0.15), 0 0 40px rgba(255,215,0,0.05), inset 0 0 20px rgba(255,215,0,0.03); }
              50% { box-shadow: 0 0 30px rgba(255,215,0,0.25), 0 0 60px rgba(255,215,0,0.1), inset 0 0 30px rgba(255,215,0,0.06); }
            }
            @keyframes confettiFall {
              0% { transform: translateY(0) rotate(0deg) scale(1); opacity: 1; }
              100% { transform: translateY(100vh) rotate(720deg) scale(0.5); opacity: 0; }
            }
            .love-font { font-family: 'Playfair Display', Georgia, serif; }
          `}</style>
        </div>
      </div>
    );
  }

  /* ═══════════════════════════════════════════
     Main Game Modal
     ═══════════════════════════════════════════ */
  return (
    <>
      {/* Trigger button */}
      <button
        onClick={handleOpen}
        className="mt-1 inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-full transition-all duration-300 hover:scale-105 text-rose-400/30 hover:text-rose-300/60"
        style={{ border: '1px solid rgba(255,23,68,0.08)' }}
        aria-label="Memoria de amor"
      >
        <span className="text-xs">🃏</span>
        <span className="text-[9px] md:text-[10px] tracking-widest uppercase love-font">
          Memoria
        </span>
      </button>

      {/* Modal */}
      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4"
          onClick={handleBackdropClick}
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

          <div
            className="relative max-w-md w-full rounded-2xl p-4 sm:p-5 md:p-6"
            onClick={(e) => e.stopPropagation()}
            style={{
              background:
                'linear-gradient(160deg, #1e0c14, #2c1222, #1e0c14)',
              border: '1px solid rgba(255,23,68,0.15)',
              boxShadow:
                '0 0 60px rgba(255,23,68,0.1), 0 0 120px rgba(255,64,129,0.05)',
              animation:
                'memoryModalIn 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            {/* Decorative corner hearts */}
            <div
              className="absolute top-3 left-3 text-rose-500/10 text-lg"
              style={{ animation: 'softPulse 3s ease-in-out infinite' }}
            >
              ♥
            </div>
            <div
              className="absolute top-3 right-3 text-rose-500/10 text-lg"
              style={{
                animation: 'softPulse 3s ease-in-out infinite 1.2s',
              }}
            >
              ♥
            </div>
            <div
              className="absolute bottom-3 left-1/2 -translate-x-1/2 text-rose-500/10 text-sm"
              style={{
                animation: 'softPulse 3s ease-in-out infinite 0.6s',
              }}
            >
              ♥
            </div>

            {/* Close button */}
            <button
              onClick={handleClose}
              className="absolute top-2.5 right-2.5 w-7 h-7 flex items-center justify-center rounded-full transition-all duration-300 hover:scale-110 z-10"
              style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,23,68,0.08)',
                color: 'rgba(255,128,171,0.3)',
              }}
            >
              <span className="text-xs">×</span>
            </button>

            {/* Header */}
            <div className="text-center mb-3 sm:mb-4">
              <h3
                className="text-rose-200/80 text-base md:text-lg font-semibold love-font mb-1"
                style={{
                  background:
                    'linear-gradient(135deg, #ff80ab, #ffd1dc, #ff4081)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                Memoria de Amor
              </h3>
              <p className="text-rose-200/35 text-[11px] love-font leading-relaxed">
                Encuentra los pares de corazones
              </p>
            </div>

            {/* Stats bar */}
            <div className="flex items-center justify-between mb-3 sm:mb-4 px-1">
              <div className="flex items-center gap-4">
                <div>
                  <span className="text-rose-400/25 text-[8px] sm:text-[9px] tracking-[0.15em] uppercase love-font block">
                    Movimientos
                  </span>
                  <span className="text-rose-200/70 text-sm font-semibold love-font tabular-nums">
                    {moves}
                  </span>
                </div>
                <div>
                  <span className="text-rose-400/25 text-[8px] sm:text-[9px] tracking-[0.15em] uppercase love-font block">
                    Pares
                  </span>
                  <span className="text-rose-200/70 text-sm font-semibold love-font tabular-nums">
                    {matchedPairs}/{pairCount}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-rose-400/25 text-[8px] sm:text-[9px] tracking-[0.15em] uppercase love-font block">
                  Tiempo
                </span>
                <span className="text-rose-200/70 text-sm font-semibold love-font tabular-nums">
                  {formatTime(timer)}
                </span>
              </div>
            </div>

            {/* Best score indicator */}
            {bestScore > 0 && (
              <div className="flex items-center justify-center mb-2.5 sm:mb-3">
                <div className="h-px w-6 bg-gradient-to-r from-transparent to-rose-400/15" />
                <span
                  className="text-[8px] tracking-[0.15em] uppercase love-font mx-2"
                  style={{
                    background:
                      'linear-gradient(135deg, #ffd700, #daa520)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  ★ Mejor: {bestScore} movimientos ★
                </span>
                <div className="h-px w-6 bg-gradient-to-l from-transparent to-rose-400/15" />
              </div>
            )}

            {/* Card Grid */}
            <div style={{ perspective: '1200px' }}>
              <div className="grid grid-cols-4 gap-2 sm:gap-2.5 md:gap-3">
                {cards.map((card) => (
                  <MemoryCard
                    key={card.id}
                    card={card}
                    onClick={handleCardClick}
                  />
                ))}
              </div>
            </div>

            <style>{`
              @keyframes memoryModalIn {
                from { opacity: 0; transform: scale(0.92) translateY(20px); }
                to { opacity: 1; transform: scale(1) translateY(0); }
              }
              @keyframes softPulse {
                0%, 100% { opacity: 0.1; transform: scale(1); }
                50% { opacity: 0.35; transform: scale(1.2); }
              }
              @keyframes matchGlow {
                0%, 100% { box-shadow: 0 0 20px rgba(255,215,0,0.15), 0 0 40px rgba(255,215,0,0.05), inset 0 0 20px rgba(255,215,0,0.03); }
                50% { box-shadow: 0 0 30px rgba(255,215,0,0.25), 0 0 60px rgba(255,215,0,0.1), inset 0 0 30px rgba(255,215,0,0.06); }
              }
              @keyframes winBounce {
                0% { opacity: 0; transform: scale(0.3); }
                50% { opacity: 1; transform: scale(1.15); }
                70% { transform: scale(0.95); }
                100% { opacity: 1; transform: scale(1); }
              }
              @keyframes confettiFall {
                0% { transform: translateY(0) rotate(0deg) scale(1); opacity: 1; }
                100% { transform: translateY(100vh) rotate(720deg) scale(0.5); opacity: 0; }
              }
              @keyframes memoryFadeIn {
                from { opacity: 0; transform: translateY(8px); }
                to { opacity: 1; transform: translateY(0); }
              }
              .love-font { font-family: 'Playfair Display', Georgia, serif; }
            `}</style>
          </div>
        </div>
      )}

      <style jsx global>
        {`.love-font { font-family: 'Playfair Display', Georgia, serif; }`}
      </style>
    </>
  );
}