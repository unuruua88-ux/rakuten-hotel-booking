import { NextResponse } from 'next/server';
import { mockHotels } from '@/data/hotels';
import { fetchHotelsFromRakuten, isRakutenConfigured, RAKUTEN_AREAS } from '@/lib/api/rakuten';

/**
 * Зочид буудлын API (сервер талд ажиллана)
 * Нууц accessKey браузерт харагдахгүйн тулд Rakuten-ийг эндээс дуудна.
 *
 * Хэрэглээ: GET /api/hotels?city=tokyo&guests=2&checkIn=2027-01-10&checkOut=2027-01-11
 * Түлхүүр тохируулаагүй бол жишээ өгөгдөл буцаана (demo: true).
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const city = searchParams.get('city') || 'tokyo';

  if (!Object.hasOwn(RAKUTEN_AREAS, city)) {
    return NextResponse.json({ error: 'Invalid city selected' }, { status: 400 });
  }

  const checkIn = searchParams.get('checkIn') || undefined;
  const checkOut = searchParams.get('checkOut') || undefined;
  const isDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value);
  if (checkIn && checkOut && !(isDate(checkIn) && isDate(checkOut) && checkIn < checkOut)) {
    return NextResponse.json({ error: 'Гарах өдөр ирэх өдрөөс хойш байх ёстой' }, { status: 400 });
  }
  // Rakuten 1-10 хүн хүлээн авдаг
  const guests = Math.min(10, Math.max(1, Math.trunc(Number(searchParams.get('guests'))) || 1));

  if (!isRakutenConfigured()) {
    const hotels = mockHotels.filter(
      h => h.city.toLowerCase() === city || h.prefecture.toLowerCase() === city
    );
    return NextResponse.json({ demo: true, hotels });
  }

  const area = RAKUTEN_AREAS[city as keyof typeof RAKUTEN_AREAS];

  try {
    // 3 хуудсыг зэрэг татна (хуудас бүрт 30, нийт 90 хүртэл буудал)
    const pages = await Promise.all(
      [1, 2, 3].map(page =>
        fetchHotelsFromRakuten({
          latitude: area.latitude,
          longitude: area.longitude,
          searchRadius: area.searchRadius,
          adultNum: guests,
          checkinDate: checkIn,
          checkoutDate: checkOut,
          hits: 30,
          page,
        })
      )
    );
    return NextResponse.json({ demo: false, hotels: pages.flat() });
  } catch (error) {
    console.error('❌ Rakuten Travel API:', error);
    const message = error instanceof Error ? error.message : 'Rakuten API error';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
