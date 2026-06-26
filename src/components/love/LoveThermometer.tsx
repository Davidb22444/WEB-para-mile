'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

const PEAK_KEY = 'loveThermometerPeak';

function getPeakTemperature(): number {
  if (typeof window === 'undefined') return 0;
  try {
    return parseInt(localStorage.getItem(PEAK_KEY) || '0', 10) || 0;
  } catch {
    return 0;
  }
}

function setPeakTemperature(val: number) {
  try {
    localStorage.setItem(PEAK_KEY, String(val));
  } catch {
    // ignore
  }
}

function getTempColor(temp: number): string {
  if (temp <= 20) {
    // Blue to teal
    return `linear-gradient(180deg, #60a5fa ${Math.max(0, temp * 5)}%, #3b82f6)`;
  } else if (temp <= 45) {
    // Teal to green
    const t = (temp - 20) / 25;
    const r = Math.round(96 + (34 - 96) * t);
    const g = Math.round(165 + (197 - 165) * t);
    const b = Math.round(250 + (94 - 250) * t);
    return `linear-gradient(180deg, rgb(${r},${g},${b}) 0%, rgb(${Math.max(0, r - 30)},${Math.max(0, g - 20)},${b}) 100%)`;
  } else if (temp <= 65) {
    // Green to yellow
    const t = (temp - 45) / 20;
    const r = Math.round(34 + (250 - 34) * t);
    const g = Math.round(197 + (204 - 197) * t);
    const b = Math.round(94 + (21 - 94) * t);
    return `linear-gradient(180deg, rgb(${r},${g},${b}) 0%, rgb(${Math.max(0, r - 30)},${Math.max(0, g - 20)},${Math.max(0, b - 10)}) 100%)`;
  } else if (temp <= 85) {
    // Yellow to orange
    const t = (temp - 65) / 20;
    const r = Math.round(250 + (249 - 250) * t);
    const g = Math.round(204 + (115 - 204) * t);
    const b = Math.round(21 + (22 - 21) * t);
    return `linear-gradient(180deg, rgb(${r},${g},${b}) 0%, rgb(${Math.max(0, r - 20)},${Math.max(0, g - 30)},${b}) 100%)`;
  } else {
    // Orange to red
    const t = (temp - 85) / 15;
    const r = Math.round(249 + (239 - 249) * t);
    const g = Math.round(115 + (68 - 115) * t);
    const b = Math.round(22 + (68 - 22) * t);
    return `linear-gradient(180deg, rgb(${r},${g},${b}) 0%, rgb(${Math.max(0, r - 20)},${Math.max(0, g - 20)},${b}) 100%)`;
  }
}

function getTempSolidColor(temp: number): string {
  if (temp <= 20) return '#3b82f6';
  if (temp <= 45) return '#22c55e';
  if (temp <= 65) return '#eab308';
  if (temp <= 85) return '#f97316';
  return '#ef4444';
}

function getTempGlowColor(temp: number): string {
  if (temp <= 20) return 'rgba(59,130,246,';
  if (temp <= 45) return 'rgba(34,197,94,';
  if (temp <= 65) return 'rgba(234,179,8,';
  if (temp <= 85) return 'rgba(249,115,22,';
  return 'rgba(239,68,68,';
}

function getTempLabel(temp: number): string {
  if (temp <= 15) return 'Tibio ☀️';
  if (temp <= 35) return 'Cálido 💕';
  if (temp <= 55) return 'Apasionado 🔥';
  if (temp <= 75) return 'Ardente 💥';
  return '¡Llama eterna! ❤️‍🔥';
}

function getLoveMessage(temp: number): string | null {
  if (temp >= 100) return 'Nuestro amor es infinito';
  if (temp >= 75) return '¡El amor arde con fuerza!';
  if (temp >= 50) return 'La pasión se enciende';
  if (temp >= 25) return 'El amor comienza a crecer...';
  return null;
}

