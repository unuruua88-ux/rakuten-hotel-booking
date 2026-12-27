import { NextResponse } from 'next/server';
import { currentUser } from '@/auth';
import { getHotel } from '@/lib/getHotel';

// Нэг буудлын дэлгэрэнгүй. Зөвхөн нэвтэрсэн хэрэглэгчид өгнө
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await currentUser())) {
    return NextResponse.json({ error: 'Нэвтэрнэ үү' }, { status: 401 });
  }
  try {
    const hotel = await getHotel((await params).id);
    return hotel
      ? NextResponse.json(hotel)
      : NextResponse.json({ error: 'Буудал олдсонгүй' }, { status: 404 });
  } catch (error) {
    console.error('❌ Hotel details:', error);
    return NextResponse.json({ error: 'Rakuten API error' }, { status: 502 });
  }
}
