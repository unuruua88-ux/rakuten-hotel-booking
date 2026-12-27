'use client'; // Клиент талд ажиллах компонент

import { useCallback, useState, useEffect } from 'react'; // React-ийн хукуудыг импортлох
import { RAKUTEN_AREAS } from '@/lib/api/rakuten'; // Rakuten-ийн бүс нутгийн мэдээллийг импортлох
import { Coordinates, Hotel, SearchFilters } from '@/types/hotel'; // Хайлтын шүүлтүүрийн төрлийг импортлох
import { Language, useTranslation } from '@/lib/i18n'; // Орчуулгын функцийг импортлох
import HotelCard from '@/components/hotels/HotelCard'; // Зочид буудлын картын компонентийг импортлох
import SearchBar from '@/components/search/SearchBar'; // Хайлтын талбарын компонентийг импортлох
import FilterPanel from '@/components/search/FilterPanel'; // Шүүлтүүрийн самбарын компонентийг импортлох
import AccountBar from '@/components/account/AccountBar'; // Нэвтрэх мөр
import { useAccount } from '@/components/account/useAccount'; // Нэвтрэлтийн төлөв
import HotelDetailsModal from '@/components/hotels/HotelDetailsModal'; // Дэлгэрэнгүй цонх
import HotelQrModal, { HotelTarget, takePendingTarget } from '@/components/hotels/HotelQrModal'; // Нэвтрэх/QR цонх
import InstallApp from '@/components/InstallApp'; // Апп болгож суулгах товч
import Header from '@/components/Header'; // Толгой хэсгийн компонентийг импортлох
import { filterHotels } from '@/lib/filterHotels'; // Шүүлтүүрийн функцийг импортлох
import { useHotelSearch } from '@/lib/hooks/useHotelSearch'; // Зочид буудал хайх хукийг импортлох

