// src/app/api/notes/route.ts
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { headers } from 'next/headers';

// GET /api/notes
// Retrieves all notes belonging to the current user's tenant.
export async function GET() {
  // The middleware has already verified the token. We get the user info from the headers.
  const userInfo = JSON.parse(headers().get('X-User-Info')!);

  const notes = await prisma.note.findMany({
    where: {
      // CRITICAL: This ensures we only fetch notes for the user's tenant.
      tenantId: userInfo.tenantId,
    },
    orderBy: {
      createdAt: 'desc', // Show newest notes first
    },
  });

  return NextResponse.json(notes);
}

// POST /api/notes
// Creates a new note for the current user.
export async function POST(req: NextRequest) {
  const userInfo = JSON.parse(headers().get('X-User-Info')!);
  const { title, content } = await req.json();

  if (!title) {
    return NextResponse.json({ error: 'Title is required' }, { status: 400 });
  }

  // --- Subscription Gating Logic ---
  const tenant = await prisma.tenant.findUnique({
    where: { id: userInfo.tenantId },
  });

  // If the tenant is on the FREE plan, check their note count.
  if (tenant?.plan === 'FREE') {
    const noteCount = await prisma.note.count({
      where: { tenantId: userInfo.tenantId },
    });

    // If they have 3 or more notes, block the creation.
    if (noteCount >= 3) {
      return NextResponse.json(
        { error: 'Note limit reached. Please upgrade to Pro.' },
        { status: 403 } // 403 Forbidden is the correct status code here.
      );
    }
  }

  // --- Create the Note ---
  const newNote = await prisma.note.create({
    data: {
      title,
      content: content || '', // Content can be optional
      // Associate the note with the user and their tenant.
      authorId: userInfo.userId,
      tenantId: userInfo.tenantId,
    },
  });

  return NextResponse.json(newNote, { status: 201 });
}