'use client';

import { useState } from 'react';

interface PoemData {
  poem: string;
  style: string;
}

export function PoemGenerator() {
  const [poem, setPoem] = useState<PoemData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [history, setHistory] = useState<PoemData[]>([]);
  const [expanded, setExpanded] = useState(false);

  const generate = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/poem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Milena' }),
      });
      const data = await res.json();
      if (data.error) {
        setError(data.error);
        return;
      }
      setPoem(data);
      setExpanded(true);
      setHistory((prev) => [data, ...prev].slice(0, 5));
    } catch {
      setError('Error de conexi\u00f3n');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center" style={{ animation: 'fadeInUp 0.6s ease both' }}>
        <div className="flex items-center justify-center gap-2 mb-2">
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} className="text-rose-400/60 text-sm"
              style={{ animation: `dotBounce 1.2s ease-in-out ${i * 0.15}s infinite` }}>&#9829;</span>
          ))}
        </div>
        <p className="text-rose-400/30 text-[10px] tracking-[0.2em] uppercase love-font">
          escribiendo para ti...
        </p>
        <style>{`@keyframes dotBounce { 0%,100%{transform:translateY(0);opacity:0.3}50%{transform:translateY(-6px);opacity:1} }`}</style>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-2">
      {poem && expanded && (
        <div className="text-center max-w-sm mx-auto px-4" style={{ animation: 'fadeInUp 0.8s ease both' }}>
          <div className="relative">
            <button onClick={() => setExpanded(false)}
              className="absolute -top-1 -right-1 z-10 w-6 h-6 rounded-full flex items-center justify-center transition-all hover:scale-110"
              style={{ background: 'rgba(255,23,68,0.1)', border: '1px solid rgba(255,23,68,0.15)' }}>
              <span className="text-rose-400/60 text-xs leading-none">&times;</span>
            </button>
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 text-rose-400/30 text-[9px] tracking-[0.3em] uppercase love-font">
              {poem.style}
            </div>
            <div className="pt-3 pb-1.5 px-5 rounded-xl relative" style={{
              background: 'linear-gradient(160deg, rgba(255,23,68,0.04), rgba(255,64,129,0.03), transparent)',
              border: '1px solid rgba(255,23,68,0.06)',
            }}>
              <span className="absolute top-2 left-3 text-rose-500/10 text-2xl leading-none love-font select-none">&ldquo;</span>
              <span className="absolute bottom-1 right-3 text-rose-500/10 text-2xl leading-none love-font select-none">&rdquo;</span>
              <p className="text-rose-200/45 text-xs md:text-sm leading-relaxed italic love-font whitespace-pre-line">
                {poem.poem}
              </p>
            </div>
            <div className="flex items-center justify-center gap-1 mt-1.5">
              {[0, 1, 2].map((i) => (
                <div key={i} className="w-1 h-1 rounded-full" style={{
                  background: `rgba(255,128,171,${0.15 + i * 0.05})`,
                }} />
              ))}
            </div>
          </div>
        </div>
      )}

      {error && (
        <p className="text-rose-500/40 text-[10px] love-font">{error}</p>
      )}

      <button onClick={generate} disabled={loading}
        className="group relative inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-full transition-all duration-300 hover:scale-105"
        style={{
          background: 'linear-gradient(135deg, rgba(255,64,129,0.08), rgba(255,128,171,0.06))',
          border: '1px solid rgba(255,64,129,0.12)',
        }}>
        <span className="text-xs transition-transform duration-300 group-hover:rotate-12">&#9998;</span>
        <span className="text-rose-400/30 hover:text-rose-300/50 text-[9px] md:text-[10px] tracking-widest uppercase love-font transition-colors">
          {poem ? 'Nuevo poema' : 'Poema para ti'}
        </span>
      </button>

      {history.length > 1 && poem && (
        <div className="flex gap-1 justify-center mt-0.5">
          {history.slice(0, 3).map((_, i) => (
            <div key={i} className="w-1.5 h-1.5 rounded-full transition-all" style={{
              background: i === 0 ? 'rgba(255,64,129,0.5)' : 'rgba(255,64,129,0.15)',
            }} />
          ))}
        </div>
      )}

      <style jsx global>{`
        .love-font { font-family: 'Playfair Display', Georgia, serif; }
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(15px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
}