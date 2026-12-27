import { NextResponse } from 'next/server';
import QRCode from 'qrcode';
import { currentUser } from '@/auth';
import { createHotelToken } from '@/lib/hotelToken';

/**
 * Буудлын дэлгэрэнгүй хуудасны QR код. Зөвхөн нэвтэрсэн хэрэглэгчид өгнө.
 * Хэрэглээ: GET /api/qr?hotel=12345&lang=mn
 */
export async function GET(request: Request) {
  if (!(await currentUser())) {
    return NextResponse.json({ error: 'Нэвтэрнэ үү' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const hotelId = searchParams.get('hotel') || '';
  const lang = searchParams.get('lang') || 'mn';
  if (!/^[\w-]{1,40}$/.test(hotelId) || !['en', 'mn', 'jp'].includes(lang)) {
    return NextResponse.json({ error: 'Буудлын дугаар буруу байна' }, { status: 400 });
  }

  // Хэрэглэгчийн нээсэн хаягийг ашиглана (next start үед request.url нь localhost байж болдог)
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  const protocol = request.headers.get('x-forwarded-proto') || 'http';
  const url = new URL(`/hotel/${hotelId}`, `${protocol}://${host}`);
  url.searchParams.set('lang', lang);
  url.searchParams.set('t', createHotelToken(hotelId));

  const svg = await QRCode.toString(url.toString(), { type: 'svg', margin: 2 });
  return NextResponse.json({ url: url.toString(), svg }, { headers: { 'Cache-Control': 'no-store' } });
}
