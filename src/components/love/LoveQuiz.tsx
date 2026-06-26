'use client';

import { useState, useCallback, useRef, useEffect } from 'react';

const QUIZ_QUESTIONS = [
  { q: '\u00bfCu\u00e1l es el lenguaje del amor de Milena?', options: ['Palabras de afirmaci\u00f3n', 'Tiempo de calidad', 'Toque f\u00edsico', 'Actos de servicio'] },
  { q: '\u00bfQu\u00e9 momento juntos es el m\u00e1s especial?', options: ['Caminar bajo la lluvia', 'Cocinar juntos', 'Ver atardeceres', 'Conversar hasta el amanecer'] },
  { q: '\u00bfQu\u00e9 canci\u00f3n describe su amor?', options: ['Una balada rom\u00e1ntica', 'Una canción de amor eterno', 'Una meloda suave', 'Una canci\u00f3n alegre juntos'] },
  { q: '\u00bfCu\u00e1l es su aventura so\u00f1ada?', options: ['Viajar por Europa', 'Una caba\u00f1a en la monta\u00f1a', 'Ver el norte juntos', 'Un crucero rom\u00e1ntico'] },
  { q: '\u00bfQu\u00e9 significa Milena para ti?', options: ['Mi hogar', 'Mi mejor amiga', 'Mi todo', 'Mi raz\u00f3n de sonre\u00edr'] },
];

interface QuizAnswer {
  question: number;
  answer: number;
}

