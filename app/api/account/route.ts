import { NextResponse } from 'next/server';
import { currentUser, isAuthConfigured } from '@/auth';

export const dynamic = 'force-dynamic';

// Нэвтрэлт тохируулагдсан эсэх, хэн нэвтэрсэн
export async function GET() {
  const user = await currentUser();
  return NextResponse.json({
    configured: isAuthConfigured(),
    user: user ? { name: user.name || user.email || 'User' } : null,
  });
}
