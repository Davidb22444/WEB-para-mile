import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

const POEM_STYLES = [
  'rom\u00e1ntico', 'apasionado', 'suave', 'profundo', 'l\u00edrico', 'dulce',
];

export async function POST(req: NextRequest) {
  try {
    const { style, name } = await req.json();
    const poemStyle = style || POEM_STYLES[Math.floor(Math.random() * POEM_STYLES.length)];
    const targetName = name || 'Milena';

    const zai = await ZAI.create();

    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: 'assistant',
          content: `Eres un poeta rom\u00e1ntico que escribe poemas cortos y hermosos en espa\u00f1ol. Tus poemas son de 4-8 l\u00edneas, emotivos y sinceros. NUNCA incluyas t\u00edtulos, solo el poema. NUNCA uses comillas ni formato markdown. Solo texto puro con saltos de l\u00ednea. El poema debe ser estilo "${poemStyle}" y estar dedicado a "${targetName}".`,
        },
        {
          role: 'user',
          content: `Escribe un poema de amor estilo ${poemStyle} para ${targetName}. M\u00e1ximo 8 l\u00edneas.`,
        },
      ],
      thinking: { type: 'disabled' },
    });

    const poem = completion.choices[0]?.message?.content?.trim() || '';
    if (!poem) {
      return NextResponse.json({ error: 'No se pudo generar el poema' }, { status: 500 });
    }

    return NextResponse.json({ poem, style: poemStyle });
  } catch (error) {
    console.error('Poem generation error:', error);
    return NextResponse.json({ error: 'Error generando el poema' }, { status: 500 });
  }
}