export function LoveQuiz() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0); // 0 = intro, 1..5 = questions, 6 = result
  const [answers, setAnswers] = useState<QuizAnswer[]>([]);
  const [score, setScore] = useState(0);
  const [calculating, setCalculating] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  const startQuiz = useCallback(() => {
    setStep(1);
    setAnswers([]);
    setScore(0);
  }, []);

  const selectAnswer = useCallback((qIdx: number, aIdx: number) => {
    const newAnswers = [...answers.filter(a => a.question !== qIdx), { question: qIdx, answer: aIdx }];
    setAnswers(newAnswers);
    if (qIdx < QUIZ_QUESTIONS.length) {
      setStep(qIdx + 1);
    } else {
      // Calculate score (all answers are "correct" for love - but we make it fun)
      setCalculating(true);
      setTimeout(() => {
        const base = 85 + Math.floor(Math.random() * 15);
        setScore(base);
        setStep(QUIZ_QUESTIONS.length + 1);
        setCalculating(false);
      }, 2500);
    }
  }, [answers]);

  const restartQuiz = useCallback(() => {
    setStep(0);
    setAnswers([]);
    setScore(0);
  }, []);

  // Escape key for intro modal
  useEffect(() => {
    if (step !== 0 || !open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); setStep(0); } };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [step, open]);

  // Escape key for question screens
  useEffect(() => {
    if (step === 0 || step === QUIZ_QUESTIONS.length + 1 || calculating) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); setStep(0); } };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [step, calculating]);

  // Intro screen
  if (step === 0) {
    return (
      <>
        <button onClick={() => setOpen(true)}
          className="mt-1 inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-full transition-all duration-300 hover:scale-105 text-rose-400/30 hover:text-rose-300/60"
          style={{ border: '1px solid rgba(255,23,68,0.08)' }}>
          <span className="text-xs">&#128141;</span>
          <span className="text-[9px] md:text-[10px] tracking-widest uppercase love-font">
            Quiz del amor
          </span>
        </button>

        {open && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" onClick={() => { setOpen(false); setStep(0); }}>
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <div className="relative max-w-sm w-full rounded-2xl p-8 text-center"
              onClick={(e) => e.stopPropagation()}
              style={{
                background: 'linear-gradient(160deg, #1e0c14, #2c1222, #1e0c14)',
                border: '1px solid rgba(255,23,68,0.15)',
                boxShadow: '0 0 60px rgba(255,23,68,0.1), 0 0 120px rgba(255,64,129,0.05)',
                animation: 'quizIn 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
              }}>
              {/* Decorative hearts */}
              <div className="absolute top-4 left-4 text-rose-500/10 text-2xl" style={{ animation: 'softPulse 3s ease-in-out infinite' }}>&#9829;</div>
              <div className="absolute top-4 right-4 text-rose-500/10 text-2xl" style={{ animation: 'softPulse 3s ease-in-out infinite 1s' }}>&#9829;</div>
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-rose-500/10 text-xl" style={{ animation: 'softPulse 3s ease-in-out infinite 0.5s' }}>&#9829;</div>

              <span className="text-4xl block mb-3">&#128141;</span>
              <h3 className="text-rose-200/80 text-base md:text-lg font-semibold love-font mb-2" style={{
                background: 'linear-gradient(135deg, #ff80ab, #ffd1dc, #ff4081)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
              }}>
                Quiz del Amor
              </h3>
              <p className="text-rose-200/40 text-xs love-font mb-6 leading-relaxed">
                \u00bfCu\u00e1nto sabes sobre el amor que compartes con Milena?
              </p>
              <div className="flex items-center justify-center gap-2 mb-6">
                <div className="h-px w-12 bg-gradient-to-r from-transparent to-rose-400/20" />
                <span className="text-rose-400/25 text-[9px] tracking-[0.3em] uppercase">5 preguntas</span>
                <div className="h-px w-12 bg-gradient-to-l from-transparent to-rose-400/20" />
              </div>
              <button onClick={() => { setOpen(false); startQuiz(); }}
                className="px-8 py-2.5 rounded-full text-xs tracking-widest uppercase love-font transition-all duration-300 hover:scale-105 active:scale-95"
                style={{
                  background: 'linear-gradient(135deg, rgba(255,23,68,0.2), rgba(255,64,129,0.15))',
                  border: '1px solid rgba(255,23,68,0.3)',
                  color: '#ff80ab',
                  boxShadow: '0 0 20px rgba(255,23,68,0.1)',
                }}>
                Comenzar &#9829;
              </button>
            </div>
            <style>{`
              @keyframes quizIn { from { opacity: 0; transform: scale(0.9) translateY(20px); } to { opacity: 1; transform: scale(1) translateY(0); } }
              @keyframes softPulse { 0%,100%{opacity:0.1;transform:scale(1)}50%{opacity:0.3;transform:scale(1.15)} }
              .love-font { font-family: 'Playfair Display', Georgia, serif; }
            `}</style>
          </div>
        )}
        <style jsx global>{`.love-font { font-family: 'Playfair Display', Georgia, serif; }`}</style>
      </>
    );
  }

  // Calculating screen
  if (calculating) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
        <div className="relative text-center" style={{ animation: 'quizIn 0.5s ease' }}>
          <div className="flex items-center justify-center gap-3 mb-4">
            {[0, 1, 2, 3, 4].map((i) => (
              <span key={i} className="text-rose-400/60 text-2xl"
                style={{ animation: `heartBounce 0.8s ease-in-out ${i * 0.12}s infinite` }}>&#9829;</span>
            ))}
          </div>
          <p className="text-rose-200/50 text-xs tracking-[0.2em] uppercase love-font">
            calculando el amor...
          </p>
          <style>{`
            @keyframes quizIn { from { opacity: 0; transform: scale(0.9); } to { opacity: 1; transform: scale(1); } }
            @keyframes heartBounce { 0%,100%{transform:scale(1) translateY(0)}50%{transform:scale(1.3) translateY(-8px)} }
            .love-font { font-family: 'Playfair Display', Georgia, serif; }
          `}</style>
        </div>
      </div>
    );
  }

  // Result screen
  if (step === QUIZ_QUESTIONS.length + 1) {
    const messages = score >= 95
      ? { title: 'Amor Perfecto', msg: 'Su amor es verdaderamente extraordinario. Milena es la persona m\u00e1s afortunada del mundo.', emoji: '\ud83e\ude77' }
      : score >= 90
      ? { title: 'Amor Incre\u00edble', msg: 'Un amor tan bonito como el de ustedes solo ocurre una vez en la vida.', emoji: '\ud83d\udc95' }
      : { title: 'Amor Hermoso', msg: 'Cada d\u00eda juntos hace que su amor sea m\u00e1s fuerte y profundo.', emoji: '\ud83e\ude77' };

    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" onClick={restartQuiz}>
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
        <div ref={resultRef} className="relative max-w-sm w-full rounded-2xl p-8 text-center"
          onClick={(e) => e.stopPropagation()}
          style={{
            background: 'linear-gradient(160deg, #1e0c14, #2c1222, #1e0c14)',
            border: '1px solid rgba(255,23,68,0.15)',
            boxShadow: '0 0 80px rgba(255,23,68,0.15)',
            animation: 'quizIn 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
          }}>
          <span className="text-5xl block mb-3">{messages.emoji}</span>
          <h3 className="text-rose-200/80 text-lg font-bold love-font mb-1" style={{
            background: 'linear-gradient(135deg, #ff80ab, #ffd1dc, #ff4081)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
          }}>{messages.title}</h3>
          <p className="text-rose-200/40 text-xs love-font mb-5 leading-relaxed">{messages.msg}</p>

          {/* Score circle */}
          <div className="relative w-28 h-28 mx-auto mb-5">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,23,68,0.08)" strokeWidth="4" />
              <circle cx="50" cy="50" r="42" fill="none"
                stroke="url(#scoreGrad)" strokeWidth="4" strokeLinecap="round"
                strokeDasharray={`${score * 2.64} 264`}
                style={{ animation: 'scoreReveal 1.5s ease 0.3s both' }} />
              <defs>
                <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#ff1744" />
                  <stop offset="100%" stopColor="#ff80ab" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-3xl font-bold love-font" style={{
                background: 'linear-gradient(135deg, #ff4081, #ff80ab)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
              }}>{score}%</span>
            </div>
          </div>

          <div className="flex gap-3 justify-center">
            <button onClick={restartQuiz}
              className="px-5 py-2 rounded-full text-xs tracking-wider uppercase transition-all hover:scale-105 love-font"
              style={{ border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)' }}>
              Reintentar
            </button>
            <button onClick={() => { setOpen(false); restartQuiz(); }}
              className="px-5 py-2 rounded-full text-xs tracking-wider uppercase transition-all hover:scale-105 love-font"
              style={{
                background: 'linear-gradient(135deg, rgba(255,23,68,0.2), rgba(255,64,129,0.15))',
                border: '1px solid rgba(255,23,68,0.3)', color: '#ff80ab',
              }}>
              Cerrar &#9829;
            </button>
          </div>
          <style>{`
            @keyframes quizIn { from { opacity: 0; transform: scale(0.9) translateY(20px); } to { opacity: 1; transform: scale(1) translateY(0); } }
            @keyframes scoreReveal { from { stroke-dasharray: 0 264; } to { stroke-dasharray: ${score * 2.64} 264; } }
            .love-font { font-family: 'Playfair Display', Georgia, serif; }
          `}</style>
        </div>
      </div>
    );
  }

  // Question screen
  const currentQ = QUIZ_QUESTIONS[step - 1];
  const progress = (step / QUIZ_QUESTIONS.length) * 100;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div className="relative max-w-sm w-full rounded-2xl p-6 md:p-8"
        style={{
          background: 'linear-gradient(160deg, #1e0c14, #2c1222, #1e0c14)',
          border: '1px solid rgba(255,23,68,0.15)',
          boxShadow: '0 0 60px rgba(255,23,68,0.1)',
          animation: 'quizIn 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        }}>
        {/* Progress bar */}
        <div className="mb-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-rose-400/30 text-[9px] tracking-[0.2em] uppercase love-font">
              Pregunta {step} / {QUIZ_QUESTIONS.length}
            </span>
            <span className="text-rose-500/20 text-[9px] tabular-nums">{Math.round(progress)}%</span>
          </div>
          <div className="h-0.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,23,68,0.08)' }}>
            <div className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${progress}%`,
                background: 'linear-gradient(90deg, rgba(255,23,68,0.5), rgba(255,128,171,0.4))',
                boxShadow: '0 0 8px rgba(255,23,68,0.3)',
              }} />
          </div>
        </div>

        {/* Question */}
        <p className="text-rose-100/70 text-sm md:text-base love-font mb-6 leading-relaxed text-center min-h-[3rem] flex items-center justify-center">
          {currentQ.q}
        </p>

        {/* Options */}
        <div className="space-y-2.5">
          {currentQ.options.map((opt, i) => {
            const selected = answers.some(a => a.question === step && a.answer === i);
            return (
              <button key={i} onClick={() => selectAnswer(step, i)}
                className="w-full text-left px-4 py-3 rounded-xl text-rose-200/60 text-xs md:text-sm love-font transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
                style={{
                  background: selected
                    ? 'linear-gradient(135deg, rgba(255,23,68,0.2), rgba(255,64,129,0.15))'
                    : 'rgba(255,255,255,0.02)',
                  border: `1px solid ${selected ? 'rgba(255,23,68,0.35)' : 'rgba(255,23,68,0.08)'}`,
                  boxShadow: selected ? '0 0 15px rgba(255,23,68,0.1), inset 0 0 15px rgba(255,23,68,0.05)' : 'none',
                  color: selected ? '#ff80ab' : 'rgba(253,232,239,0.5)',
                }}>
                <span className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] flex-shrink-0"
                    style={{
                      border: `1px solid ${selected ? 'rgba(255,23,68,0.4)' : 'rgba(255,23,68,0.15)'}`,
                      color: selected ? '#ff4081' : 'rgba(255,128,171,0.4)',
                    }}>
                    {selected ? '\u2665' : String.fromCharCode(65 + i)}
                  </span>
                  {opt}
                </span>
              </button>
            );
          })}
        </div>

        <style>{`
          @keyframes quizIn { from { opacity: 0; transform: scale(0.95) translateY(10px); } to { opacity: 1; transform: scale(1) translateY(0); } }
          .love-font { font-family: 'Playfair Display', Georgia, serif; }
        `}</style>
      </div>
    </div>
  );
}