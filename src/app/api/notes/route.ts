import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

const VALID_MOODS = ['❤️', '💕', '🔥', '✨', '🌙', '🌹'];

export async function GET() {
  try {
    const notes = await db.loveNote.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    return NextResponse.json(notes);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch notes' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { author, message, mood } = body;

    if (!author || typeof author !== 'string' || author.trim().length === 0) {
      return NextResponse.json({ error: 'Author is required' }, { status: 400 });
    }
    if (author.length > 30) {
      return NextResponse.json({ error: 'Author must be 30 characters or less' }, { status: 400 });
    }
    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }
    if (message.length > 300) {
      return NextResponse.json({ error: 'Message must be 300 characters or less' }, { status: 400 });
    }
    if (mood && !VALID_MOODS.includes(mood)) {
      return NextResponse.json(
        { error: 'Mood must be one of: ❤️, 💕, 🔥, ✨, 🌙, 🌹' },
        { status: 400 },
      );
    }

    const note = await db.loveNote.create({
      data: {
        author: author.trim(),
        message: message.trim(),
        mood: mood || '❤️',
      },
    });

    return NextResponse.json(note, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to create note' }, { status: 500 });
  }
}