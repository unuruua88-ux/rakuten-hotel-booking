import { Hotel } from '@/types/hotel';

const BOOKED_PERCENT = 20; // Нэг шөнө дүүрсэн байх магадлал (%)

/**
 * Буудал + огнооноос тогтмол тоо (0-99) гаргах.
 * Санамсаргүй биш тул ижил огноонд үргэлж ижил үр дүн гарна.
 */
function hashPercent(text: string): number {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  }
  hash = Math.imul(hash ^ (hash >>> 15), 2246822507);
  return ((hash ^ (hash >>> 13)) >>> 0) % 100;
}

/**
 * Жишээ горимын сул өрөөний хайлт (зохиомол).
 * Өрөөнд бүх зочин багтаж, бүх шөнө нь сул байвал буудлыг үлдээнэ.
 */
export function filterDemoVacancy(hotels: Hotel[], checkIn: string, checkOut: string, guests: number): Hotel[] {
  return hotels.filter(hotel => {
    if (!hotel.roomTypes.some(room => room.capacity >= guests)) return false;

    const night = new Date(checkIn);
    const end = new Date(checkOut);
    while (night < end) {
      if (hashPercent(`${hotel.id}|${night.toISOString().slice(0, 10)}`) < BOOKED_PERCENT) return false;
      night.setUTCDate(night.getUTCDate() + 1);
    }
    return true;
  });
}
