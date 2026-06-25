'use client';

import { useState, useEffect, useRef } from 'react';

export function MessageEditor() {
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState('');
  const [saved, setSaved] = useState('');
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const initRef = useRef(false);

  // Load saved message once
  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;
    const stored = (() => { try { return localStorage.getItem('loveMessage'); } catch { return null; } })();
    if (stored) {
      // Defer to avoid setState-in-effect lint: use requestAnimationFrame
      requestAnimationFrame(() => { setMessage(stored); setSaved(stored); });
    }
  }, []);

  useEffect(() => {
    if (editing && inputRef.current) inputRef.current.focus();
  }, [editing]);

  const handleSave = () => {
    setSaved(message);
    try { localStorage.setItem('loveMessage', message); } catch {}
    setEditing(false);
  };

  if (editing) {
    return (
      <div className="fixed inset-0 z-[110] flex items-center justify-center p-4" onClick={() => setEditing(false)}>
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
        <div className="relative max-w-md w-full rounded-2xl p-6 md:p-8"
          onClick={(e) => e.stopPropagation()}
          style={{
            background: 'linear-gradient(160deg, #1e0c14, #2c1222, #1e0c14)',
            border: '1px solid rgba(255,23,68,0.15)',
            boxShadow: '0 0 60px rgba(255,23,68,0.1)',
            animation: 'msgSlideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
          }}>
          <h3 className="text-center text-rose-200/80 text-sm tracking-[0.2em] uppercase mb-4 love-font">
            Escribe tu mensaje
          </h3>
          <textarea ref={inputRef} value={message} onChange={(e) => setMessage(e.target.value)}
            placeholder="Escribe algo bonito para Milena..."
            rows={4} maxLength={200}
            className="w-full bg-black/30 rounded-xl p-4 text-rose-100/90 text-sm leading-relaxed resize-none outline-none love-font placeholder:text-rose-400/20"
            style={{ border: '1px solid rgba(255,23,68,0.15)' }}
          />
          <p className="text-right text-rose-500/30 text-[10px] mt-1">{message.length}/200</p>
          <div className="flex gap-3 mt-4 justify-center">
            <button onClick={() => setEditing(false)}
              className="px-5 py-2 rounded-full text-xs tracking-wider uppercase transition-all hover:scale-105 love-font"
              style={{ border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)' }}>
              Cancelar
            </button>
            <button onClick={handleSave}
              className="px-5 py-2 rounded-full text-xs tracking-wider uppercase transition-all hover:scale-105 love-font"
              style={{
                background: 'linear-gradient(135deg, rgba(255,23,68,0.25), rgba(255,64,129,0.2))',
                border: '1px solid rgba(255,23,68,0.3)', color: '#ff80ab',
              }}>
              Guardar &#9829;
            </button>
          </div>
          <style>{`
            @keyframes msgSlideIn { from { opacity: 0; transform: translateY(20px) scale(0.95); } to { opacity: 1; transform: translateY(0) scale(1); } }
            .love-font { font-family: 'Playfair Display', Georgia, serif; }
          `}</style>
        </div>
      </div>
    );
  }

  return (
    <>
      {saved && (
        <div className="text-center mt-3" style={{ animation: 'fadeInUp 0.8s ease both' }}>
          <p className="text-rose-200/40 text-xs md:text-sm italic love-font max-w-sm mx-auto leading-relaxed px-4">
            &ldquo;{saved}&rdquo;
          </p>
        </div>
      )}
      <button onClick={() => setEditing(true)} aria-label="Escribir mensaje"
        className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-full transition-all duration-300 hover:scale-105 text-rose-400/30 hover:text-rose-300/60"
        style={{ border: '1px solid rgba(255,23,68,0.08)' }}>
        <span className="text-xs">&#9998;</span>
        <span className="text-[9px] md:text-[10px] tracking-widest uppercase love-font">
          {saved ? 'Editar mensaje' : 'Escribir mensaje'}
        </span>
      </button>
      <style jsx global>{`
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(15px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </>
  );
}