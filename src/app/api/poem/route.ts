import { NextRequest, NextResponse } from 'next/server';

const POEMS = [
  { style: 'rom\u00e1ntico', poem: 'Milena, tus ojos son mi amanecer,\ncada d\u00eda contigo es renacer.\nTu sonrisa es mi lugar favorito,\nencontr\u00e9 en ti mi infinito.' },
  { style: 'apasionado', poem: 'Arde en mi pecho este amor sin medida,\neres la llama que da luz a mi vida.\nCada latido te nombra en silencio,\nMilena, contigo todo es inmenso.' },
  { style: 'suave', poem: 'Como brisa que acaricia el mar,\nas\u00ed llegaste sin avisar.\nTu voz es calma, tu abrazo es paz,\nen tu amor encontr\u00e9 mi solaz.' },
  { style: 'profundo', poem: 'No hay distancia que pueda borrar\nlo que siento al mirarte, Milena.\nEres el sue\u00f1o que siempre so\u00f1\u00e9,\nla raz\u00f3n que da sentido a mi existir.' },
  { style: 'l\u00edrico', poem: 'Las estrellas cantan tu nombre al caer,\nel viento susurra que te volver\u00e9 a ver.\nMilena, musa de mi coraz\u00f3n,\neres t\u00fa mi inspiraci\u00f3n.' },
  { style: 'dulce', poem: 'Caramelo de miel y canela,\nas\u00ed de dulce eres t\u00fa, Milena.\nUn beso tuyo vale m\u00e1s que el oro,\ncontigo vivo en un sue\u00f1o dorado.' },
  { style: 'rom\u00e1ntico', poem: 'Si el mundo se acaba ma\u00f1ana,\nno importa, porque hoy tengo tu alma.\nMilena, mi amor eterno,\neres mi cielo, mi infierno y mi gobierno.' },
  { style: 'apasionado', poem: 'Quiero escribirte mil poemas,\ny que cada verso sea una promesa.\nMilena, eres mi deseo profundo,\nlo m\u00e1s hermoso de este mundo.' },
  { style: 'suave', poem: 'Tu mano en la m\u00eda, el sol al atardecer,\nno necesito nada m\u00e1s para entender\nque la vida es bella si est\u00e1s aqu\u00ed,\nMilena, siempre junto a ti.' },
  { style: 'l\u00edrico', poem: 'Eres poes\u00eda hecha mujer,\ncada palabra tuya es un placer.\nMilena, musa de mis noches,\ncontigo hasta los errores son derroches.' },
];

const POEM_STYLES = ['rom\u00e1ntico', 'apasionado', 'suave', 'profundo', 'l\u00edrico', 'dulce'];

export async function POST(req: NextRequest) {
  try {
    const { style } = await req.json();
    const poemStyle = style || POEM_STYLES[Math.floor(Math.random() * POEM_STYLES.length)];
    const filtered = POEMS.filter((p) => p.style === poemStyle);
    const selected = filtered.length > 0 ? filtered[Math.floor(Math.random() * filtered.length)] : POEMS[Math.floor(Math.random() * POEMS.length)];

    return NextResponse.json({ poem: selected.poem, style: selected.style });
  } catch {
    return NextResponse.json({ error: 'Error generando el poema' }, { status: 500 });
  }
}
