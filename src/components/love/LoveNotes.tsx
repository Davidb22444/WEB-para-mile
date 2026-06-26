'use client';

import { useState, useEffect, useRef } from 'react';

interface Note {
  id: number;
  author: string;
  message: string;
  mood: string;
  createdAt: string;
}

const MOODS = ['❤️', '💕', '🔥', '✨', '🌙', '🌹'];

function relativeTime(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diff = now - then;
  const secs = Math.floor(diff / 1000);
  const mins = Math.floor(secs / 60);
  const hours = Math.floor(mins / 60);
  const days = Math.floor(hours / 24);

  if (secs < 60) return 'ahora';
  if (mins < 60) return `hace ${mins} min`;
  if (hours < 24) return `hace ${hours}h`;
  if (days === 1) return 'ayer';
  return `hace ${days} días`;
}

export function LoveNotes() {
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [author, setAuthor] = useState('');
  const [message, setMessage] = useState('');
  const [mood, setMood] = useState('❤️');
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/notes');
        if (res.ok && !cancelled) {
          const data = await res.json();
          setNotes(data);
        }
      } catch {
        // silent fail
      }
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [open]);

  // Escape key
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open]);

  const refreshNotes = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/notes');
      if (res.ok) {
        const data = await res.json();
        setNotes(data);
      }
    } catch {
      // silent fail
    }
    setLoading(false);
  };

  const handleSend = async () => {
    if (!author.trim() || !message.trim() || sending) return;
    setSending(true);
    try {
      const res = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ author: author.trim(), message: message.trim(), mood }),
      });
      if (res.ok) {
        setAuthor('');
        setMessage('');
        setMood('❤️');
        await refreshNotes();
      }
    } catch {
      // silent fail
    }
    setSending(false);
  };

  const handleClose = () => setOpen(false);

  return (
    <>
      {/* Trigger button */}
      <button
        onClick={() => setOpen(true)}
        className="mt-1 inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-full transition-all duration-300 hover:scale-105 text-rose-400/30 hover:text-rose-300/60"
        style={{ border: '1px solid rgba(255,23,68,0.08)' }}
      >
        <span className="text-sm">💌</span>
        <span className="text-[9px] md:text-[10px] tracking-widest uppercase love-font">
          Notas de amor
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
            className="relative w-full max-w-md rounded-2xl p-5 flex flex-col"
            onClick={(e) => e.stopPropagation()}
            style={{
              background: 'linear-gradient(160deg, #1e0c14, #2c1222, #1e0c14)',
              border: '1px solid rgba(255,23,68,0.15)',
              boxShadow: '0 0 60px rgba(255,23,68,0.1), 0 0 120px rgba(255,64,129,0.05)',
              animation: 'notesModalIn 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
              maxHeight: '85vh',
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
            <div className="text-center mb-4">
              <span className="text-2xl block mb-1.5">💌</span>
              <h3
                className="love-font text-base md:text-lg font-semibold mb-0.5"
                style={{
                  background: 'linear-gradient(135deg, #ff80ab, #ffd1dc, #d4a574)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                Notas de Amor
              </h3>
              <p className="text-rose-200/35 text-[11px] love-font">
                Deja un mensaje para el corazón
              </p>
            </div>

            {/* Form */}
            <div className="mb-4 space-y-3">
              {/* Author input */}
              <input
                type="text"
                value={author}
                onChange={(e) => e.target.value.length <= 30 && setAuthor(e.target.value)}
                placeholder="Tu nombre..."
                maxLength={30}
                className="w-full bg-transparent rounded-xl px-3.5 py-2.5 text-sm outline-none placeholder:text-rose-300/20 love-font"
                style={{
                  border: '1px solid rgba(255,23,68,0.1)',
                  color: 'rgba(255,182,193,0.7)',
                }}
              />

              {/* Message textarea */}
              <textarea
                value={message}
                onChange={(e) => e.target.value.length <= 300 && setMessage(e.target.value)}
                placeholder="Escribe tu nota de amor..."
                rows={3}
                maxLength={300}
                className="w-full bg-transparent rounded-xl px-3.5 py-2.5 text-sm outline-none resize-none placeholder:text-rose-300/20 love-font"
                style={{
                  border: '1px solid rgba(255,23,68,0.1)',
                  color: 'rgba(255,225,230,0.7)',
                }}
              />

              {/* Mood selector */}
              <div className="flex items-center gap-2">
                <span className="text-rose-300/25 text-[10px] love-font tracking-wider mr-1">Mood</span>
                {MOODS.map((m) => (
                  <button
                    key={m}
                    onClick={() => setMood(m)}
                    className="w-9 h-9 rounded-full flex items-center justify-center text-base transition-all duration-200 hover:scale-110"
                    style={{
                      background: mood === m ? 'rgba(255,23,68,0.15)' : 'rgba(255,255,255,0.02)',
                      border: mood === m ? '1px solid rgba(255,23,68,0.3)' : '1px solid rgba(255,23,68,0.06)',
                      boxShadow: mood === m ? '0 0 15px rgba(255,23,68,0.15)' : 'none',
                      transform: mood === m ? 'scale(1.1)' : 'scale(1)',
                    }}
                  >
                    {m}
                  </button>
                ))}
              </div>

              {/* Send button */}
              <button
                onClick={handleSend}
                disabled={!author.trim() || !message.trim() || sending}
                className="w-full py-2.5 rounded-full text-xs tracking-widest uppercase love-font transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-30 disabled:hover:scale-100"
                style={{
                  background: 'linear-gradient(135deg, rgba(255,23,68,0.2), rgba(255,64,129,0.15))',
                  border: '1px solid rgba(255,23,68,0.3)',
                  color: '#ff80ab',
                  boxShadow: '0 0 25px rgba(255,23,68,0.1)',
                }}
              >
                {sending ? (
                  <span className="inline-flex items-center gap-2">
                    <span
                      className="w-3 h-3 border border-rose-300/40 border-t-rose-300/80 rounded-full"
                      style={{ animation: 'notesSpin 0.6s linear infinite' }}
                    />
                    Enviando...
                  </span>
                ) : (
                  'Enviar nota ✨'
                )}
              </button>
            </div>

            {/* Divider */}
            <div className="flex items-center gap-3 mb-3">
              <div className="h-px flex-1 bg-gradient-to-r from-transparent to-rose-500/10" />
              <span className="text-rose-400/15 text-[9px] tracking-[0.3em] uppercase love-font">
                {notes.length} nota{notes.length !== 1 ? 's' : ''}
              </span>
              <div className="h-px flex-1 bg-gradient-to-l from-transparent to-rose-500/10" />
            </div>

            {/* Notes list */}
            <div
              ref={listRef}
              className="flex-1 overflow-y-auto space-y-2 min-h-0"
              style={{
                maxHeight: '280px',
                scrollbarWidth: 'none',
                msOverflowStyle: 'none',
              }}
            >
              {loading && notes.length === 0 ? (
                <div className="flex items-center justify-center py-8">
                  <span
                    className="w-4 h-4 border border-rose-300/30 border-t-rose-300/70 rounded-full"
                    style={{ animation: 'notesSpin 0.6s linear infinite' }}
                  />
                </div>
              ) : notes.length === 0 ? (
                <p className="text-center py-8 text-rose-300/20 text-xs love-font">
                  Escribe la primera nota...
                </p>
              ) : (
                notes.map((note, i) => (
                  <div
                    key={note.id}
                    className="rounded-xl px-3.5 py-3"
                    style={{
                      background: 'rgba(255,23,68,0.03)',
                      border: '1px solid rgba(255,23,68,0.06)',
                      animation: `notesFadeInUp 0.4s ease ${i < 5 ? i * 0.05 : 0}s both`,
                    }}
                  >
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-sm">{note.mood}</span>
                      <span
                        className="love-font text-[11px]"
                        style={{ color: 'rgba(255,148,171,0.5)' }}
                      >
                        {note.author}
                      </span>
                      <span
                        className="ml-auto text-[10px]"
                        style={{ color: 'rgba(255,100,130,0.2)' }}
                      >
                        {relativeTime(note.createdAt)}
                      </span>
                    </div>
                    <p
                      className="text-[13px] leading-relaxed love-font"
                      style={{ color: 'rgba(255,225,230,0.6)' }}
                    >
                      {note.message}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          <style>{`
            .love-font { font-family: 'Playfair Display', Georgia, serif; }

            @keyframes notesModalIn {
              from { opacity: 0; transform: scale(0.92) translateY(20px); }
              to { opacity: 1; transform: scale(1) translateY(0); }
            }

            @keyframes notesFadeInUp {
              from { opacity: 0; transform: translateY(10px); }
              to { opacity: 1; transform: translateY(0); }
            }

            @keyframes notesSpin {
              to { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      )}
    </>
  );
}