import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

const GENRES = ['Bolero', 'Balada', 'Salsa', 'Rom\u00e1ntica', 'Pop', 'Ranchera'];

const FALLBACK_SONGS = [
  {
    title: 'Milena, Luz de mi Camino',
    genre: 'Bolero',
    lyrics: 'Bajo la luz de la luna te pienso\nCada nota que suena te lleva\nMilena, eres el verso que el alma me escribe\nY el comp\u00e1s que mi coraz\u00f3n lleva.\n\nCoro:\nAy, Milena, dulce como la miel\nTu risa es la canci\u00f3n del ayer\nY aunque el mundo se apague y se quede sin sol\nContigo siempre ser\u00e9 feliz, mi amor.\n\nTus ojos son dos estrellas que brillan\nEn el cielo de mi serenata\nY este bolero que canto es de veras\nLa promesa de una noche perfecta.',
  },
  {
    title: 'Bailando Contigo',
    genre: 'Salsa',
    lyrics: 'Oye, Milena, cuando te miro bailar\nSiento que el ritmo se pone a vibrar\nTu cintura girando me enloquece\nY este amor en mi pecho estalla.\n\nCoro:\nBaila conmigo, Milena, baila\nQue la salsa se apodere del aire\nTus pasos me llevan a otro planeta\nY tu sonrisa me dice que pare.\n\nUn, dos, tres, dame la mano\nQue esta noche la paso contigo\nCon sabor a cari\u00f1o y abrazo\nY un ritmo que nace de puro instinto.',
  },
  {
    title: 'Eres mi Refugio',
    genre: 'Balada',
    lyrics: 'Cuando el mundo se pone oscuro\nY no encuentro ni un rayo de luz\nMe refugio en tu voz, Milena\nQue es la brisa que calma mi cruz.\n\nCoro:\nEres mi refugio, mi hogar, mi destino\nLa raz\u00f3n por la que sigo viviendo\nEn tus brazos encontr\u00e9 el para\u00edso\nY en tus labios el beso que so\u00f1\u00e9.\n\nNo importa la distancia ni el tiempo\nNi las tormentas que puedan llegar\nContigo cada d\u00eda es un regalo\nY cada noche un cuento de amar.',
  },
  {
    title: 'Coraz\u00f3n de Campo',
    genre: 'Ranchera',
    lyrics: 'Ay, Milena, mujer de mi vida\nTe juro por esta tierra que te amo\nComo el campo ama a la lluvia\nComo el caballo ama el prado.\n\nCoro:\n\u00a1Ay, ay, ay! Qu\u00e9 bonito es quererte\nCon el alma y con el coraz\u00f3n entero\nMilena, t\u00fa eres mi estrella\nLa m\u00e1s bonita de todo el sendero.\n\nCon sombrero y guitarra te canto\nEsta ranchera que naci\u00f3 del sentimiento\nSiempre ser\u00e1s mi amor verdadero\nY el lucero m\u00e1s grande de mi cielo.',
  },
  {
    title: 'Melod\u00eda de Nosotros',
    genre: 'Rom\u00e1ntica',
    lyrics: 'Hay una melod\u00eda suave en el aire\nQue solo suena cuando est\u00e1s t\u00fa, Milena\nEs el viento que acaricia tu nombre\nY los p\u00e9talos que bailan en la arena.\n\nCoro:\nEres la nota m\u00e1s bella de mi canci\u00f3n\nLa que le da sentido a mi existir\nMilena, cada d\u00eda te amo m\u00e1s fuerte\nY cada noche te sue\u00f1o sin fin.\n\nSi el piano pudiera hablar\nContar\u00eda lo que siento por ti\nUna sinfon\u00eda de besos y abrazos\nQue nunca, jam\u00e1s, dejar\u00eda de sonar.',
  },
];

let fallbackIndex = 0;

function getRandomFallback() {
  const song = FALLBACK_SONGS[fallbackIndex % FALLBACK_SONGS.length];
  fallbackIndex++;
  return { ...song };
}

export async function POST(req: NextRequest) {
  try {
    const zai = await ZAI.create();

    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: 'assistant',
          content: 'Eres un compositor de canciones de amor en espa\u00f1ol. Genera una canci\u00f3n de amor original para Milena. Responde SOLO en JSON: { "title": string, "genre": string (uno de: Bolero, Balada, Salsa, Rom\u00e1ntica, Pop, Ranchera), "lyrics": string (4-8 versos con coro) }. La canci\u00f3n debe ser rom\u00e1ntica, creativa y en espa\u00f1ol. El g\u00e9nero debe elegirse aleatoriamente. Los versos deben tener ritmo y rima donde sea posible. Incluye un coro marcado con "Coro:" al inicio. NUNCA uses markdown ni backticks. Solo JSON puro.',
        },
        {
          role: 'user',
          content: 'Genera una canci\u00f3n de amor original para Milena. Elige un g\u00e9nero aleatorio. Responde SOLO con JSON v\u00e1lido.',
        },
      ],
      thinking: { type: 'disabled' },
    });

    const raw = completion.choices[0]?.message?.content?.trim() || '';

    // Try to extract JSON from the response
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch {
      // Try regex to find JSON
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsed = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found');
      }
    }

    // Validate and sanitize
    const title = typeof parsed.title === 'string' ? parsed.title.trim() : '';
    let genre = typeof parsed.genre === 'string' ? parsed.genre.trim() : '';
    const lyrics = typeof parsed.lyrics === 'string' ? parsed.lyrics.trim() : '';

    if (!GENRES.includes(genre)) {
      genre = GENRES[Math.floor(Math.random() * GENRES.length)];
    }

    if (!title || !lyrics) {
      return NextResponse.json(getRandomFallback());
    }

    return NextResponse.json({ title, genre, lyrics });
  } catch (error) {
    console.error('Song lyrics generation error:', error);
    return NextResponse.json(getRandomFallback());
  }
}