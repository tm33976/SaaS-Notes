// src/app/api/notes/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { headers } from 'next/headers';

// GET /api/notes/:id
// Retrieves a single note.
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const userInfo = JSON.parse(headers().get('X-User-Info')!);
  const { id } = params;

  const note = await prisma.note.findFirst({
    where: {
      id,
      tenantId: userInfo.tenantId, // Ensures the note belongs to the user's tenant
    },
  });

  if (!note) {
    return NextResponse.json({ error: 'Note not found' }, { status: 404 });
  }

  return NextResponse.json(note);
}

// PUT /api/notes/:id
// Updates a single note.
export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const userInfo = JSON.parse(headers().get('X-User-Info')!);
  const { id } = params;
  const { title, content } = await req.json();

  const note = await prisma.note.updateMany({
    where: {
      id,
      tenantId: userInfo.tenantId, // Ensures the user can only update their own tenant's notes
    },
    data: {
      title,
      content,
    },
  });
  
  // updateMany returns a count. If count is 0, the note was not found for that tenant.
  if (note.count === 0) {
      return NextResponse.json({ error: 'Note not found or you do not have permission to edit it' }, { status: 404 });
  }

  return NextResponse.json({ message: 'Note updated successfully' });
}

// DELETE /api/notes/:id
// Deletes a single note.
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const userInfo = JSON.parse(headers().get('X-User-Info')!);
  const { id } = params;

  const note = await prisma.note.deleteMany({
    where: {
      id,
      tenantId: userInfo.tenantId, // Ensures the user can only delete their own tenant's notes
    },
  });

  if (note.count === 0) {
      return NextResponse.json({ error: 'Note not found or you do not have permission to delete it' }, { status: 404 });
  }

  return NextResponse.json({ message: 'Note deleted successfully' }, { status: 200 });
}