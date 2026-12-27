import { Coordinates, Hotel } from '@/types/hotel';

// Хоёр цэгийн хоорондох шулуун зай, км (haversine томьёо)
export function distanceKm(a: Coordinates, b: Coordinates): number {
  const rad = (degrees: number) => (degrees * Math.PI) / 180;
  const h =
    Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

// Буудал бүрт зайг нь нэмж, ойроос хол руу эрэмбэлэх. Байршил нь тодорхойгүй бол сүүлд орно
export function sortByDistance(hotels: Hotel[], from: Coordinates): Hotel[] {
  return hotels
    .map(hotel => ({
      ...hotel,
      distanceKm: hotel.coordinates ? distanceKm(from, hotel.coordinates) : undefined,
    }))
    .sort((a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity));
}
