'use client';

import { useState, useEffect, useRef } from 'react';

interface Settings {
  particleDensity: number;  // 0-100
  trailIntensity: number;  // 0-100
  shootingStarFreq: number; // 0-100
  auroraIntensity: number;  // 0-100
  cursorGlow: boolean;
}

const DEFAULT_SETTINGS: Settings = {
  particleDensity: 50,
  trailIntensity: 50,
  shootingStarFreq: 50,
  auroraIntensity: 50,
  cursorGlow: true,
};

export function useSettings() {
  const [settings, setSettingsState] = useState<Settings>(DEFAULT_SETTINGS);
  const initRef = useRef(false);

  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;
    try {
      const stored = localStorage.getItem('loveSettings');
      if (stored) {
        requestAnimationFrame(() => {
          setSettingsState((prev) => ({ ...prev, ...JSON.parse(stored) }));
        });
      }
    } catch {}
  }, []);

  const setSettings = (partial: Partial<Settings>) => {
    setSettingsState((prev) => {
      const next = { ...prev, ...partial };
      try { localStorage.setItem('loveSettings', JSON.stringify(next)); } catch {}
      return next;
    });
  };

  return { settings, setSettings };
}

export function SettingsPanel({ settings, onChange, open, onClose }: {
  settings: Settings;
  onChange: (s: Partial<Settings>) => void;
  open: boolean;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  if (!open) return null;

  const sliders: { key: keyof Settings; label: string; emoji: string }[] = [
    { key: 'particleDensity', label: 'Part\u00edculas', emoji: '\u2728' },
    { key: 'trailIntensity', label: 'Estela', emoji: '\u2728' },
    { key: 'shootingStarFreq', label: 'Estrellas fugaces', emoji: '\u2b50' },
    { key: 'auroraIntensity', label: 'Aurora', emoji: '\ud83c\udf1f' },
  ];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      onClick={onClose} style={{ animation: 'fadeIn 0.3s ease' }}>
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />

      <div className="relative max-w-xs w-full rounded-2xl p-6"
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'linear-gradient(160deg, #1a0a12, #200e18, #1a0a12)',
          border: '1px solid rgba(255,23,68,0.12)',
          boxShadow: '0 0 60px rgba(255,23,68,0.08)',
          animation: 'settingsIn 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        }}>
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-rose-200/60 text-xs tracking-[0.2em] uppercase love-font">
            Ajustes
          </h3>
          <button onClick={onClose}
            className="w-6 h-6 rounded-full flex items-center justify-center transition-all hover:scale-110"
            style={{ border: '1px solid rgba(255,23,68,0.15)' }}>
            <span className="text-rose-300/40 text-xs">&times;</span>
          </button>
        </div>

        {/* Sliders */}
        <div className="space-y-4">
          {sliders.map(({ key, label, emoji }) => (
            <div key={key}>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-rose-300/40 text-[10px] tracking-widest uppercase love-font">
                  {emoji} {label}
                </span>
                <span className="text-rose-400/25 text-[9px] tabular-nums">
                  {settings[key] as number}%
                </span>
              </div>
              <div className="relative h-1 rounded-full overflow-hidden"
                style={{ background: 'rgba(255,23,68,0.08)' }}>
                <div className="absolute inset-y-0 left-0 rounded-full transition-all duration-200"
                  style={{
                    width: `${settings[key] as number}%`,
                    background: 'linear-gradient(90deg, rgba(255,23,68,0.4), rgba(255,64,129,0.3))',
                  }} />
                <input type="range" min={0} max={100}
                  value={settings[key] as number}
                  onChange={(e) => onChange({ [key]: Number(e.target.value) })}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
              </div>
            </div>
          ))}

          {/* Toggle: cursor glow */}
          <div className="flex items-center justify-between">
            <span className="text-rose-300/40 text-[10px] tracking-widest uppercase love-font">
              &#128308; Brillo del cursor
            </span>
            <button onClick={() => onChange({ cursorGlow: !settings.cursorGlow })}
              className="w-9 h-5 rounded-full relative transition-all duration-300"
              style={{
                background: settings.cursorGlow
                  ? 'linear-gradient(90deg, rgba(255,23,68,0.5), rgba(255,64,129,0.4))'
                  : 'rgba(255,255,255,0.05)',
                border: `1px solid ${settings.cursorGlow ? 'rgba(255,23,68,0.3)' : 'rgba(255,255,255,0.08)'}`,
              }}>
              <div className="absolute top-0.5 w-3.5 h-3.5 rounded-full transition-all duration-300"
                style={{
                  left: settings.cursorGlow ? '17px' : '2px',
                  background: settings.cursorGlow ? '#ff4081' : 'rgba(255,255,255,0.2)',
                  boxShadow: settings.cursorGlow ? '0 0 6px rgba(255,23,68,0.5)' : 'none',
                }} />
            </button>
          </div>
        </div>

        {/* Reset */}
        <div className="mt-5 text-center">
          <button onClick={() => onChange(DEFAULT_SETTINGS)}
            className="text-rose-500/20 text-[9px] tracking-widest uppercase love-font hover:text-rose-400/40 transition-colors">
            Restablecer
          </button>
        </div>

        <style>{`
          @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
          @keyframes settingsIn { from { opacity: 0; transform: scale(0.9) translateY(15px); } to { opacity: 1; transform: scale(1) translateY(0); } }
          .love-font { font-family: 'Playfair Display', Georgia, serif; }
          input[type=range]::-webkit-slider-thumb {
            -webkit-appearance: none;
            width: 12px; height: 12px; border-radius: 50%;
            background: #ff4081;
            box-shadow: 0 0 8px rgba(255,64,129,0.5);
            cursor: pointer;
          }
          input[type=range]::-moz-range-thumb {
            width: 12px; height: 12px; border-radius: 50%;
            background: #ff4081; border: none;
            box-shadow: 0 0 8px rgba(255,64,129,0.5);
            cursor: pointer;
          }
        `}</style>
      </div>
    </div>
  );
}