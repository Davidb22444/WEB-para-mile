'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

let _initialized = false;

const STORAGE_KEY = 'loveReasons';
const MAX_CHARS = 150;
const MAX_REASONS = 30;

const DEFAULT_REASONS = [
  'Tu sonrisa es la primera cosa que quiero ver cada mañana',
  'La forma en que me miras hace que todo valga la pena',
  'Eres mi refugio seguro en este mundo caótico',
  'Tu risa es la melodía más hermosa que existe',
  'Me haces una persona mejor solo por estar a mi lado',
  'Cada momento contigo se siente como un regalo',
  'Tu existencia hace que el mundo sea más hermoso',
  'Eres el sueño que nunca supe que necesitaba',
];

function loadReasons(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {}
  return [];
}

function saveReasons(reasons: string[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reasons));
  } catch {}
}

function padNum(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

export function ReasonsLove() {
  const [open, setOpen] = useState(false);
  const [reasons, setReasons] = useState<string[]>(() => {
    if (typeof window === 'undefined' || _initialized) return DEFAULT_REASONS;
    _initialized = true;
    const stored = loadReasons();
    if (stored.length > 0) return stored;
    saveReasons(DEFAULT_REASONS);
    return DEFAULT_REASONS;
  });
  const [newReason, setNewReason] = useState('');
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [justAdded, setJustAdded] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open]);

  const handleDelete = useCallback((index: number) => {
    setDeletingId(index);
    setTimeout(() => {
      setReasons((prev) => {
        const next = prev.filter((_, i) => i !== index);
        saveReasons(next);
        return next;
      });
      setDeletingId(null);
    }, 300);
  }, []);

  const handleAdd = useCallback(() => {
    const trimmed = newReason.trim();
    if (!trimmed || trimmed.length > MAX_CHARS || reasons.length >= MAX_REASONS) return;
    const next = [...reasons, trimmed];
    setReasons(next);
    saveReasons(next);
    setNewReason('');
    setJustAdded(next.length - 1);
    // Clear the "just added" highlight after animation
    setTimeout(() => setJustAdded(null), 600);
  }, [newReason, reasons]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAdd();
    }
  }, [handleAdd]);

  return (
    <>
      {/* Trigger button */}
      <button
        onClick={() => setOpen(true)}
        className="mt-1 inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-full transition-all duration-300 hover:scale-105 text-rose-400/30 hover:text-rose-300/60"
        style={{ border: '1px solid rgba(255,23,68,0.08)' }}
        aria-label="Razones por las que te amo"
      >
        <span className="text-xs">💝</span>
        <span className="text-[9px] md:text-[10px] tracking-widest uppercase love-font">
          Razones
        </span>
      </button>

      {/* Modal */}
      {open && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center p-4"
          onClick={() => setOpen(false)}
          style={{ animation: 'reasonsFadeIn 0.35s ease' }}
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
              boxShadow: '0 0 60px rgba(255,23,68,0.1)',
              animation: 'reasonsSlideIn 0.45s cubic-bezier(0.16, 1, 0.3, 1)',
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
              onClick={() => setOpen(false)}
              className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110"
              style={{
                background: 'rgba(255,23,68,0.1)',
                border: '1px solid rgba(255,23,68,0.2)',
              }}
              aria-label="Cerrar razones"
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
                  <span className="text-rose-400/30 text-lg">&#9829;</span>
                  <div className="h-px w-8 md:w-12 bg-gradient-to-l from-transparent to-rose-500/20" />
                </div>
                <h3 className="text-rose-200/80 text-sm tracking-[0.2em] uppercase love-font">
                  Razones por las que te amo
                </h3>
                <p className="text-rose-400/30 text-[10px] mt-1.5 love-font">
                  {reasons.length} {reasons.length === 1 ? 'razón' : 'razones'}
                </p>
              </div>

              {/* Reasons list */}
              <div
                className="max-h-64 overflow-y-auto space-y-2 pr-1"
                style={{
                  scrollbarWidth: 'none',
                  msOverflowStyle: 'none',
                }}
              >
                <style>{`
                  .reasons-scroll::-webkit-scrollbar { display: none; }
                `}</style>
                <div className="reasons-scroll space-y-2">
                  {reasons.map((reason, index) => (
                    <div
                      key={`${index}-${reason.slice(0, 10)}`}
                      className="group relative flex items-start gap-3 px-3.5 py-2.5 rounded-lg transition-all duration-300"
                      style={{
                        background: 'rgba(255,23,68,0.03)',
                        border: '1px solid rgba(255,23,68,0.06)',
                        animation:
                          deletingId === index
                            ? 'reasonsFadeOut 0.3s ease forwards'
                            : justAdded === index
                              ? 'reasonsFadeInUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) both'
                              : 'none',
                      }}
                    >
                      {/* Number */}
                      <span className="text-rose-400/20 text-[10px] love-font mt-0.5 select-none shrink-0 w-5">
                        {padNum(index + 1)}
                      </span>

                      {/* Heart icon */}
                      <span className="text-rose-400/30 text-[10px] mt-0.5 shrink-0 select-none">&#9829;</span>

                      {/* Text */}
                      <p className="text-rose-200/60 text-xs leading-relaxed love-font flex-1">
                        {reason}
                      </p>

                      {/* Delete button - only visible on hover */}
                      <button
                        onClick={() => handleDelete(index)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-rose-400/20 hover:text-rose-400/50 text-sm leading-none mt-0.5 shrink-0 w-5 h-5 flex items-center justify-center rounded-full hover:bg-rose-500/10"
                        aria-label="Eliminar razón"
                      >
                        &times;
                      </button>
                    </div>
                  ))}

                  {reasons.length === 0 && (
                    <div className="text-center py-8">
                      <p className="text-rose-400/20 text-xs love-font italic">
                        Aún no hay razones guardadas
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Add new reason */}
              {reasons.length < MAX_REASONS && (
                <div
                  className="mt-4 flex items-center gap-2"
                  style={{ animation: 'reasonsFadeInUp 0.4s ease 0.2s both' }}
                >
                  <input
                    ref={inputRef}
                    type="text"
                    value={newReason}
                    onChange={(e) => setNewReason(e.target.value.slice(0, MAX_CHARS))}
                    onKeyDown={handleKeyDown}
                    placeholder="Escribe una razón..."
                    maxLength={MAX_CHARS}
                    className="flex-1 bg-black/30 rounded-xl px-4 py-2.5 text-rose-100/90 text-xs leading-relaxed outline-none love-font placeholder:text-rose-400/20 transition-colors duration-200 focus:bg-black/40"
                    style={{ border: '1px solid rgba(255,23,68,0.12)' }}
                  />
                  <button
                    onClick={handleAdd}
                    disabled={!newReason.trim()}
                    className="shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-105 disabled:opacity-20 disabled:hover:scale-100"
                    style={{
                      background: newReason.trim()
                        ? 'linear-gradient(135deg, rgba(255,23,68,0.25), rgba(255,64,129,0.2))'
                        : 'rgba(255,23,68,0.08)',
                      border: newReason.trim()
                        ? '1px solid rgba(255,23,68,0.3)'
                        : '1px solid rgba(255,23,68,0.08)',
                    }}
                    aria-label="Añadir razón"
                  >
                    <span className="text-rose-300/80 text-base leading-none select-none">+</span>
                  </button>
                </div>
              )}

              {/* Character count + max hint */}
              <div className="flex items-center justify-between mt-2 px-1">
                <p className="text-rose-500/20 text-[9px] love-font">
                  {newReason.length}/{MAX_CHARS}
                </p>
                {reasons.length >= MAX_REASONS && (
                  <p className="text-rose-500/30 text-[9px] love-font">
                    Máximo {MAX_REASONS} razones
                  </p>
                )}
              </div>
            </div>
          </div>

          <style>{`
            @keyframes reasonsFadeIn {
              from { opacity: 0; }
              to { opacity: 1; }
            }
            @keyframes reasonsSlideIn {
              from { opacity: 0; transform: translateY(20px) scale(0.95); }
              to { opacity: 1; transform: translateY(0) scale(1); }
            }
            @keyframes reasonsFadeInUp {
              from { opacity: 0; transform: translateY(12px); }
              to { opacity: 1; transform: translateY(0); }
            }
            @keyframes reasonsFadeOut {
              from { opacity: 1; transform: translateX(0); }
              to { opacity: 0; transform: translateX(20px); }
            }
            .love-font { font-family: 'Playfair Display', Georgia, serif; }
          `}</style>
        </div>
      )}
    </>
  );
}