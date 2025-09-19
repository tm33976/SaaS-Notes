// src/app/api/tenants/[slug]/upgrade/route.ts
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { headers } from 'next/headers';

export async function POST(req: NextRequest, { params }: { params: { slug: string } }) {
  const userInfo = JSON.parse(headers().get('X-User-Info')!);

  // --- Role-Based Access Control ---
  // This endpoint is for Admins only. If the user is not an admin, deny access.
  if (userInfo.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden: You do not have permission to perform this action' }, { status: 403 });
  }

  const updatedTenant = await prisma.tenant.updateMany({
    where: {
      slug: params.slug,
      // Security check: ensure the admin belongs to the tenant they are trying to upgrade.
      id: userInfo.tenantId, 
    },
    data: {
      plan: 'PRO',
    },
  });

  if (updatedTenant.count === 0) {
    return NextResponse.json({ error: 'Tenant not found or you do not have permission to upgrade it' }, { status: 404 });
  }

  return NextResponse.json({ message: 'Tenant upgraded to PRO successfully' });
}