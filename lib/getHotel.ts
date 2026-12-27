import { mockHotels } from '@/data/hotels';
import { fetchHotelsFromRakuten, isRakutenConfigured } from '@/lib/api/rakuten';
import { Hotel } from '@/types/hotel';

// Нэг буудлыг дугаараар нь авах (сервер талд). Олдохгүй бол undefined
export async function getHotel(id: string): Promise<Hotel | undefined> {
  if (id.startsWith('demo-')) return mockHotels.find(hotel => hotel.id === id);
  if (!isRakutenConfigured() || !/^\d+$/.test(id)) return undefined;
  return (await fetchHotelsFromRakuten({ hotelNo: id }))[0];
}
