import { Hotel } from '@/types/hotel';
import { Language } from '@/lib/i18n';

// Google Maps-д өгөх газрын нэр. Жишээ буудал бодитоор байхгүй тул координатаар нь заана
function placeQuery(hotel: Hotel): string {
  const point = hotel.coordinates && `${hotel.coordinates.lat},${hotel.coordinates.lng}`;
  const isDemo = hotel.id.startsWith('demo-');
  return isDemo && point ? point : `${hotel.nameJp || hotel.name} ${hotel.location}`;
}

// Google Maps дээр буудлыг нээх холбоос
export function mapSearchUrl(hotel: Hotel): string {
  return `https://www.google.com/maps/search/?${new URLSearchParams({ api: '1', query: placeQuery(hotel) })}`;
}

// Хэрэглэгчийн байгаа газраас буудал хүртэл зам заах холбоос
export function mapDirectionsUrl(hotel: Hotel): string {
  return `https://www.google.com/maps/dir/?${new URLSearchParams({ api: '1', destination: placeQuery(hotel) })}`;
}

// Хуудсанд суулгах газрын зураг (API түлхүүр шаардахгүй)
export function mapEmbedUrl(hotel: Hotel, language: Language): string {
  const query = hotel.coordinates
    ? `${hotel.coordinates.lat},${hotel.coordinates.lng}`
    : placeQuery(hotel);
  const hl = language === 'jp' ? 'ja' : language;
  return `https://www.google.com/maps?${new URLSearchParams({ q: query, z: '15', hl, output: 'embed' })}`;
}
