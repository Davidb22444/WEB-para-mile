'use client';

import { useEffect, useRef, useState } from 'react';

/* ═══════════════════════════════════════════
   Love Timeline Component
   ═══════════════════════════════════════════ */

interface Milestone {
  date: string;
  title: string;
  desc: string;
}

const milestones: Milestone[] = [
  { date: '1 Enero 2024', title: 'El día que todo cambió', desc: 'El primer día del año más hermoso de mi vida' },
  { date: '14 Febrero 2024', title: 'Nuestro primer San Valentín', desc: 'Un día lleno de amor y recuerdos inolvidables' },
  { date: '21 Marzo 2024', title: 'Primera aventura juntos', desc: 'Descubriendo el mundo de la mano' },
  { date: '15 Junio 2024', title: 'Noche de estrellas', desc: 'Bajo el cielo estrellado, prometimos amarnos siempre' },
  { date: '25 Diciembre 2024', title: 'Navidad juntos', desc: 'La mejor Navidad fue a tu lado' },
  { date: '1 Enero 2025', title: 'Un año de amor', desc: '365 días de pura felicidad contigo' },
];

export function LoveTimeline({ open, onClose }: {
  open: boolean;
  onClose: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => { setMounted(true); }, 50);
    return () => {
      clearTimeout(t);
      setMounted(false);
    };
  }, [open]);

  // Escape key to close
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  // Prevent body scroll when open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[150] flex items-center justify-center"
      onClick={onClose}
      style={{ animation: 'timelineIn 0.5s cubic-bezier(0.16, 1, 0.3, 1)' }}
    >
      {/* Dark glassmorphic backdrop */}
      <div className="absolute inset-0 bg-black/80 backdrop-blur-lg" />

      {/* Scrollable content */}
      <div
        ref={containerRef}
        className="relative w-full max-w-2xl mx-4 my-6 md:my-10 rounded-2xl overflow-hidden max-h-[calc(100vh-3rem)] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'linear-gradient(160deg, #1a0a12, #2a101e, #1a0a12)',
          border: '1px solid rgba(255,23,68,0.15)',
          boxShadow: '0 0 80px rgba(255,23,68,0.1), 0 0 160px rgba(255,64,129,0.05), inset 0 0 60px rgba(0,0,0,0.4)',
        }}
      >
        {/* Paper texture overlay */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ff80ab' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }} />

        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110"
          style={{
            background: 'rgba(255,23,68,0.1)',
            border: '1px solid rgba(255,23,68,0.2)',
          }}
          aria-label="Close timeline"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="text-rose-300/60">
            <path d="M1 1L13 13M13 1L1 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>

        <div className="relative p-6 md:p-10">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-2 mb-3">
              <div className="h-px w-8 md:w-12 bg-gradient-to-r from-transparent to-rose-500/20" />
              <span className="text-rose-400/30 text-lg">&#9829;</span>
              <div className="h-px w-8 md:w-12 bg-gradient-to-l from-transparent to-rose-500/20" />
            </div>
            <h2 className="love-font text-rose-200/80 text-xl md:text-2xl tracking-wider">
              Nuestra Historia
            </h2>
            <p className="text-rose-300/30 text-[10px] md:text-xs tracking-[0.2em] uppercase mt-2">
              cada momento es un recuerdo eterno
            </p>
            <div className="flex items-center justify-center gap-2 mt-3">
              <div className="h-px w-8 md:w-12 bg-gradient-to-r from-transparent to-rose-500/20" />
              <span className="text-rose-400/30 text-lg">&#9829;</span>
              <div className="h-px w-8 md:w-12 bg-gradient-to-l from-transparent to-rose-500/20" />
            </div>
          </div>

          {/* Heart decoration top */}
          <div className="text-center mb-6">
            <span className="text-rose-500/20 text-2xl">&#128151;</span>
          </div>

          {/* Timeline */}
          <div className="relative">
            {/* Center glowing line - desktop */}
            <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-px -translate-x-1/2"
              style={{
                background: 'linear-gradient(to bottom, transparent, rgba(255,23,68,0.3) 10%, rgba(255,180,200,0.25) 50%, rgba(255,23,68,0.3) 90%, transparent)',
                boxShadow: '0 0 8px rgba(255,23,68,0.15), 0 0 20px rgba(255,23,68,0.05)',
              }}
            />
            {/* Center glowing line - mobile */}
            <div className="md:hidden absolute left-5 top-0 bottom-0 w-px"
              style={{
                background: 'linear-gradient(to bottom, transparent, rgba(255,23,68,0.3) 10%, rgba(255,180,200,0.25) 50%, rgba(255,23,68,0.3) 90%, transparent)',
                boxShadow: '0 0 8px rgba(255,23,68,0.15), 0 0 20px rgba(255,23,68,0.05)',
              }}
            />

            {milestones.map((m, i) => (
              <div
                key={i}
                className={`relative flex items-start mb-8 last:mb-0
                  ${i % 2 === 0
                    ? 'md:flex-row'
                    : 'md:flex-row-reverse'
                  }
                `}
                style={{
                  opacity: mounted ? 1 : 0,
                  transform: mounted ? 'translateY(0)' : 'translateY(16px)',
                  transition: `opacity 0.6s ease ${i * 0.12}s, transform 0.6s ease ${i * 0.12}s`,
                }}
              >
                {/* Desktop layout */}
                {/* Left/Right content - alternating */}
                <div className={`hidden md:block w-[calc(50%-24px)] ${i % 2 === 0 ? 'pr-6 text-right' : 'pl-6 text-left'}`}>
                  {/* Card */}
                  <div
                    className="rounded-xl p-4 transition-all duration-300 hover:scale-[1.02]"
                    style={{
                      background: 'rgba(255,23,68,0.04)',
                      border: '1px solid rgba(255,23,68,0.12)',
                      boxShadow: '0 0 20px rgba(255,23,68,0.03), inset 0 0 20px rgba(255,23,68,0.02)',
                    }}
                  >
                    <p className="love-font text-rose-200/60 text-xs tracking-wider mb-1">{m.date}</p>
                    <h3 className="love-font text-rose-100/80 text-sm md:text-base mb-1">{m.title}</h3>
                    <p className="text-rose-100/50 text-xs leading-relaxed">{m.desc}</p>
                  </div>
                </div>

                {/* Center node - desktop */}
                <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 top-2 items-center justify-center">
                  <div
                    className="w-3 h-3 rounded-full flex items-center justify-center"
                    style={{
                      background: 'radial-gradient(circle, rgba(255,100,130,0.9), rgba(255,23,68,0.6))',
                      boxShadow: '0 0 10px rgba(255,23,68,0.5), 0 0 20px rgba(255,23,68,0.2), 0 0 40px rgba(255,23,68,0.1)',
                    }}
                  >
                    <span className="text-[6px] text-white/80 leading-none">&#9829;</span>
                  </div>
                </div>

                {/* Mobile layout */}
                {/* Node - mobile */}
                <div className="md:hidden absolute left-5 -translate-x-1/2 top-2 flex items-center justify-center">
                  <div
                    className="w-2.5 h-2.5 rounded-full flex items-center justify-center"
                    style={{
                      background: 'radial-gradient(circle, rgba(255,100,130,0.9), rgba(255,23,68,0.6))',
                      boxShadow: '0 0 8px rgba(255,23,68,0.5), 0 0 16px rgba(255,23,68,0.2)',
                    }}
                  >
                    <span className="text-[5px] text-white/80 leading-none">&#9829;</span>
                  </div>
                </div>
                {/* Card - mobile */}
                <div className="md:hidden ml-10 flex-1">
                  <div
                    className="rounded-xl p-3 transition-all duration-300 hover:scale-[1.01]"
                    style={{
                      background: 'rgba(255,23,68,0.04)',
                      border: '1px solid rgba(255,23,68,0.12)',
                      boxShadow: '0 0 15px rgba(255,23,68,0.03), inset 0 0 15px rgba(255,23,68,0.02)',
                    }}
                  >
                    <p className="love-font text-rose-200/60 text-[10px] tracking-wider mb-0.5">{m.date}</p>
                    <h3 className="love-font text-rose-100/80 text-xs mb-0.5">{m.title}</h3>
                    <p className="text-rose-100/50 text-[11px] leading-relaxed">{m.desc}</p>
                  </div>
                </div>

                {/* Empty space for the other side on desktop */}
                <div className="hidden md:block w-[calc(50%-24px)]" />
              </div>
            ))}
          </div>

          {/* Heart decoration bottom */}
          <div className="text-center mt-8">
            <span className="text-rose-500/20 text-2xl">&#128151;</span>
          </div>

          {/* Footer */}
          <div className="text-center mt-6">
            <div className="flex items-center justify-center gap-2">
              <div className="h-px w-6 bg-gradient-to-r from-transparent to-rose-500/15" />
              <span className="text-rose-400/20 text-[9px] tracking-[0.25em] uppercase love-font">
                y nuestra historia continúa...
              </span>
              <div className="h-px w-6 bg-gradient-to-l from-transparent to-rose-500/15" />
            </div>
          </div>
        </div>

        {/* Custom scrollbar */}
        <style jsx global>{`
          @keyframes timelineIn {
            from { opacity: 0; transform: scale(0.96) translateY(10px); }
            to { opacity: 1; transform: scale(1) translateY(0); }
          }
        `}</style>
      </div>
    </div>
  );
}