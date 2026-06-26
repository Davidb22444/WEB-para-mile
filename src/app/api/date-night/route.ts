import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

const MOODS = ['🌙', '🍷', '🌸', '🏠', '🎵'];

export async function POST(req: NextRequest) {
  try {
    const zai = await ZAI.create();

    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: 'assistant',
          content: `Eres un romántico creativo que sugiere ideas únicas e inolvidables para citas nocturnas en español. NUNCA repitas ideas. Cada sugerencia debe ser diferente, detallada y emocionante. Responde SIEMPRE en formato JSON válido sin texto adicional, sin markdown, sin backticks. El JSON debe tener exactamente esta estructura:
{ "title": "...", "desc": "...", "mood": "🌙", "vibe": "..." }
- "title": nombre creativo de la cita (2-6 palabras)
- "desc": descripción detallada de la actividad en 2-3 oraciones románticas en español
- "mood": SOLO uno de estos emojis exactos: "🌙" (romántico), "🍷" (elegante), "🌸" (aventuroso), "🏠" (acogedor), "🎵" (divertido)
- "vibe": una palabra o frase corta que describa la energía de la cita (en español, 1-3 palabras)`,
        },
        {
          role: 'user',
          content: `Genera una idea creativa y única para una cita nocturna romántica. Elige un mood aleatorio entre: "🌙" (romántico), "🍷" (elegante), "🌸" (aventuroso), "🏠" (acogedor), "🎵" (divertido). Responde SOLO con el JSON, nada más.`,
        },
      ],
      thinking: { type: 'disabled' },
    });

    const raw = completion.choices[0]?.message?.content?.trim() || '';

    // Try to extract JSON from the response
    let parsed;
    try {
      // Try direct parse first
      parsed = JSON.parse(raw);
    } catch {
      // Try to find JSON in the response
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsed = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found');
      }
    }

    // Validate structure
    const title = typeof parsed.title === 'string' ? parsed.title : '';
    const desc = typeof parsed.desc === 'string' ? parsed.desc : '';
    const mood = MOODS.includes(parsed.mood) ? parsed.mood : '🌙';
    const vibe = typeof parsed.vibe === 'string' ? parsed.vibe : 'Especial';

    if (!title || !desc) {
      return NextResponse.json({ error: 'No se pudo generar la idea' }, { status: 500 });
    }

    return NextResponse.json({ title, desc, mood, vibe });
  } catch (error) {
    console.error('Date night generation error:', error);
    return NextResponse.json({ error: 'Error generando la cita' }, { status: 500 });
  }
}