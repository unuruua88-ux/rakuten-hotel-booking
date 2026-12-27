import { useRef, useState } from 'react'; // React-ийн хукуудыг импортлох
import { Coordinates, Hotel, SearchFilters } from '@/types/hotel'; // Төрлүүдийг импортлох

// Зочид буудал хайх хук
export function useHotelSearch() {
    const [hotels, setHotels] = useState<Hotel[]>([]); // Одоогийн харуулж буй зочид буудлууд
    const [allHotels, setAllHotels] = useState<Hotel[]>([]); // Бүх татсан зочид буудлууд (шүүлтүүргүй)
    const [loading, setLoading] = useState(true); // Ачаалж буй эсэх төлөв
    const [error, setError] = useState<string | null>(null); // Алдааны мэдээлэл

    const [isDemo, setIsDemo] = useState(false); // Жишээ өгөгдөл харуулж буй эсэх
    const latestRequest = useRef(0); // Хамгийн сүүлийн хайлтын дугаар

    // Зочид буудал хайх функц
    const searchHotels = async (city: string, filters: SearchFilters, near?: Coordinates) => {
        const requestId = ++latestRequest.current;
        setLoading(true); // Ачаалж эхлэх
        setError(null); // Алдааг цэвэрлэх
        try {
            // Өөрийн сервер (app/api/hotels) рүү хандана. Rakuten-ийг сервер дуудна
            const query = new URLSearchParams({ city, guests: String(filters.guests || 1) });
            if (filters.checkIn) query.set('checkIn', filters.checkIn);
            if (filters.checkOut) query.set('checkOut', filters.checkOut);

            if (near) {
                query.set('lat', String(near.lat));
                query.set('lng', String(near.lng));
            }

            const response = await fetch(`/api/hotels?${query}`);
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);

            // Хот хурдан солиход хуучин хариу шинийг дарахаас сэргийлэх
            if (requestId !== latestRequest.current) return;

            setHotels(data.hotels);
            setAllHotels(data.hotels);
            setIsDemo(data.demo);
        } catch (err) {
            if (requestId !== latestRequest.current) return;
            console.error('Error loading hotels:', err); // Алдааг лог хийх
            setError(err instanceof Error ? err.message : 'Failed to load hotels'); // Хэрэглэгчид харуулах алдаа
            setHotels([]); // Хоосон жагсаалт
            setAllHotels([]); // Хоосон жагсаалт
        } finally {
            if (requestId === latestRequest.current) setLoading(false); // Ачаалж дуусах
        }
    };

    return { hotels, allHotels, loading, error, isDemo, searchHotels, setHotels }; // Хукийн буцаах утгууд
}
