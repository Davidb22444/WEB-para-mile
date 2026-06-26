'use client';

import { useState, useEffect, useCallback } from 'react';

/* ═══════════════════════════════════════════
   Types
   ═══════════════════════════════════════════ */
interface DateNightIdea {
  title: string;
  desc: string;
  mood: string;
  vibe: string;
}

const MOOD_LABELS: Record<string, string> = {
  '🌙': 'Romántico',
  '🍷': 'Elegante',
  '🌸': 'Aventuroso',
  '🏠': 'Acogedor',
  '🎵': 'Divertido',
};

const DIFFICULTY_BY_MOOD: Record<string, number> = {
  '🌙': 2,
  '🍷': 4,
  '🌸': 3,
  '🏠': 1,
  '🎵': 2,
};

/* ═══════════════════════════════════════════
   Fallback ideas (10 Spanish date night ideas)
   ═══════════════════════════════════════════ */
const FALLBACK_IDEAS: DateNightIdea[] = [
  { title: 'Picnic bajo las estrellas', desc: 'Prepara tu comida favorita, una manta suave y vayan a un lugar tranquilo donde puedan ver las estrellas. La brisa nocturna y la compañía perfecta harán magia.', mood: '🌙', vibe: 'Serenidad nocturna' },
  { title: 'Cena a la luz de velas', desc: 'Cocina juntos un plato especial, apaga las luces y enciende velas aromáticas. Pon música suave de fondo y dejen que la conversación fluya entre sorbos de vino.', mood: '🍷', vibe: 'Intimidad elegante' },
  { title: 'Noche de pintura', desc: 'Compren lienzos, pinceles y pinturas. Pónganse música romántica y pinten el uno al otro o un paisaje que los inspire. No importa si no son artistas, lo divertido está en intentar juntos.', mood: '🎵', vibe: 'Creatividad compartida' },
  { title: 'Maratón de películas', desc: 'Construyan una fortaleza de almohadas y cobijas, preparen palomitas caseras con sabores especiales y vean sus películas románticas favoritas abrazados toda la noche.', mood: '🏠', vibe: 'Confort y risas' },
  { title: 'Paseo nocturno misterioso', desc: 'Elijan un barrio nuevo y caminen sin rumbo fijo descubriendo calles ocultas, cafeterías nocturnas y rincones secretos. Cada esquina es una sorpresa esperando ser descubierta juntos.', mood: '🌸', vibe: 'Aventura urbana' },
  { title: 'Spa nocturno en casa', desc: 'Preparen aceites esenciales, velas perfumadas y música relajante. Tómense un baño de inmersión juntos y luego intercambien masajes suaves bajo la luz tenue.', mood: '🏠', vibe: 'Relajación total' },
  { title: 'Noche de astronomía', desc: 'Descarguen una app de estrellas, lleven una manta y una bebida caliente. Acuéstense juntos e intenten encontrar constelaciones mientras comparten sueños y deseos bajo el cielo.', mood: '🌙', vibe: 'Maravilla celestial' },
  { title: 'Karaoke para dos', desc: 'Hagan una lista de canciones que son significativas para su relación y cántenlas juntos. Las notas desafinadas y las risas serán los mejores recuerdos de la noche.', mood: '🎵', vibe: 'Diversión sin filtros' },
  { title: 'Cata de chocolates', desc: 'Compren diferentes tipos de chocolates artesanales, cierran los ojos y prueban cada uno describiendo los sabores. El premio es besarse con el sabor que más les gustó.', mood: '🍷', vibe: 'Dulce tentación' },
  { title: 'Escapada a la playa', desc: 'Conduzcan hasta la costa más cercana, caminen descalzos por la orilla con la luna reflejada en el agua y escriban mensajes en la arena que el mar se llevará.', mood: '🌸', vibe: 'Freedad salvaje' },
];

let fallbackIndex = 0;