// Нүүр хуудасны компонент
export default function Home() {
  const [language, setLanguage] = useState<Language>('mn'); // Хэлний төлөв (анхдагч нь монгол)
  const [filters, setFilters] = useState<SearchFilters>({}); // Шүүлтүүрийн төлөв
  const [showFilters, setShowFilters] = useState(false); // Шүүлтүүр харуулах эсэх төлөв
  const [selectedCity, setSelectedCity] = useState('tokyo'); // Сонгогдсон хот (анхдагч нь Токио)
  const account = useAccount(); // Нэвтэрсэн хэрэглэгч
  const [target, setTarget] = useState<HotelTarget>(); // Нэвтрэх эсвэл QR цонх нээлттэй буудал
  const [detailsHotel, setDetailsHotel] = useState<Hotel>(); // Дэлгэрэнгүй нь нээлттэй буудал
  const closeTarget = useCallback(() => setTarget(undefined), []);
  const [near, setNear] = useState<Coordinates>(); // Хэрэглэгчийн байршил (ойролцоох хайлтад)
  const [locating, setLocating] = useState(false); // Байршил тогтоож буй эсэх
  const [locationError, setLocationError] = useState<'denied' | 'failed'>(); // Байршлын алдаа
  const [selectedPriceRange, setSelectedPriceRange] = useState<string>('all'); // Сонгогдсон үнийн хүрээ

  const { allHotels, loading, error, isDemo, searchHotels } = useHotelSearch(); // Зочид буудал хайх хукийг ашиглах
  const t = useTranslation(language); // Орчуулгын хувьсагч

  // Сул өрөөг хайхад ирэх, гарах өдөр хоёулаа хэрэгтэй
  const hasDates = Boolean(filters.checkIn && filters.checkOut);
  const checkIn = hasDates ? filters.checkIn : undefined;
  const checkOut = hasDates ? filters.checkOut : undefined;
  const guests = hasDates ? filters.guests : undefined; // Хүний тоо зөвхөн сул өрөөний хайлтад нөлөөлнө

  // Rakuten Travel API-аас зочид буудлын мэдээллийг татах
  useEffect(() => {
    searchHotels(selectedCity, { checkIn, checkOut, guests }, near); // Хайлт хийх
  }, [selectedCity, near, checkIn, checkOut, guests]); // Эдгээр утгууд өөрчлөгдөхөд дахин ажиллана

  // Буудлын картаас QR эсвэл дэлгэрэнгүйг нээх. Нэвтрээгүй бол нэвтрэх цонх гарна
  const handleOpen = (action: HotelTarget['action'], hotel: Hotel, name: string) => {
    if (action === 'details' && account?.user) setDetailsHotel(hotel);
    else setTarget({ action, id: hotel.id, name });
  };

  // Нэвтэрч буцаж ирэхэд өмнө нь дарсан зүйлийг үргэлжлүүлж нээх
  useEffect(() => {
    if (!account?.user) return;
    const pending = takePendingTarget();
    if (pending) setTarget(pending);
  }, [account]);

  // Нэвтэрсэн бол дэлгэрэнгүйг серверээс авч нээх
  useEffect(() => {
    if (!account?.user || target?.action !== 'details') return;
    let active = true;
    fetch(`/api/hotels/${encodeURIComponent(target.id)}`)
      .then(response => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
      .then(hotel => active && setDetailsHotel(hotel))
      .catch(err => console.error('Hotel details:', err))
      .finally(() => active && setTarget(undefined));
    return () => {
      active = false;
    };
  }, [account, target]);

  // Хот өөрчлөгдөх үед дуудагдах функц
  const handleCityChange = (cityKey: string) => {
    setSelectedCity(cityKey); // Сонгогдсон хотыг шинэчлэх
    setNear(undefined); // Ойролцоох хайлтаас гарах
    setLocationError(undefined);
    clearAreaFilters();
  };

  // Өмнөх газрын дүүрэг, муж, тав тухын сонголт шинэ газарт тохирохгүй тул цэвэрлэх
  const clearAreaFilters = () => {
    setFilters(prev => ({ ...prev, city: undefined, prefecture: undefined, amenities: undefined }));
  };

  // "Миний ойролцоо" товч: браузераас байршил асууж, тэр орчинд хайх
  const handleNearMe = () => {
    setLocationError(undefined);
    if (!navigator.geolocation) {
      setLocationError('failed');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        // Нууцлалын үүднээс ~100 м хүртэл бүдгэрүүлнэ
        const round = (value: number) => Math.round(value * 1000) / 1000;
        setNear({ lat: round(coords.latitude), lng: round(coords.longitude) });
        clearAreaFilters();
        setLocating(false);
      },
      (err) => {
        setLocationError(err.code === err.PERMISSION_DENIED ? 'denied' : 'failed');
        setLocating(false);
      },
      { timeout: 10000, maximumAge: 60000 }
    );
  };

  const area = RAKUTEN_AREAS[selectedCity as keyof typeof RAKUTEN_AREAS];

  // Үнийн хүрээгээр шүүх функц
  const getFilteredHotels = () => {
    let filtered = filterHotels(allHotels, filters); // Шүүлтүүрийн самбарын сонголтоор шүүх

    // Үнийн хүрээгээр шүүх
    if (selectedPriceRange !== 'all') {
      const ranges: { [key: string]: [number, number] } = {
        '0-10000': [0, 10000],
        '10000-20000': [10000, 20000],
        '20000-30000': [20000, 30000],
        '30000-50000': [30000, 50000],
        '50000+': [50000, Infinity],
      };
      const [min, max] = ranges[selectedPriceRange] || [0, Infinity]; // Харгалзах min, max утгыг авах
      filtered = filtered.filter(h => h.price >= min && h.price <= max); // Шүүлт хийх
    }

    return filtered; // Шүүгдсэн жагсаалтыг буцаах
  };

  const displayedHotels = getFilteredHotels(); // Дэлгэцэд харуулах зочид буудлууд

  // Шүүлтүүр өөрчлөгдөх үед дуудагдах функц
  const handleFilterChange = (newFilters: SearchFilters) => {
    setFilters(newFilters); // Шүүлтүүрийг шинэчлэх
  };

  return (
    <div className="min-h-screen bg-gray-50"> {/* Үндсэн хүрээ */}
      <Header language={language} onLanguageChange={setLanguage} /> {/* Толгой хэсэг */}

      <main className="container mx-auto px-4 py-8"> {/* Үндсэн агуулга */}
        <div className="mb-8 text-center"> {/* Гарчиг хэсэг */}
          <h1 className="text-3xl sm:text-5xl font-bold text-blue-800 mb-3">
            {t.title} {/* Гарчиг */}
          </h1>
          <p className="text-xl text-gray-700">
            {t.subtitle} {/* Дэд гарчиг */}
          </p>
        </div>

        <AccountBar account={account} language={language} />
        <InstallApp language={language} />

        <SearchBar
          filters={filters}
          onFilterChange={handleFilterChange}
          language={language}
          onToggleFilters={() => setShowFilters(!showFilters)}
          onCityChange={handleCityChange}
          selectedCity={selectedCity}
          onNearMe={handleNearMe}
          isNear={Boolean(near)}
          locating={locating}
        /> {/* Хайлтын хэсэг */}

        {locationError && ( // Байршил тогтоож чадаагүй үед
          <p className="mt-3 text-base text-red-700">
            {locationError === 'denied' ? t.locationDenied : t.locationFailed}
          </p>
        )}
        <p className="mt-3 text-base text-gray-700">{hasDates ? t.vacancyOn : t.vacancyHint}</p> {/* Сул өрөөний тайлбар */}

        {/* Үнийн ангилалаар шүүх */}
        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 mt-6">
          <h3 className="font-bold text-lg mb-4 text-gray-800">{t.priceRange} (JPY)</h3>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedPriceRange('all')}
              className={`px-5 py-2.5 rounded-full text-base font-medium min-h-[44px] transition-all ${selectedPriceRange === 'all'
                ? 'bg-blue-600 text-white shadow-md'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
            >
              All
            </button>
            <button
              onClick={() => setSelectedPriceRange('0-10000')}
              className={`px-5 py-2.5 rounded-full text-base font-medium min-h-[44px] transition-all ${selectedPriceRange === '0-10000'
                ? 'bg-blue-600 text-white shadow-md'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
            >
              ¥0 - ¥10,000
            </button>
            <button
              onClick={() => setSelectedPriceRange('10000-20000')}
              className={`px-5 py-2.5 rounded-full text-base font-medium min-h-[44px] transition-all ${selectedPriceRange === '10000-20000'
                ? 'bg-blue-600 text-white shadow-md'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
            >
              ¥10,000 - ¥20,000
            </button>
            <button
              onClick={() => setSelectedPriceRange('20000-30000')}
              className={`px-5 py-2.5 rounded-full text-base font-medium min-h-[44px] transition-all ${selectedPriceRange === '20000-30000'
                ? 'bg-blue-600 text-white shadow-md'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
            >
              ¥20,000 - ¥30,000
            </button>
            <button
              onClick={() => setSelectedPriceRange('30000-50000')}
              className={`px-5 py-2.5 rounded-full text-base font-medium min-h-[44px] transition-all ${selectedPriceRange === '30000-50000'
                ? 'bg-blue-600 text-white shadow-md'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
            >
              ¥30,000 - ¥50,000
            </button>
            <button
              onClick={() => setSelectedPriceRange('50000+')}
              className={`px-5 py-2.5 rounded-full text-base font-medium min-h-[44px] transition-all ${selectedPriceRange === '50000+'
                ? 'bg-blue-600 text-white shadow-md'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
            >
              ¥50,000+
            </button>
          </div>
        </div>

        {showFilters && (
          <FilterPanel
            hotels={allHotels}
            filters={filters}
            onFilterChange={handleFilterChange}
            language={language}
          />
        )} {/* Шүүлтүүрийн самбар */}

        {isDemo && !error && ( // Rakuten түлхүүр тохируулаагүй үед
          <p className="mt-6 rounded-lg bg-yellow-50 border border-yellow-300 p-4 text-yellow-900">
            Жишээ өгөгдөл харуулж байна. Буудал, үнэ, сул өрөөний мэдээлэл зохиомол. Бодит буудлууд харахын тулд .env.local файлд Rakuten түлхүүрээ оруулна уу.
          </p>
        )}
        {error && ( // API алдаа гарсан үед
          <p className="mt-6 rounded-lg bg-red-50 border border-red-300 p-4 text-red-900 break-words">
            Буудлын мэдээлэл татаж чадсангүй: {error}
          </p>
        )}

        <div className="mt-8">
          {loading ? ( // Ачаалж байх үед
            <div className="text-center py-16">
              <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600"></div>
              <p className="text-2xl font-semibold text-gray-800 mt-6">{t.loading}</p>
              <p className="text-md text-gray-600 mt-2">
                {near ? t.nearMe : area.name} {!near && language === 'jp' && `(${area.nameJp})`}
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-6">
                <p className="text-lg font-semibold text-gray-800">
                  Нийт {displayedHotels.length} зочид буудал {/* Зочид буудлын тоо */}
                </p>
                <p className="text-base text-gray-700">
                  {near ? t.nearestFirst : area.name} {/* Хотын нэр */}
                </p>
              </div>

              {displayedHotels.length === 0 ? ( // Илэрц байхгүй үед
                <div className="text-center py-16 bg-white rounded-lg shadow-md">
                  <p className="text-2xl text-gray-700">{t.noResults}</p>
                  <p className="text-gray-600 mt-2">
                    {near && allHotels.length === 0 ? t.nearbyEmpty : 'Try selecting a different city or adjusting your filters'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"> {/* Зочид буудлын жагсаалт */}
                  {displayedHotels.map((hotel) => (
                    <HotelCard
                      key={hotel.id}
                      hotel={hotel}
                      language={language}
                      onOpen={handleOpen}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {target && <HotelQrModal target={target} account={account} language={language} onClose={closeTarget} />}
      {detailsHotel && (
        <HotelDetailsModal hotel={detailsHotel} language={language} isOpen onClose={() => setDetailsHotel(undefined)} />
      )}
    </div>
  );
}