export function LoveThermometer() {
  const [open, setOpen] = useState(false);
  const [temperature, setTemperature] = useState(0);
  const [peak, setPeak] = useState(0);
  const [shaking, setShaking] = useState(false);
  const [celebration, setCelebration] = useState(false);
  const [sparkles, setSparkles] = useState<{ id: number; x: number; y: number; delay: number; size: number }[]>([]);
  const sparkleIdRef = useRef(0);
  const coolingRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastHeatRef = useRef(0);
  const prevTempRef = useRef(0);

  // Load peak from localStorage
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setPeak(getPeakTemperature());
    });
    return () => cancelAnimationFrame(id);
  }, []);

  // Cooling timer: -1% every 2 seconds if not actively heated
  useEffect(() => {
    if (!open) {
      if (coolingRef.current) {
        clearInterval(coolingRef.current);
        coolingRef.current = null;
      }
      return;
    }

    coolingRef.current = setInterval(() => {
      const now = Date.now();
      if (now - lastHeatRef.current > 2500) {
        setTemperature((prev) => {
          const next = Math.max(0, prev - 1);
          prevTempRef.current = next;
          return next;
        });
      }
    }, 2000);

    return () => {
      if (coolingRef.current) {
        clearInterval(coolingRef.current);
        coolingRef.current = null;
      }
    };
  }, [open]);

  const celebrationActiveRef = useRef(false);

  // Trigger celebration
  const triggerCelebration = useCallback(() => {
    if (celebrationActiveRef.current) return;
    celebrationActiveRef.current = true;
    setCelebration(true);
    const newSparkles = Array.from({ length: 24 }, () => ({
      id: sparkleIdRef.current++,
      x: (Math.random() - 0.5) * 280,
      y: (Math.random() - 0.5) * 320,
      delay: Math.random() * 1,
      size: 12 + Math.random() * 16,
    }));
    setSparkles(newSparkles);
    setTimeout(() => {
      setSparkles([]);
      setCelebration(false);
      celebrationActiveRef.current = false;
    }, 4000);
  }, []);

  // Escape key
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open]);

  const heat = useCallback(() => {
    const increase = Math.floor(Math.random() * 13) + 3; // 3-15
    lastHeatRef.current = Date.now();
    const newTemp = Math.min(100, temperature + increase);
    prevTempRef.current = newTemp;
    setTemperature(newTemp);
    if (newTemp > peak) {
      setPeak(newTemp);
      setPeakTemperature(newTemp);
    }
    if (newTemp >= 100) {
      setTimeout(triggerCelebration, 50);
    }
    setShaking(true);
    setTimeout(() => setShaking(false), 300);
  }, [triggerCelebration, temperature, peak]);

  const reset = useCallback(() => {
    setTemperature(0);
    prevTempRef.current = 0;
    setCelebration(false);
    setSparkles([]);
  }, []);

  const solidColor = getTempSolidColor(temperature);
  const glowBase = getTempGlowColor(temperature);
  const glowOpacity = Math.min(1, temperature / 100 * 0.9);
  const bulbGlow = Math.min(1, temperature / 70);
  const label = getTempLabel(temperature);
  const loveMsg = getLoveMessage(temperature);

  // Pre-compute style values to avoid template literal parsing issues
  const modalShadow = temperature > 0
    ? `0 0 60px ${glowBase}${(glowOpacity * 0.15).toFixed(3)}), 0 0 120px ${glowBase}${(glowOpacity * 0.05).toFixed(3)})`
    : '0 0 60px rgba(255,23,68,0.1), 0 0 120px rgba(255,64,129,0.05)';
  const liquidShadow = `0 0 12px ${glowBase}${(glowOpacity * 0.4).toFixed(3)}), inset 0 2px 6px rgba(255,255,255,0.15)`;
  const bulbShadow = `0 0 ${Math.round(15 + bulbGlow * 30)}px ${glowBase}${(bulbGlow * 0.5).toFixed(3)}), 0 0 ${Math.round(30 + bulbGlow * 50)}px ${glowBase}${(bulbGlow * 0.2).toFixed(3)}), inset 0 2px 6px rgba(255,255,255,0.1)`;
  const buttonBg = temperature > 0
    ? `linear-gradient(135deg, ${glowBase}0.2), ${glowBase}0.12), rgba(255,128,171,0.08))`
    : 'rgba(255,255,255,0.03)';
  const buttonBorder = temperature > 0
    ? `1px solid ${solidColor}50`
    : '1px solid rgba(255,23,68,0.08)';
  const buttonShadow = temperature > 0
    ? `0 0 25px ${glowBase}0.1)`
    : 'none';
  const tubeShadow = `inset 0 2px 8px rgba(0,0,0,0.4), inset 0 -1px 4px rgba(0,0,0,0.3), 0 0 12px ${glowBase}${(glowOpacity * 0.1).toFixed(3)})`;

  return (
    <>
      {/* Trigger button */}
      <button
        onClick={() => setOpen(true)}
        className="mt-1 inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-full transition-all duration-300 hover:scale-105 text-rose-400/30 hover:text-rose-300/60"
        style={{ border: '1px solid rgba(255,23,68,0.08)' }}
      >
        <span className="text-xs">🌡️</span>
        <span className="text-[9px] md:text-[10px] tracking-widest uppercase love-font">
          Termómetro
        </span>
      </button>

      {/* Modal */}
      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          onClick={() => setOpen(false)}
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <div
            className="relative max-w-sm w-full rounded-2xl p-6"
            onClick={(e) => e.stopPropagation()}
            style={{
              background: 'linear-gradient(160deg, #1e0c14, #2c1222, #1e0c14)',
              border: '1px solid rgba(255,23,68,0.15)',
              boxShadow: modalShadow,
              animation: 'thermoModalIn 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            {/* Celebration sparkles */}
            {sparkles.map((s) => (
              <span
                key={s.id}
                className="absolute pointer-events-none z-20"
                style={{
                  left: '50%',
                  top: '50%',
                  fontSize: `${s.size}px`,
                  color: s.id % 4 === 0 ? '#ff4081' : s.id % 4 === 1 ? '#ff80ab' : s.id % 4 === 2 ? '#ffd1dc' : '#ffab91',
                  animation: `thermoSparkle 2.5s ease ${s.delay}s both`,
                  ['--spark-x' as string]: `${s.x}px`,
                  ['--spark-y' as string]: `${s.y}px`,
                }}
              >
                ✦
              </span>
            ))}

            {/* Close button */}
            <button
              onClick={() => setOpen(false)}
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
            <div className="relative text-center mb-5">
              <span className="text-2xl block mb-1">🌡️</span>
              <h3
                className="love-font text-base md:text-lg font-semibold mb-0.5"
                style={{
                  background: 'linear-gradient(135deg, #ff80ab, #ffd1dc, #ff4081)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                Termómetro del Amor
              </h3>
              <p className="text-rose-200/35 text-[11px] love-font">
                Calienta el termómetro con tu amor
              </p>
            </div>

            {/* Main content: thermometer + info */}
            <div className="flex items-center justify-center gap-6 mb-5">
              {/* Thermometer */}
              <div
                className="flex flex-col items-center"
                style={{
                  animation: shaking ? 'thermoShake 0.3s ease' : 'none',
                }}
              >
                {/* Temperature marks + tube container */}
                <div className="relative flex items-end" style={{ height: '250px' }}>
                  {/* Temperature marks on the right side */}
                  <div className="absolute right-full mr-2 top-0 bottom-0 flex flex-col justify-between py-1">
                    <span className="text-[8px] text-rose-300/20 love-font">100</span>
                    <span className="text-[8px] text-rose-300/20 love-font">75</span>
                    <span className="text-[8px] text-rose-300/20 love-font">50</span>
                    <span className="text-[8px] text-rose-300/20 love-font">25</span>
                    <span className="text-[8px] text-rose-300/20 love-font">0</span>
                  </div>

                  {/* Tick marks */}
                  <div className="absolute left-full ml-1.5 top-0 bottom-0 flex flex-col justify-between py-1 pointer-events-none">
                    <div className="w-1.5 h-px bg-rose-300/15" />
                    <div className="w-1.5 h-px bg-rose-300/15" />
                    <div className="w-1.5 h-px bg-rose-300/15" />
                    <div className="w-1.5 h-px bg-rose-300/15" />
                    <div className="w-1.5 h-px bg-rose-300/15" />
                  </div>

                  {/* Glass tube */}
                  <div
                    className="relative rounded-full overflow-hidden"
                    style={{
                      width: '36px',
                      height: '250px',
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      boxShadow: tubeShadow,
                    }}
                  >
                    {/* Glass highlight / reflection */}
                    <div
                      className="absolute top-0 bottom-0 left-1 w-1.5 rounded-full pointer-events-none"
                      style={{
                        background: 'linear-gradient(180deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.02) 50%, transparent 100%)',
                      }}
                    />

                    {/* Liquid fill */}
                    <div
                      className="absolute bottom-0 left-0.5 right-0.5 rounded-b-full transition-all duration-500 ease-out"
                      style={{
                        height: `${temperature}%`,
                        background: getTempColor(temperature),
                        boxShadow: liquidShadow,
                      }}
                    >
                      {/* Liquid highlight */}
                      <div
                        className="absolute top-0 left-0.5 w-1 rounded-full"
                        style={{
                          height: '60%',
                          background: 'linear-gradient(180deg, rgba(255,255,255,0.2), transparent)',
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Bulb at bottom */}
                <div
                  className="relative -mt-3 flex items-center justify-center"
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '50%',
                    background: `radial-gradient(circle at 35% 35%, rgba(255,255,255,0.15), ${solidColor} 50%, rgba(0,0,0,0.3) 100%)`,
                    boxShadow: bulbShadow,
                    border: '1px solid rgba(255,255,255,0.1)',
                    transition: 'box-shadow 0.5s ease, background 0.5s ease',
                    animation: temperature >= 90 ? 'thermoPulseGlow 1s ease-in-out infinite' : 'none',
                  }}
                >
                  {/* Bulb inner highlight */}
                  <div
                    className="absolute"
                    style={{
                      width: '12px',
                      height: '12px',
                      borderRadius: '50%',
                      top: '10px',
                      left: '12px',
                      background: 'rgba(255,255,255,0.2)',
                      filter: 'blur(2px)',
                    }}
                  />
                </div>
              </div>

              {/* Info panel */}
              <div className="flex flex-col items-center gap-3 min-w-[110px]">
                {/* Percentage */}
                <div
                  className="love-font text-3xl font-bold tabular-nums"
                  style={{
                    background: `linear-gradient(135deg, ${solidColor}, ${solidColor}cc)`,
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                    filter: `drop-shadow(0 0 ${8 + temperature * 0.15}px ${glowBase}${glowOpacity * 0.5})`,
                    transition: 'filter 0.3s ease',
                  }}
                >
                  {Math.round(temperature)}%
                </div>

                {/* Label */}
                <div
                  className="love-font text-sm text-rose-200/70 text-center leading-tight"
                  style={{
                    animation: temperature > 0 ? 'thermoFadeIn 0.5s ease both' : 'none',
                  }}
                >
                  {label}
                </div>

                {/* Love message */}
                {loveMsg && (
                  <div
                    className="text-center love-font text-[11px] leading-relaxed max-w-[120px]"
                    style={{
                      color: `${solidColor}cc`,
                      animation: 'thermoFadeIn 0.8s ease both',
                    }}
                  >
                    {loveMsg}
                  </div>
                )}

                {/* Peak */}
                {peak > 0 && (
                  <div className="text-rose-400/20 text-[9px] love-font text-center">
                    Máximo: {peak}%
                  </div>
                )}
              </div>
            </div>

            {/* Calentar button */}
            <button
              onClick={heat}
              className="w-full py-2.5 rounded-full text-xs tracking-widest uppercase love-font transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
              style={{
                background: buttonBg,
                border: buttonBorder,
                color: temperature > 0 ? solidColor : 'rgba(255,128,171,0.3)',
                boxShadow: buttonShadow,
              }}
            >
              <span className="inline-flex items-center gap-2">
                🔥 Calentar
              </span>
            </button>

            {/* Reset link */}
            <div className="text-center mt-3">
              <button
                onClick={reset}
                className="text-[9px] tracking-[0.2em] uppercase love-font transition-all duration-300 hover:text-rose-300/50"
                style={{ color: 'rgba(255,128,171,0.2)' }}
              >
                Resetear
              </button>
            </div>

            <style>{`
              @keyframes thermoModalIn {
                from { opacity: 0; transform: scale(0.92) translateY(20px); }
                to { opacity: 1; transform: scale(1) translateY(0); }
              }
              @keyframes thermoShake {
                0%, 100% { transform: translateX(0); }
                20% { transform: translateX(-3px) rotate(-1deg); }
                40% { transform: translateX(3px) rotate(1deg); }
                60% { transform: translateX(-2px) rotate(-0.5deg); }
                80% { transform: translateX(2px) rotate(0.5deg); }
              }
              @keyframes thermoPulseGlow {
                0%, 100% { transform: scale(1); }
                50% { transform: scale(1.08); }
              }
              @keyframes thermoFadeIn {
                from { opacity: 0; transform: translateY(4px); }
                to { opacity: 1; transform: translateY(0); }
              }
              @keyframes thermoSparkle {
                0% { opacity: 0; transform: translate(-50%, -50%) translate(var(--spark-x, 0), var(--spark-y, 0)) scale(0); }
                20% { opacity: 1; transform: translate(-50%, -50%) translate(var(--spark-x, 0), var(--spark-y, 0)) scale(1.4); }
                100% { opacity: 0; transform: translate(-50%, -50%) translate(var(--spark-x, 0), calc(var(--spark-y, 0) - 40px)) scale(0); }
              }
            `}</style>
          </div>
        </div>
      )}
    </>
  );
}