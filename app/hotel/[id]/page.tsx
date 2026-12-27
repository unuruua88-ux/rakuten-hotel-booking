import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { currentUser } from '@/auth';
import { getHotel } from '@/lib/getHotel';
import { mapDirectionsUrl, mapEmbedUrl, mapSearchUrl } from '@/lib/googleMaps';
import { isValidHotelToken } from '@/lib/hotelToken';
import { Language, translations } from '@/lib/i18n';

export const metadata: Metadata = {
  title: 'JapanStay',
  robots: { index: false }, // Хувийн холбоос тул хайлтын системд оруулахгүй
  referrer: 'no-referrer', // Холбоос дахь зөвшөөрлийг бусад сайтад дамжуулахгүй
};

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ t?: string | string[]; lang?: string | string[] }>;
}

// QR уншуулахад нээгдэх буудлын дэлгэрэнгүй хуудас
export default async function HotelPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const { t: token, lang } = await searchParams;
  const language: Language = lang === 'en' || lang === 'jp' ? lang : 'mn';
  const t = translations[language];

  // QR холбоос хүчинтэй, эсвэл өөрөө нэвтэрсэн байх ёстой
  const allowed = (typeof token === 'string' && isValidHotelToken(id, token)) || Boolean(await currentUser());
  if (!allowed) return <Message text={t.linkExpired} back={t.backHome} />;

  let hotel;
  try {
    hotel = await getHotel(id);
  } catch (error) {
    console.error('❌ Hotel page:', error);
    return <Message text={t.hotelFailed} back={t.backHome} />;
  }
  if (!hotel) notFound();

  const name = language === 'jp' ? hotel.nameJp : language === 'mn' ? hotel.nameMn : hotel.name;
  const description =
    language === 'jp' ? hotel.descriptionJp : language === 'mn' ? hotel.descriptionMn : hotel.description;
  const bookingUrl = hotel.affiliateUrl || hotel.bookingUrl;
  const ratings = Object.entries(hotel.detailedRatings ?? {}).filter(([, value]) => value);
  const facts = [
    [t.address, [hotel.postalCode && `〒${hotel.postalCode}`, language === 'jp' ? hotel.locationJp : hotel.location].filter(Boolean).join(' ')],
    [t.station, hotel.nearestStation],
    [t.access, hotel.access],
    [t.parking, hotel.parking],
  ].filter(([, value]) => value);

  return (
    <main className="mx-auto max-w-2xl pb-10 text-base text-gray-800">
      <img src={hotel.images[0]} alt={name} className="w-full h-60 sm:h-80 object-cover sm:rounded-b-2xl" />
      <div className="px-4 space-y-6 pt-5">
        <header>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{name}</h1>
          <p className="mt-2">
            ⭐ {hotel.rating > 0 ? hotel.rating.toFixed(1) : 'N/A'} · {hotel.reviewCount} {t.reviews}
          </p>
          {hotel.id.startsWith('demo-') && (
            <p className="mt-3 rounded-lg bg-yellow-50 border border-yellow-300 p-3 text-yellow-900">{t.demoHotel}</p>
          )}
        </header>

        <section className="rounded-xl bg-white p-4 shadow">
          <p>{t.perNight}</p>
          <p className="text-3xl font-bold text-blue-800">
            {hotel.price > 0 ? `¥${hotel.price.toLocaleString('en-US')}` : '—'}
          </p>
          {bookingUrl && (
            <a href={bookingUrl} target="_blank" rel="noopener" className="mt-3 flex min-h-[48px] items-center justify-center rounded-lg bg-red-600 font-bold text-white">
              {t.bookNow}
            </a>
          )}
        </section>

        <Section title={t.description}>
          <p className="leading-relaxed">{description}</p>
        </Section>

        <Section title={t.amenities}>
          <ul className="flex flex-wrap gap-2">
            {hotel.amenities.map(amenity => (
              <li key={amenity} className="rounded-lg border border-blue-100 bg-white px-3 py-1.5 text-blue-800">{amenity}</li>
            ))}
          </ul>
        </Section>

        {ratings.length > 0 && (
          <Section title={t.ratings}>
            <dl className="grid grid-cols-2 gap-3">
              {ratings.map(([key, value]) => (
                <div key={key} className="rounded-lg bg-white p-3 shadow-sm">
                  <dt>{t[`rating_${key}` as keyof typeof t]}</dt>
                  <dd className="text-xl font-bold">{value?.toFixed(1)}</dd>
                </div>
              ))}
            </dl>
          </Section>
        )}

        <Section title={t.locationTitle}>
          <dl className="space-y-3">
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt className="font-semibold">{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
            {hotel.phone && (
              <div>
                <dt className="font-semibold">{t.phone}</dt>
                <dd><a href={`tel:${hotel.phone}`} className="text-blue-700 underline">{hotel.phone}</a></dd>
              </div>
            )}
          </dl>
          <iframe src={mapEmbedUrl(hotel, language)} title={t.map} loading="lazy" className="mt-4 h-64 w-full rounded-xl border border-gray-200" />
          <p className="mt-3 flex flex-wrap gap-4 font-medium text-blue-700">
            <a href={mapSearchUrl(hotel)} target="_blank" rel="noopener">📍 {t.openInMaps}</a>
            <a href={mapDirectionsUrl(hotel)} target="_blank" rel="noopener">🧭 {t.directions}</a>
          </p>
        </Section>

        <Link href="/" className="inline-block py-3 font-medium text-blue-700">← {t.backHome}</Link>
      </div>
    </main>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 text-lg font-bold text-gray-900">{title}</h2>
      {children}
    </section>
  );
}

function Message({ text, back }: { text: string; back: string }) {
  return (
    <main className="mx-auto max-w-md px-6 py-20 text-center text-lg text-gray-800">
      <p className="mb-6">{text}</p>
      <Link href="/" className="font-medium text-blue-700 underline">{back}</Link>
    </main>
  );
}
