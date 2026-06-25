'use client';

import { useState, useEffect, useCallback } from 'react';

const GALLERY_IMAGES = [
  { src: '/gallery/roses.png', caption: 'Rosas para ti' },
  { src: '/gallery/sunset.png', caption: 'Atardeceres juntos' },
  { src: '/gallery/garden.png', caption: 'Nuestro jard\u00edn secreto' },
  { src: '/gallery/dinner.png', caption: 'Cenas rom\u00e1nticas' },
  { src: '/gallery/stars.png', caption: 'Bajo las estrellas' },
  { src: '/gallery/hearts.png', caption: 'Momentos \u00edntimos' },
  { src: '/gallery/lake.png', caption: 'Nuestro lago del coraz\u00f3n' },
  { src: '/gallery/cafe.png', caption: 'Noches en Par\u00eds' },
];

export function GalleryModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [idx, setIdx] = useState(0);
  const [direction, setDirection] = useState(0);

  const goNext = useCallback(() => {
    setDirection(1);
    setIdx((i) => (i + 1) % GALLERY_IMAGES.length);
  }, []);

  const goPrev = useCallback(() => {
    setDirection(-1);
    setIdx((i) => (i - 1 + GALLERY_IMAGES.length) % GALLERY_IMAGES.length);
  }, []);

  // Keyboard nav inside modal
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, goNext, goPrev, onClose]);

  // Auto-advance every 5s
  useEffect(() => {
    if (!open) return;
    const t = setInterval(goNext, 5000);
    return () => clearInterval(t);
  }, [open, goNext]);

  if (!open) return null;

  const img = GALLERY_IMAGES[idx];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      onClick={onClose} style={{ animation: 'fadeIn 0.4s ease' }}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-md" />

      <div className="relative max-w-2xl w-full" onClick={(e) => e.stopPropagation()}
        style={{ animation: 'gallerySlideIn 0.5s cubic-bezier(0.16, 1, 0.3, 1)' }}>
        {/* Image container */}
        <div className="relative rounded-2xl overflow-visible" style={{
          border: '1px solid rgba(255,23,68,0.15)',
          boxShadow: '0 0 60px rgba(255,23,68,0.1), 0 0 120px rgba(255,64,129,0.05)',
        }}>
          <div className="relative aspect-[3/4] sm:aspect-[4/5] md:aspect-[3/4] bg-black/50 rounded-2xl overflow-hidden">
            <img src={img.src} alt={img.caption}
              key={idx}
              className="absolute inset-0 w-full h-full object-cover"
              style={{
                animation: 'imgCrossfade 0.8s ease',
              }} />
            {/* Bottom gradient overlay */}
            <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black/80 to-transparent" />
            {/* Caption */}
            <div className="absolute bottom-0 left-0 right-0 p-6">
              <p className="text-white text-lg md:text-xl font-light love-font tracking-wide" style={{ textShadow: '0 2px 12px rgba(0,0,0,0.8), 0 0 20px rgba(0,0,0,0.6), 0 0 40px rgba(0,0,0,0.4)' }}>{img.caption}</p>
              <div className="flex items-center gap-3 mt-2">
                <div className="h-px flex-1 bg-gradient-to-r from-transparent to-white/20" />
                <p className="text-white/40 text-[10px] tracking-[0.25em] uppercase">
                  {idx + 1} / {GALLERY_IMAGES.length}
                </p>
                <div className="h-px flex-1 bg-gradient-to-l from-transparent to-white/20" />
              </div>
            </div>
          </div>
        </div>

        {/* Close button */}
        <button onClick={onClose}
          className="absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110 z-20"
          style={{ background: 'rgba(20,5,10,0.8)', border: '1px solid rgba(255,23,68,0.3)' }}>
          <span className="text-rose-300/80 text-sm">&times;</span>
        </button>

        {/* Nav buttons */}
        <button onClick={(e) => { e.stopPropagation(); goPrev(); }}
          className="absolute left-2 md:-left-14 top-1/2 -translate-y-1/2 w-11 h-11 md:w-12 md:h-12 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110 z-10"
          style={{ background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.2)', backdropFilter: 'blur(12px)', boxShadow: '0 0 20px rgba(0,0,0,0.5)' }}>
          <span className="text-white text-xl drop-shadow-lg">&#8249;</span>
        </button>
        <button onClick={(e) => { e.stopPropagation(); goNext(); }}
          className="absolute right-2 md:-right-14 top-1/2 -translate-y-1/2 w-11 h-11 md:w-12 md:h-12 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110 z-10"
          style={{ background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.2)', backdropFilter: 'blur(12px)', boxShadow: '0 0 20px rgba(0,0,0,0.5)' }}>
          <span className="text-white text-xl drop-shadow-lg">&#8250;</span>
        </button>

        {/* Dots indicator */}
        <div className="flex justify-center gap-2 mt-4">
          {GALLERY_IMAGES.map((_, i) => (
            <button key={i} onClick={(e) => { e.stopPropagation(); setDirection(i > idx ? 1 : -1); setIdx(i); }}
              className="w-2 h-2 rounded-full transition-all duration-300"
              style={{
                background: i === idx ? 'rgba(255,80,120,0.9)' : 'rgba(255,255,255,0.2)',
                transform: i === idx ? 'scale(1.3)' : 'scale(1)',
                boxShadow: i === idx ? '0 0 8px rgba(255,80,120,0.5)' : 'none',
              }} />
          ))}
        </div>

        </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes gallerySlideIn { from { opacity: 0; transform: scale(0.92) translateY(20px); } to { opacity: 1; transform: scale(1) translateY(0); } }
        @keyframes imgCrossfade { from { opacity: 0; } to { opacity: 1; } }
        .love-font { font-family: 'Playfair Display', Georgia, serif; }
      `}</style>
    </div>
  );
}