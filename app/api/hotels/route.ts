import { NextResponse } from 'next/server';
import { Coordinates, Hotel } from '@/types/hotel';
import { currentUser } from '@/auth';
import { mockHotels } from '@/data/hotels';
import { filterDemoVacancy } from '@/lib/demoAvailability';
import { sortByDistance } from '@/lib/distance';
import { fetchHotelsFromRakuten, isRakutenConfigured, RAKUTEN_AREAS } from '@/lib/api/rakuten';

const DEMO_NEARBY_KM = 50;

// Дэлгэрэнгүй мэдээллийг зөвхөн нэвтэрсэн хэрэглэгчид өгнө
async function hideDetails(hotels: Hotel[]): Promise<Hotel[]> {
  if (await currentUser()) return hotels;
  return hotels.map(hotel => ({
    ...hotel,
    phone: undefined,
    postalCode: undefined,
    parking: undefined,
    coordinates: undefined,
  }));
}

// Жишээ буудал цөөн тул 50 км дотор хайж, олдохгүй бол (жишээ нь Монголоос) хамгийн ойр 10-ыг өгнө
function demoNearby(hotels: Hotel[], near: Coordinates): Hotel[] {
  const sorted = sortByDistance(hotels, near);
  const nearby = sorted.filter(h => h.distanceKm !== undefined && h.distanceKm <= DEMO_NEARBY_KM);
  return nearby.length > 0 ? nearby : sorted.slice(0, 10);
}

/**
 * Зочид буудлын API (сервер талд ажиллана)
 * Нууц accessKey браузерт харагдахгүйн тулд Rakuten-ийг эндээс дуудна.
 *
 * Хэрэглээ: GET /api/hotels?city=tokyo&guests=2&checkIn=2027-01-10&checkOut=2027-01-11
 * Ойролцоох хайлт: GET /api/hotels?lat=35.68&lng=139.76 (city-ийн оронд)
 * Түлхүүр тохируулаагүй бол жишээ өгөгдөл буцаана (demo: true).
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const city = searchParams.get('city') || 'tokyo';

  if (!Object.hasOwn(RAKUTEN_AREAS, city)) {
    return NextResponse.json({ error: 'Invalid city selected' }, { status: 400 });
  }

  // Байршил өгсөн бол хотын оронд түүний ойролцоо хайна
  let near: Coordinates | undefined;
  if (searchParams.has('lat') || searchParams.has('lng')) {
    const lat = parseFloat(searchParams.get('lat') ?? '');
    const lng = parseFloat(searchParams.get('lng') ?? '');
    if (!(Math.abs(lat) <= 90 && Math.abs(lng) <= 180)) {
      return NextResponse.json({ error: 'Байршил буруу байна' }, { status: 400 });
    }
    near = { lat, lng };
  }

  const checkIn = searchParams.get('checkIn') || undefined;
  const checkOut = searchParams.get('checkOut') || undefined;
  const isDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
  if (checkIn && checkOut && !(isDate(checkIn) && isDate(checkOut) && checkIn < checkOut)) {
    return NextResponse.json({ error: 'Гарах өдөр ирэх өдрөөс хойш байх ёстой' }, { status: 400 });
  }
  // Rakuten 1-10 хүн хүлээн авдаг
  const guests = Math.min(10, Math.max(1, Math.trunc(Number(searchParams.get('guests'))) || 1));

  if (!isRakutenConfigured()) {
    const areaHotels = near ? mockHotels : mockHotels.filter(
      h => h.city.toLowerCase() === city || h.prefecture.toLowerCase() === city
    );
    const hotels = checkIn && checkOut
      ? filterDemoVacancy(areaHotels, checkIn, checkOut, guests)
      : areaHotels;
    return NextResponse.json({
      demo: true,
      hotels: await hideDetails(near ? demoNearby(hotels, near) : hotels),
    });
  }

  const area = near
    ? { latitude: near.lat, longitude: near.lng, searchRadius: 3 } // Rakuten-ийн дээд радиус 3 км
    : RAKUTEN_AREAS[city as keyof typeof RAKUTEN_AREAS];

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
    const hotels = pages.flat();
    return NextResponse.json({ demo: false, hotels: await hideDetails(near ? sortByDistance(hotels, near) : hotels) });
  } catch (error) {
    console.error('❌ Rakuten Travel API:', error);
    const message = error instanceof Error ? error.message : 'Rakuten API error';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
