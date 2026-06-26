'use client';

import { useState, useEffect, useCallback } from 'react';

/* ═══════════════════════════════════════════
   Types
   ═══════════════════════════════════════════ */
interface SongData {
  title: string;
  genre: string;
  lyrics: string;
}

const GENRE_ICONS: Record<string, string> = {
  'Bolero': '🎵',
  'Balada': '🎸',
  'Salsa': '💃',
  'Romántica': '🎹',
  'Pop': '🎤',
  'Ranchera': '🤠',
};

/* ═══════════════════════════════════════════
   Component
   ═══════════════════════════════════════════ */
export function LoveSongLyrics() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<SongData | null>(null);
  const [viewing, setViewing] = useState<SongData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [history, setHistory] = useState<SongData[]>([]);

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
      const res = await fetch('/api/song-lyrics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();

      if (data.error || !data.title || !data.lyrics) {
        setError('No se pudo generar la canción');
        return;
      }

      const song: SongData = {
        title: data.title,
        genre: data.genre || 'Romántica',
        lyrics: data.lyrics,
      };
      setCurrent(song);
      setHistory((prev) => [song, ...prev].slice(0, 3));
    } catch {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleViewHistory = useCallback((song: SongData) => {
    setViewing(song);
  }, []);

  const displaySong = viewing || current;

  return (
    <>
      {/* Trigger button */}
      <button
        onClick={() => setOpen(true)}
        className="mt-1.5 inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-full transition-all duration-300 hover:scale-105 text-rose-400/30 hover:text-rose-300/60"
        style={{ border: '1px solid rgba(255,23,68,0.08)' }}
        aria-label="Canción de amor"
      >
        <span className="text-sm">🎵</span>
        <span className="text-[9px] md:text-[10px] tracking-widest uppercase love-font">
          Canción
        </span>
      </button>

      {/* Modal */}
      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          onClick={() => { setOpen(false); setViewing(null); }}
          style={{ animation: 'songFadeIn 0.35s ease' }}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/70 backdrop-blur-md" />

          {/* Modal card */}
          <div
            className="relative max-w-lg w-full rounded-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
            style={{
              background: 'linear-gradient(135deg, #1e0c14, #2c1222)',
              border: '1px solid rgba(255,23,68,0.15)',
              boxShadow: '0 0 60px rgba(255,23,68,0.1), 0 0 120px rgba(255,64,129,0.05)',
              animation: 'songSlideIn 0.45s cubic-bezier(0.16, 1, 0.3, 1)',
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
              aria-label="Cerrar canción"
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
                  <span className="text-rose-400/30 text-lg">🎵</span>
                  <div className="h-px w-8 md:w-12 bg-gradient-to-l from-transparent to-rose-500/20" />
                </div>
                <h3 className="text-rose-200/80 text-sm tracking-[0.2em] uppercase love-font">
                  Canción de Amor
                </h3>
                <p className="text-rose-400/30 text-[10px] mt-1.5 love-font">
                  una letra escrita para Milena
                </p>
              </div>

              {/* Loading state */}
              {loading && (
                <div className="text-center py-10" style={{ animation: 'songFadeInUp 0.5s ease both' }}>
                  <div className="flex items-center justify-center gap-4 mb-4">
                    <span
                      className="text-rose-400/60 text-2xl"
                      style={{ animation: 'noteBounce 1s ease-in-out 0s infinite' }}
                    >
                      ♪
                    </span>
                    <span
                      className="text-rose-400/50 text-2xl"
                      style={{ animation: 'noteBounce 1s ease-in-out 0.15s infinite' }}
                    >
                      ♫
                    </span>
                    <span
                      className="text-rose-400/40 text-2xl"
                      style={{ animation: 'noteBounce 1s ease-in-out 0.3s infinite' }}
                    >
                      ♬
                    </span>
                  </div>
                  <p className="text-rose-400/30 text-[10px] tracking-[0.2em] uppercase love-font">
                    componiendo para ti...
                  </p>
                </div>
              )}

              {/* Viewing a history item */}
              {!loading && viewing && (
                <div style={{ animation: 'songFadeInUp 0.4s ease both' }}>
                  <SongCard song={viewing} isHistory />
                </div>
              )}

              {/* Current result (when not viewing history) */}
              {!loading && !viewing && current && (
                <div style={{ animation: 'songFadeInUp 0.4s ease both' }}>
                  <SongCard song={current} />

                  {/* Generate new song button */}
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
                      🎵 Nueva canción
                    </button>
                  </div>
                </div>
              )}

              {/* Initial state (no results yet) */}
              {!loading && !current && !viewing && (
                <div className="text-center py-6" style={{ animation: 'songFadeInUp 0.5s ease both' }}>
                  <span className="text-4xl block mb-3">🎵</span>
                  <p className="text-rose-200/40 text-xs love-font mb-5 leading-relaxed">
                    Genera una canción de amor original dedicada a Milena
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
                    🎵 Generar letra de amor
                  </button>
                </div>
              )}

              {/* Error */}
              {error && (
                <p className="text-rose-500/40 text-[10px] love-font text-center mt-2">{error}</p>
              )}

              {/* Previous songs history */}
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
                    {history.map((song, i) => (
                      <button
                        key={`${i}-${song.title.slice(0, 8)}`}
                        onClick={() => handleViewHistory(song)}
                        className="px-3 py-1.5 rounded-lg text-center transition-all duration-300 hover:scale-[1.03]"
                        style={{
                          background: viewing?.title === song.title
                            ? 'rgba(255,23,68,0.1)'
                            : 'rgba(255,23,68,0.03)',
                          border: viewing?.title === song.title
                            ? '1px solid rgba(255,23,68,0.25)'
                            : '1px solid rgba(255,23,68,0.06)',
                        }}
                      >
                        <span className="text-xs mr-1">{GENRE_ICONS[song.genre] || '🎵'}</span>
                        <span className="text-rose-200/40 text-[9px] love-font truncate max-w-[100px] inline-block align-bottom">
                          {song.title}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <style>{`
            @keyframes songFadeIn { from { opacity: 0; } to { opacity: 1; } }
            @keyframes songSlideIn { from { opacity: 0; transform: translateY(20px) scale(0.95); } to { opacity: 1; transform: translateY(0) scale(1); } }
            @keyframes songFadeInUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
            @keyframes noteBounce { 0%,100%{transform:translateY(0);opacity:0.4}50%{transform:translateY(-10px);opacity:1} }
            @keyframes gradientShift { 0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%} }
            .love-font { font-family: 'Playfair Display', Georgia, serif; }
          `}</style>
        </div>
      )}
    </>
  );
}

/* ═══════════════════════════════════════════
   Song Card (sub-component)
   ═══════════════════════════════════════════ */
function SongCard({ song, isHistory = false }: { song: SongData; isHistory?: boolean }) {
  const genreIcon = GENRE_ICONS[song.genre] || '🎵';

  return (
    <div
      className="rounded-xl p-5 relative"
      style={{
        background: 'linear-gradient(160deg, rgba(255,23,68,0.04), rgba(255,64,129,0.03), transparent)',
        border: '1px solid rgba(255,23,68,0.08)',
      }}
    >
      {/* Genre pill */}
      <div className="flex items-center justify-between mb-3">
        <span
          className="px-3 py-1 rounded-full text-xs love-font"
          style={{
            background: 'rgba(255,23,68,0.1)',
            border: '1px solid rgba(255,23,68,0.2)',
            color: '#ff80ab',
          }}
        >
          {genreIcon} {song.genre}
        </span>
      </div>

      {/* Title */}
      <h4
        className="text-xl md:text-2xl font-bold love-font mb-3"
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
        {song.title}
      </h4>

      {/* Lyrics */}
      <p
        className="text-rose-100/60 text-sm leading-relaxed italic love-font"
        style={{ whiteSpace: 'pre-line' }}
      >
        {song.lyrics}
      </p>

      {/* Decorative bottom dots */}
      <div className="flex items-center justify-center gap-1.5 mt-4">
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