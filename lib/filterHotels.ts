import { Hotel, SearchFilters } from '@/types/hotel';

/**
 * Татсан буудлуудыг шүүлтүүрийн самбарын сонголтоор шүүх.
 * Сонгоогүй шүүлтүүр нөлөөлөхгүй. Тав тухыг олон сонговол бүгд нь байх ёстой.
 */
export function filterHotels(hotels: Hotel[], filters: SearchFilters): Hotel[] {
  const { city, prefecture, minRating, minPrice, maxPrice, amenities = [] } = filters;

  return hotels.filter(hotel => {
    if (city && hotel.city !== city) return false;
    if (prefecture && hotel.prefecture !== prefecture) return false;
    if (minRating !== undefined && hotel.rating < minRating) return false;

    // Rakuten үнэ өгөөгүй бол price = 0 байдаг тул үнээр шүүх үед хасна
    if ((minPrice !== undefined || maxPrice !== undefined) && hotel.price <= 0) return false;
    if (minPrice !== undefined && hotel.price < minPrice) return false;
    if (maxPrice !== undefined && hotel.price > maxPrice) return false;

    return amenities.every(amenity => hotel.amenities.includes(amenity));
  });
}