function getRandomFallback(): DateNightIdea {
  const idea = FALLBACK_IDEAS[fallbackIndex % FALLBACK_IDEAS.length];
  fallbackIndex++;
  return { ...idea };
}

/* ═══════════════════════════════════════════
   Component
   ═══════════════════════════════════════════ */
export function DateNightGenerator() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<DateNightIdea | null>(null);
  const [viewing, setViewing] = useState<DateNightIdea | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [history, setHistory] = useState<DateNightIdea[]>([]);

  // Escape key to close
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (viewing) {
          setViewing(null);
        } else {
          setOpen(false);
        }
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, viewing]);

  const generate = useCallback(async () => {
    setLoading(true);
    setError('');
    setViewing(null);
    try {
      const res = await fetch('/api/date-night', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();

      if (data.error || !data.title) {
        // Use fallback
        const fallback = getRandomFallback();
        setCurrent(fallback);
        setHistory((prev) => [fallback, ...prev].slice(0, 5));
        return;
      }

      const idea: DateNightIdea = {
        title: data.title,
        desc: data.desc,
        mood: data.mood || '🌙',
        vibe: data.vibe || 'Especial',
      };
      setCurrent(idea);
      setHistory((prev) => [idea, ...prev].slice(0, 5));
    } catch {
      // Use fallback on network error
      const fallback = getRandomFallback();
      setCurrent(fallback);
      setHistory((prev) => [fallback, ...prev].slice(0, 5));
    } finally {
      setLoading(false);
    }
  }, []);

  const handleViewHistory = useCallback((idea: DateNightIdea) => {
    setViewing(idea);
  }, []);

  const difficulty = current ? (DIFFICULTY_BY_MOOD[current.mood] || 2) : 0;

  return (
    <>
      {/* Trigger button */}
      <button
        onClick={() => setOpen(true)}
        className="mt-1 inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-full transition-all duration-300 hover:scale-105 text-rose-400/30 hover:text-rose-300/60"
        style={{ border: '1px solid rgba(255,23,68,0.08)' }}
        aria-label="Cita nocturna"
      >
        <span className="text-xs">🌹</span>
        <span className="text-[9px] md:text-[10px] tracking-widest uppercase love-font">
          Cita nocturna
        </span>
      </button>

      {/* Modal */}
      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          onClick={() => { setOpen(false); setViewing(null); }}
          style={{ animation: 'dnFadeIn 0.35s ease' }}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/70 backdrop-blur-md" />

          {/* Modal card */}
          <div
            className="relative max-w-md w-full rounded-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
            style={{
              background: 'linear-gradient(160deg, #1e0c14, #2c1222, #1e0c14)',
              border: '1px solid rgba(255,23,68,0.15)',
              boxShadow: '0 0 60px rgba(255,23,68,0.1), 0 0 120px rgba(255,64,129,0.05)',
              animation: 'dnSlideIn 0.45s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            {/* Paper texture overlay */}
            <div
              className="absolute inset-0 opacity-[0.03] pointer-events-none"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ff80ab' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
              }}
            />

            {/* Close button */}
            <button
              onClick={() => { setOpen(false); setViewing(null); }}
              className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110"
              style={{
                background: 'rgba(255,23,68,0.1)',
                border: '1px solid rgba(255,23,68,0.2)',
              }}
              aria-label="Cerrar cita nocturna"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="text-rose-300/60">
                <path d="M1 1L13 13M13 1L1 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>

            <div className="relative p-6 md:p-8">
              {/* Header */}
              <div className="text-center mb-5">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <div className="h-px w-8 md:w-12 bg-gradient-to-r from-transparent to-rose-500/20" />
                  <span className="text-rose-400/30 text-lg">🌹</span>
                  <div className="h-px w-8 md:w-12 bg-gradient-to-l from-transparent to-rose-500/20" />
                </div>
                <h3 className="text-rose-200/80 text-sm tracking-[0.2em] uppercase love-font">
                  Cita Nocturna
                </h3>
                <p className="text-rose-400/30 text-[10px] mt-1.5 love-font">
                  genera un plan perfecto para ustedes
                </p>
              </div>

              {/* Loading state */}
              {loading && (
                <div className="text-center py-8" style={{ animation: 'dnFadeInUp 0.5s ease both' }}>
                  <div className="flex items-center justify-center gap-3 mb-4">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <span
                        key={i}
                        className="text-rose-400/60 text-lg"
                        style={{
                          animation: `dnHeartPulse 1s ease-in-out ${i * 0.12}s infinite`,
                        }}
                      >
                        ♥
                      </span>
                    ))}
                  </div>
                  <p className="text-rose-400/30 text-[10px] tracking-[0.2em] uppercase love-font">
                    planeando la noche perfecta...
                  </p>
                </div>
              )}

              {/* Viewing a history item */}
              {!loading && viewing && (
                <div style={{ animation: 'dnFadeInUp 0.4s ease both' }}>
                  <DateIdeaCard idea={viewing} difficulty={DIFFICULTY_BY_MOOD[viewing.mood] || 2} isHistory />
                </div>
              )}

              {/* Current result (when not viewing history) */}
              {!loading && !viewing && current && (
                <div style={{ animation: 'dnFadeInUp 0.4s ease both' }}>
                  <DateIdeaCard idea={current} difficulty={difficulty} />

                  {/* Generate button */}
                  <div className="mt-5 text-center">
                    <button
                      onClick={generate}
                      disabled={loading}
                      className="px-8 py-2.5 rounded-full text-xs tracking-widest uppercase love-font transition-all duration-300 hover:scale-105 active:scale-95"
                      style={{
                        background: 'linear-gradient(135deg, rgba(255,23,68,0.2), rgba(255,64,129,0.15))',
                        border: '1px solid rgba(255,23,68,0.3)',
                        color: '#ff80ab',
                        boxShadow: '0 0 20px rgba(255,23,68,0.1)',
                      }}
                    >
                      Otra idea ♥
                    </button>
                  </div>
                </div>
              )}

              {/* Initial state (no results yet) */}
              {!loading && !current && !viewing && (
                <div className="text-center py-6" style={{ animation: 'dnFadeInUp 0.5s ease both' }}>
                  <span className="text-4xl block mb-3">✨</span>
                  <p className="text-rose-200/40 text-xs love-font mb-5 leading-relaxed">
                    Descubre el plan perfecto para una noche inolvidable juntos
                  </p>
                  <button
                    onClick={generate}
                    disabled={loading}
                    className="px-8 py-2.5 rounded-full text-xs tracking-widest uppercase love-font transition-all duration-300 hover:scale-105 active:scale-95"
                    style={{
                      background: 'linear-gradient(135deg, rgba(255,23,68,0.2), rgba(255,64,129,0.15))',
                      border: '1px solid rgba(255,23,68,0.3)',
                      color: '#ff80ab',
                      boxShadow: '0 0 20px rgba(255,23,68,0.1)',
                    }}
                  >
                    Generar ♥
                  </button>
                </div>
              )}

              {/* Error */}
              {error && (
                <p className="text-rose-500/40 text-[10px] love-font text-center mt-2">{error}</p>
              )}

              {/* Previous suggestions */}
              {history.length > 0 && (
                <div className="mt-6">
                  <div className="flex items-center justify-center gap-2 mb-3">
                    <div className="h-px w-6 bg-gradient-to-r from-transparent to-rose-400/15" />
                    <span className="text-rose-400/20 text-[9px] tracking-[0.2em] uppercase love-font">
                      Anteriores
                    </span>
                    <div className="h-px w-6 bg-gradient-to-l from-transparent to-rose-400/15" />
                  </div>
                  <div className="flex gap-2 flex-wrap justify-center">
                    {history.map((idea, i) => (
                      <button
                        key={`${i}-${idea.title.slice(0, 8)}`}
                        onClick={() => handleViewHistory(idea)}
                        className="px-3 py-1.5 rounded-lg text-center transition-all duration-300 hover:scale-[1.03]"
                        style={{
                          background: viewing?.title === idea.title
                            ? 'rgba(255,23,68,0.1)'
                            : 'rgba(255,23,68,0.03)',
                          border: viewing?.title === idea.title
                            ? '1px solid rgba(255,23,68,0.25)'
                            : '1px solid rgba(255,23,68,0.06)',
                        }}
                      >
                        <span className="text-xs mr-1">{idea.mood}</span>
                        <span className="text-rose-200/40 text-[9px] love-font truncate max-w-[100px] inline-block align-bottom">
                          {idea.title}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <style>{`
            @keyframes dnFadeIn { from { opacity: 0; } to { opacity: 1; } }
            @keyframes dnSlideIn { from { opacity: 0; transform: translateY(20px) scale(0.95); } to { opacity: 1; transform: translateY(0) scale(1); } }
            @keyframes dnFadeInUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
            @keyframes dnHeartPulse { 0%,100%{transform:scale(1);opacity:0.3}50%{transform:scale(1.25);opacity:0.8} }
            .love-font { font-family: 'Playfair Display', Georgia, serif; }
          `}</style>
        </div>
      )}
    </>
  );
}

/* ═══════════════════════════════════════════
   Date Idea Card (sub-component)
   ═══════════════════════════════════════════ */
function DateIdeaCard({ idea, difficulty, isHistory = false }: { idea: DateNightIdea; difficulty: number; isHistory?: boolean }) {
  return (
    <div
      className="rounded-xl p-5 relative"
      style={{
        background: 'linear-gradient(160deg, rgba(255,23,68,0.04), rgba(255,64,129,0.03), transparent)',
        border: '1px solid rgba(255,23,68,0.08)',
      }}
    >
      {/* Mood + Vibe row */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{idea.mood}</span>
          <div>
            <span className="text-rose-200/70 text-xs love-font block leading-tight">
              {MOOD_LABELS[idea.mood] || 'Romántico'}
            </span>
            <span className="text-rose-400/30 text-[9px] love-font">
              {idea.vibe}
            </span>
          </div>
        </div>

        {/* Difficulty indicator */}
        <div className="flex items-center gap-1">
          <span className="text-rose-400/15 text-[8px] tracking-widest uppercase mr-1">dificultad</span>
          {[1, 2, 3, 4].map((level) => (
            <div
              key={level}
              className="w-1.5 h-1.5 rounded-full transition-all"
              style={{
                background: level <= difficulty
                  ? `rgba(255,64,129,${0.3 + level * 0.1})`
                  : 'rgba(255,23,68,0.08)',
                boxShadow: level <= difficulty
                  ? `0 0 4px rgba(255,64,129,${0.1 + level * 0.05})`
                  : 'none',
              }}
            />
          ))}
        </div>
      </div>

      {/* Title */}
      <h4
        className="text-rose-100/85 text-base md:text-lg love-font font-semibold mb-2"
        style={{
          background: isHistory
            ? 'none'
            : 'linear-gradient(135deg, #ff80ab, #ffd1dc, #ff4081, #ffd1dc, #ff80ab)',
          backgroundSize: isHistory ? 'auto' : '200% 200%',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: isHistory ? 'rgba(255,200,210,0.85)' : 'transparent',
          backgroundClip: 'text',
          animation: isHistory ? 'none' : 'gradientShift 4s ease infinite',
        }}
      >
        {idea.title}
      </h4>

      {/* Description */}
      <p className="text-rose-200/45 text-xs leading-relaxed love-font" style={{ fontStyle: 'italic' }}>
        {idea.desc}
      </p>

      {/* Decorative bottom dots */}
      <div className="flex items-center justify-center gap-1.5 mt-3">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="w-1 h-1 rounded-full"
            style={{ background: `rgba(255,128,171,${0.12 + i * 0.06})` }}
          />
        ))}
      </div>
    </div>
  );
}