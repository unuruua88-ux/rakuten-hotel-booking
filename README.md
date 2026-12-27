# 🏨 Японы Зочид Буудлын Захиалгын Систем (JapanStay)

🔗 Сайт: https://rakuten-hotel-booking.vercel.app

Энэхүү төсөл нь **Next.js 14**, **Tailwind CSS**, болон **Rakuten Travel API** ашиглан бүтээгдсэн, орчин үеийн, хурдан ажиллагаатай зочид буудал захиалгын платформ юм.

---

## � Агуулга

1.  [Системийн Архитектур (Схем)](#-системийн-архитектур)
2.  [Төслийг Эхлүүлэх Заавар](#-төслийг-эхлүүлэх-заавар)
3.  [Rakuten API: Дэлгэрэнгүй Тайлбар](#-rakuten-api-дэлгэрэнгүй-тайлбар)
4.  [i18n (Олон Хэлний Систем) Хэрхэн Ажилладаг вэ?](#-i18n-олон-хэлний-систем-хэрхэн-ажилладаг-вэ)
5.  [Төслийн Бүтэц ба Файлууд](#-төслийн-бүтэц-ба-файлууд)

---

## 🏗 Системийн Архитектур

Энэхүү схем нь хэрэглэгч сайтад хандахаас эхлээд API-аас өгөгдөл авах хүртэлх үйл явцыг харуулна.

```mermaid
graph TD
    User[👤 Хэрэглэгч] -->|1. Хайлт хийх| UI[💻 Вэб Сайт (Next.js)]
    UI -->|2. useHotelSearch Hook| Logic[⚙️ Хайлтын Логик]
    Logic -->|3. fetchHotelsFromRakuten| API_Handler[🔌 API Handler (lib/api/rakuten.ts)]
    
    API_Handler -->|4. HTTP GET Request| Rakuten[☁️ Rakuten Travel API]
    
    Rakuten -->|5. JSON Response| API_Handler
    API_Handler -->|6. Өгөгдлийг цэвэрлэх (Transform)| Logic
    Logic -->|7. Шинэчлэгдсэн өгөгдөл| UI
    UI -->|8. Үр дүнг харуулах| User
```

---

## 🚀 Төслийг Эхлүүлэх Заавар

### 1. Шаардлагатай Программууд
*   **Node.js**: v18.0.0 буюу түүнээс дээш хувилбар.
*   **Code Editor**: VS Code (Visual Studio Code) ашиглахыг зөвлөж байна.

### 2. Суулгах
Төслийн хавтас дотор Terminal нээгээд дараах командыг бичнэ:

```bash
npm install
```
Энэ нь `package.json` доторх бүх сангуудыг (React, Next.js, Tailwind гэх мэт) татаж суулгана.

### 3. Тохиргоо (Environment Variables)
Төслийн үндсэн хавтас дотор `.env.local` нэртэй файл үүсгээд дараах мэдээллийг оруулна:

```env
# Rakuten Developers сайтаас авсан Application ID ба Access Key
RAKUTEN_APP_ID=таны_app_id_энд_байна
RAKUTEN_ACCESS_KEY=таны_access_key_энд_байна

# Rakuten-д бүртгүүлсэн сайтын хаяг
RAKUTEN_SITE_URL=http://localhost:3000

# Rakuten Affiliate сайтаас авсан Affiliate ID (Заавал биш)
RAKUTEN_AFFILIATE_ID=таны_affiliate_id_энд_байна
```

### 4. Ажиллуулах
```bash
npm run dev
```
Вэб хөтөч дээрээ `http://localhost:3000` хаягаар орж үзнэ үү.

---

## � Rakuten API: Дэлгэрэнгүй Тайлбар

Бид **Rakuten Travel Simple Hotel Search API**-г ашиглаж байна. Энэ нь үнэгүй бөгөөд кредит карт шаардлагагүй.

### 1. API Key (App ID) яаж авах вэ?
1.  [Rakuten Developers](https://webservice.rakuten.co.jp/) сайт руу орно.
2.  Баруун дээд буланд **"New App"** товчийг дарна.
3.  Forms-ийг бөглөнө (App Name: "MyHotelApp", URL: "http://localhost:3000").
4.  Үүссэн **Application ID** болон **Access Key**-г хуулж аваад `.env.local` файлд хийнэ.

### 2. API Хүсэлт (Request) дотор юу байдаг вэ?
Бид API руу дараах мэдээллийг илгээдэг (`lib/api/rakuten.ts`):

| Параметр | Тайлбар | Жишээ утга |
| :--- | :--- | :--- |
| `applicationId` | Таны нууц түлхүүр | `10320...` |
| `format` | Хариу авах хэлбэр | `json` |
| `latitude` | Хайх газрын өргөрөг | `35.6812` (Токио) |
| `longitude` | Хайх газрын уртраг | `139.7671` (Токио) |
| `searchRadius` | Хайлтын радиус (км) | `3` |
| `checkinDate` | Ирэх огноо | `2024-05-01` |
| `checkoutDate` | Гарах огноо | `2024-05-05` |
| `adultNum` | Хүний тоо | `2` |

### 3. API Хариу (Response) бүтэц
API-аас ирдэг өгөгдөл нь маш том JSON файл байдаг. Үүний бүтэц нь:

```json
{
  "pagingInfo": { "recordCount": 150, ... },
  "hotels": [
    [
      { 
        "hotelBasicInfo": {
          "hotelNo": 12345,
          "hotelName": "Tokyo Station Hotel",
          "hotelImageUrl": "http://...",
          "hotelMinCharge": 15000,
          "reviewAverage": 4.8
        } 
      },
      { 
        "hotelRatingInfo": {
          "serviceAverage": 4.5,
          "locationAverage": 5.0
        } 
      }
    ],
    ...
  ]
}
```

Бид энэ төвөгтэй бүтцийг `transformRakutenResponse` функцээр өөрсдийн ойлгомжтой `Hotel` бүтэц рүү хөрвүүлдэг (`types/hotel.ts`).

---

## 🌍 i18n (Олон Хэлний Систем) Хэрхэн Ажилладаг вэ?

Энэ төсөл нь **Монгол (mn)**, **Англи (en)**, **Япон (jp)** хэлнүүдийг дэмждэг.

### Ажиллах зарчим
1.  **Толь бичиг (`lib/i18n.ts`)**: Бүх орчуулгыг нэг том объект дотор хадгална.
    ```typescript
    export const translations = {
      en: { title: "Hotel Booking", search: "Search" },
      mn: { title: "Зочид буудлын захиалга", search: "Хайх" },
      jp: { title: "ホテル予約", search: "検索" }
    };
    ```
2.  **Hook (`useTranslation`)**: Энэ функц нь сонгогдсон хэлний үгсийг буцаана.
    ```typescript
    // app/page.tsx дотор
    const t = useTranslation('mn'); 
    console.log(t.title); // "Зочид буудлын захиалга" гэж хэвлэнэ
    ```
3.  **Хэл солих**: `Header.tsx` дотор товч дарахад `language` state өөрчлөгдөж, бүх текст автоматаар солигдоно.

---

## 📂 Төслийн Бүтэц ба Файлууд

Файл бүр ямар үүрэгтэйг энд тайлбарлая:

### `app/` (Хуудаснууд)
*   `page.tsx`: **Үндсэн Нүүр Хуудас**.
    *   `useState`: Хэл, шүүлтүүр, хот зэргийг хадгална.
    *   `useEffect`: Хот солигдох үед API-г дуудна.
    *   `SearchBar`, `FilterPanel`, `HotelCard`-уудыг нэгтгэж харуулна.

### `components/` (Бүрэлдэхүүн хэсгүүд)
*   `Header.tsx`: Сайтын толгой. Лого болон хэл солих товчнууд энд байна.
*   `search/SearchBar.tsx`: Хайлтын талбар. Хот, огноо, хүний тоог сонгох хэсэг.
*   `search/FilterPanel.tsx`: Нарийвчилсан шүүлтүүр. Үнэ, үнэлгээ, тав тухыг шүүх.
*   `hotels/HotelCard.tsx`: Зочид буудлын жижиг карт. Зураг, нэр, үнэ, үнэлгээг харуулна.
*   `hotels/HotelDetailsModal.tsx`: Дэлгэрэнгүй мэдээллийн цонх. "Дэлгэрэнгүй" товчийг дарахад гарч ирнэ.

### `lib/` (Туслах функцууд)
*   `api/rakuten.ts`: **Хамгийн чухал файл**.
    *   `fetchHotelsFromRakuten`: API руу хүсэлт илгээнэ.
    *   `transformRakutenResponse`: API-аас ирсэн өгөгдлийг цэвэрлэнэ.
    *   `affiliateId`-г хүсэлтэд явуулж, мөнгө олох холбоосыг Rakuten-аас авна.
*   `hooks/useHotelSearch.ts`: Хайлтын логикийг тусад нь гаргасан файл. Loading, Error зэрэг төлвүүдийг удирдана.
*   `i18n.ts`: Орчуулгын үгс.

### `types/` (Төрлүүд)
*   `hotel.ts`: TypeScript-ийн төрлүүд. `Hotel` объект ямар бүтэцтэй байхыг энд зааж өгдөг.

---

## � Affiliate (Мөнгө олох) Систем

Энэ систем нь Rakuten Affiliate-тай холбогдсон.

1.  Хэрэглэгч "Захиалах" (Book Now) товчийг дарна.
2.  Систем хайлтын хүсэлтэд таны Affiliate ID-г (`affiliateId`) явуулсан тул Rakuten бэлэн affiliate холбоос буцаасан байна.
3.  Хэрэглэгч Rakuten сайт руу шилжиж захиалга хийнэ.
4.  Захиалга амжилттай болвол Rakuten танд шимтгэл (1% - 3%) төлнө.

---

Хэрэв танд нэмэлт асуулт байвал кодын файл бүрийн эхэнд болон мөр бүрт **Монгол тайлбар (Comment)** бичсэн байгаа тул тэдгээрийг уншаарай. Амжилт хүсье! 🚀
