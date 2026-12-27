import { Hotel } from '@/types/hotel';

/**
 * Жишээ буудлууд (зохиомол). Rakuten түлхүүр тохируулаагүй үед харагдана.
 * Шинээр нэмэхдээ доорх хүснэгтэд нэг мөр нэмнэ.
 */

const AMENITIES = {
  wifi: '📶 WiFi',
  parking: '🅿️ Parking',
  onsen: '♨️ Onsen',
  breakfast: '🍳 Breakfast',
  restaurant: '🍽️ Restaurant',
  gym: '🏋️ Gym',
  pool: '🏊 Pool',
  spa: '💆 Spa',
  bar: '🍸 Bar',
};

const DESCRIPTIONS = {
  budget: {
    en: 'Simple, clean rooms at a friendly price, a short walk from the station',
    jp: '駅から徒歩圏内、手頃な料金で清潔なお部屋',
    mn: 'Галт тэрэгний буудлаас алхах зайд, хямд үнэтэй, цэвэрхэн өрөөнүүд',
  },
  business: {
    en: 'Comfortable city hotel, well suited to business trips and sightseeing',
    jp: 'ビジネスにも観光にも便利な快適シティホテル',
    mn: 'Ажлын болон аяллын зорилгоор буухад тохиромжтой, тухтай буудал',
  },
  ryokan: {
    en: 'Traditional Japanese inn with tatami rooms and seasonal cuisine',
    jp: '畳のお部屋と季節の料理を楽しめる和の宿',
    mn: 'Татами өрөө, улирлын хоолтой япон уламжлалт буудал',
  },
  resort: {
    en: 'Relaxing resort with beautiful views, made for a slow holiday',
    jp: '美しい景色の中でゆっくり過ごせるリゾート',
    mn: 'Үзэсгэлэнт байгальтай, тайван амрахад зориулсан амралтын газар',
  },
  luxury: {
    en: 'Elegant luxury hotel with spacious suites and attentive service',
    jp: '広々としたスイートと行き届いたサービスの高級ホテル',
    mn: 'Өргөн тасалгаа, өндөр түвшний үйлчилгээтэй тансаг зэрэглэлийн буудал',
  },
};

// Нэг өрөөнд багтах хүний тоо
const CAPACITY = { budget: 2, business: 3, ryokan: 4, resort: 5, luxury: 6 };

const PHOTOS = {
  terrace: '1445019980597-93fa8acb246c',
  palmHotel: '1455587734955-081b22074882',
  kyotoStreet: '1493976040374-85c8e12f0c0e',
  darkRoom: '1496417263034-38ec4f0b665a',
  classicRoom: '1505693416388-ac5ce068fe85',
  tropicalPool: '1520250497591-112f2f40a3f4',
  smallRoom: '1522771739844-6a9f6d5f14af',
  oceanPool: '1540541338287-41700207dee6',
  grandNight: '1542314831-068cd1dbfeeb',
  kyotoPagoda: '1545569341-9eb8b30979d9',
  livingRoom: '1560448204-e02f11c3d0e2',
  poolVilla: '1564501049412-61c2a3083791',
  woodenLodge: '1566073771259-6a8506099945',
  eveningPool: '1571896349842-33c89424de2d',
  modernSuite: '1578683010236-d716f9a3f461',
  woodRoom: '1582719478250-c89cae4dc85b',
  seaDeck: '1584132967334-10e028bd69f7',
  redChairSuite: '1590490360182-c33d57733427',
  osakaStreet: '1590559899731-a382839e5549',
  warmRoom: '1611892440504-42a792e24d32',
  kingRoom: '1618773928121-c32242e63f39',
  brightRoom: '1631049307264-da0ec9d70304',
};

const PREFECTURES = {
  Tokyo: '東京都',
  Osaka: '大阪府',
  Kyoto: '京都府',
  Hokkaido: '北海道',
  Okinawa: '沖縄県',
  Fukuoka: '福岡県',
};

// Станц (станцгүй бол хот)-ын ойролцоо байршил [өргөрөг, уртраг]
const LOCATIONS: Record<string, [number, number]> = {
  'Ueno': [35.7138, 139.7773],
  'Asakusa': [35.7108, 139.7976],
  'Shinjuku': [35.6909, 139.7003],
  'Yotsuya': [35.6860, 139.7302],
  'Shibuya': [35.6580, 139.7016],
  'Ginza': [35.6717, 139.7650],
  'Hamamatsucho': [35.6555, 139.7571],
  'Namba': [34.6661, 135.5010],
  'Nipponbashi': [34.6668, 135.5063],
  'Umeda': [34.7025, 135.4976],
  'Yodoyabashi': [34.6926, 135.5015],
  'Tennoji': [34.6467, 135.5138],
  'Universal City': [34.6680, 135.4380],
  'Morinomiya': [34.6813, 135.5340],
  'Kyoto': [34.9858, 135.7588],
  'Shijo': [34.9956, 135.7595],
  'Gion-Shijo': [35.0038, 135.7723],
  'Kiyomizu-Gojo': [34.9959, 135.7686],
  'Saga-Arashiyama': [35.0186, 135.6812],
  'Nijojo-mae': [35.0115, 135.7515],
  'Kyoto-Kawaramachi': [35.0037, 135.7690],
  'Odori': [43.0606, 141.3545],
  'Susukino': [43.0553, 141.3533],
  'Sapporo': [43.0687, 141.3508],
  'Makomanai': [42.9903, 141.3565],
  'Otaru': [43.1979, 140.9937],
  'Niseko': [42.8048, 140.6874],
  'Kutchan': [42.9017, 140.7587],
  'Makishi': [26.2169, 127.6915],
  'Asahibashi': [26.2121, 127.6755],
  'Chatan': [26.3166, 127.7570],
  'Onna': [26.4975, 127.8536],
  'Nago': [26.5916, 127.9774],
  'Hakata': [33.5898, 130.4207],
  'Nakasu-Kawabata': [33.5949, 130.4063],
  'Tenjin': [33.5914, 130.3989],
  'Ohorikoen': [33.5892, 130.3786],
  'Nishijin': [33.5837, 130.3597],
  'Chikuzen-Maebaru': [33.5573, 130.1995],
};

type Row = [
  name: string,
  nameJp: string,
  nameMn: string,
  city: string, // Дүүрэг/хот
  cityJp: string,
  station: string,
  price: number, // Нэг шөнийн үнэ (иен)
  rating: number,
  reviewCount: number,
  kind: keyof typeof DESCRIPTIONS,
  photo: keyof typeof PHOTOS,
  amenities: (keyof typeof AMENITIES)[],
];

const ROWS: Record<keyof typeof PREFECTURES, Row[]> = {
  Tokyo: [
    ['Ueno Komorebi Inn', '上野こもれびイン', 'Үэно Коморэби Инн', 'Taito', '台東区', 'Ueno', 6800, 3.9, 842, 'budget', 'smallRoom', ['wifi']],
    ['Asakusa Lantern House', '浅草ちょうちんの宿', 'Асакуса Дэнлүүт буудал', 'Taito', '台東区', 'Asakusa', 13500, 4.4, 615, 'ryokan', 'woodRoom', ['wifi', 'breakfast', 'onsen']],
    ['Shinjuku Neon Hotel', '新宿ネオンホテル', 'Шинжүкү Неон Зочид буудал', 'Shinjuku', '新宿区', 'Shinjuku', 16800, 4.2, 1930, 'business', 'darkRoom', ['wifi', 'restaurant', 'bar']],
    ['Shinjuku Garden Stay', '新宿ガーデンステイ', 'Шинжүкү Гарден Стэй', 'Shinjuku', '新宿区', 'Yotsuya', 9400, 4.0, 507, 'business', 'brightRoom', ['wifi', 'breakfast']],
    ['Shibuya Skyline Hotel', '渋谷スカイラインホテル', 'Шибүяа Скайлайн Зочид буудал', 'Shibuya', '渋谷区', 'Shibuya', 24500, 4.5, 1124, 'business', 'kingRoom', ['wifi', 'gym', 'bar', 'restaurant']],
    ['Ginza Hanabi Suites', '銀座花火スイート', 'Гинза Ханаби Люкс', 'Chuo', '中央区', 'Ginza', 38000, 4.7, 736, 'luxury', 'redChairSuite', ['wifi', 'spa', 'restaurant', 'breakfast']],
    ['Tokyo Bay Moonlight Palace', '東京ベイ月光パレス', 'Токио Бэй Сарны Гэрэл', 'Minato', '港区', 'Hamamatsucho', 62000, 4.9, 988, 'luxury', 'modernSuite', ['wifi', 'parking', 'pool', 'spa', 'gym', 'restaurant']],
  ],
  Osaka: [
    ['Namba Takoyaki Inn', 'なんばたこ焼きイン', 'Намба Такояаки Инн', 'Chuo-ku', '大阪市中央区', 'Namba', 5900, 3.8, 1310, 'budget', 'smallRoom', ['wifi']],
    ['Dotonbori River Hotel', '道頓堀リバーホテル', 'Дотонбори Ривер Зочид буудал', 'Chuo-ku', '大阪市中央区', 'Nipponbashi', 14200, 4.3, 1768, 'business', 'osakaStreet', ['wifi', 'breakfast', 'bar']],
    ['Umeda Business Hotel', '梅田ビジネスホテル', 'Үмэда Бизнес Зочид буудал', 'Kita-ku', '大阪市北区', 'Umeda', 8800, 4.1, 954, 'business', 'brightRoom', ['wifi', 'restaurant']],
    ['Nakanoshima Riverside Suites', '中之島リバーサイドスイート', 'Наканошима Риверсайд Люкс', 'Kita-ku', '大阪市北区', 'Yodoyabashi', 33500, 4.7, 612, 'luxury', 'redChairSuite', ['wifi', 'gym', 'spa', 'restaurant']],
    ['Tennoji Hot Spring Hotel', '天王寺温泉ホテル', 'Тэнножи Халуун Рашаан', 'Tennoji-ku', '大阪市天王寺区', 'Tennoji', 11800, 4.4, 833, 'ryokan', 'warmRoom', ['wifi', 'onsen', 'breakfast']],
    ['Osaka Bay Family Hotel', '大阪ベイファミリーホテル', 'Осака Бэй Гэр Бүлийн буудал', 'Konohana-ku', '大阪市此花区', 'Universal City', 26500, 4.5, 2145, 'resort', 'livingRoom', ['wifi', 'parking', 'pool', 'breakfast']],
    ['Osaka Castle Grand View', '大阪城グランドビュー', 'Осака Цайз Гранд Вью', 'Chuo-ku', '大阪市中央区', 'Morinomiya', 54000, 4.8, 471, 'luxury', 'grandNight', ['wifi', 'parking', 'spa', 'bar', 'restaurant']],
  ],
  Kyoto: [
    ['Kyoto Station Pocket Hotel', '京都駅前ポケットホテル', 'Киото Стэйшн Покет Зочид буудал', 'Shimogyo-ku', '京都市下京区', 'Kyoto', 7200, 4.0, 1205, 'budget', 'smallRoom', ['wifi']],
    ['Shijo Machiya Stay', '四条町家ステイ', 'Шижо Мачияа Стэй', 'Shimogyo-ku', '京都市下京区', 'Shijo', 15800, 4.5, 428, 'ryokan', 'warmRoom', ['wifi', 'breakfast']],
    ['Gion Hanami Ryokan', '祇園花見旅館', 'Гион Ханами Рёкан', 'Higashiyama-ku', '京都市東山区', 'Gion-Shijo', 28000, 4.8, 692, 'ryokan', 'kyotoStreet', ['wifi', 'onsen', 'breakfast', 'restaurant']],
    ['Higashiyama Pagoda View', '東山パゴダビュー', 'Хигашияма Пагода Вью', 'Higashiyama-ku', '京都市東山区', 'Kiyomizu-Gojo', 42000, 4.7, 356, 'luxury', 'kyotoPagoda', ['wifi', 'spa', 'restaurant', 'bar']],
    ['Arashiyama Bamboo Retreat', '嵐山竹の里', 'Арашияма Хулсан Ойн буудал', 'Ukyo-ku', '京都市右京区', 'Saga-Arashiyama', 58000, 4.9, 287, 'luxury', 'woodRoom', ['wifi', 'parking', 'onsen', 'spa', 'breakfast']],
    ['Nijo Castle Side Hotel', '二条城サイドホテル', 'Нижо Цайз Зочид буудал', 'Nakagyo-ku', '京都市中京区', 'Nijojo-mae', 12400, 4.2, 774, 'business', 'kingRoom', ['wifi', 'gym', 'breakfast']],
    ['Kawaramachi City Hotel', '河原町シティホテル', 'Каварамачи Сити Зочид буудал', 'Nakagyo-ku', '京都市中京区', 'Kyoto-Kawaramachi', 9600, 3.9, 1016, 'business', 'darkRoom', ['wifi', 'restaurant']],
  ],
  Hokkaido: [
    ['Sapporo Snowflake Inn', '札幌スノーフレークイン', 'Саппоро Цасан Ширхэг', 'Chuo-ku, Sapporo', '札幌市中央区', 'Odori', 6400, 4.0, 903, 'budget', 'smallRoom', ['wifi']],
    ['Susukino Night Hotel', 'すすきのナイトホテル', 'Сүсүкино Найт Зочид буудал', 'Chuo-ku, Sapporo', '札幌市中央区', 'Susukino', 10800, 4.1, 1422, 'business', 'darkRoom', ['wifi', 'bar', 'restaurant']],
    ['Sapporo Station Tower Hotel', '札幌駅タワーホテル', 'Саппоро Стэйшн Тауэр', 'Kita-ku, Sapporo', '札幌市北区', 'Sapporo', 18900, 4.4, 1187, 'business', 'kingRoom', ['wifi', 'gym', 'breakfast', 'restaurant']],
    ['Jozankei Valley Onsen', '定山渓谷温泉宿', 'Жозанкэй Хөндийн Рашаан', 'Minami-ku, Sapporo', '札幌市南区', 'Makomanai', 27500, 4.7, 768, 'ryokan', 'warmRoom', ['wifi', 'parking', 'onsen', 'breakfast']],
    ['Otaru Canal Lodge', '小樽運河ロッジ', 'Отарү Сувгийн Лож', 'Otaru', '小樽市', 'Otaru', 8900, 4.3, 534, 'budget', 'livingRoom', ['wifi', 'parking']],
    ['Niseko Powder Resort', 'ニセコパウダーリゾート', 'Нисэко Цасан Амралт', 'Niseko', 'ニセコ町', 'Niseko', 46000, 4.8, 645, 'resort', 'woodRoom', ['wifi', 'parking', 'onsen', 'restaurant', 'bar']],
    ['Niseko Summit Chalet', 'ニセコサミットシャレー', 'Нисэко Саммит Шале', 'Niseko', 'ニセコ町', 'Kutchan', 78000, 4.9, 212, 'luxury', 'modernSuite', ['wifi', 'parking', 'spa', 'gym', 'restaurant']],
  ],
  Okinawa: [
    ['Naha Kokusai Street Inn', '那覇国際通りイン', 'Наха Кокүсай Гудамж Инн', 'Naha', '那覇市', 'Makishi', 6200, 3.9, 1098, 'budget', 'smallRoom', ['wifi']],
    ['Naha Harbor Hotel', '那覇ハーバーホテル', 'Наха Харбор Зочид буудал', 'Naha', '那覇市', 'Asahibashi', 11500, 4.2, 867, 'business', 'palmHotel', ['wifi', 'parking', 'breakfast']],
    ['Chatan Sunset Hotel', '北谷サンセットホテル', 'Чатан Нар Жаргалт', 'Chatan', '北谷町', '', 19800, 4.5, 723, 'resort', 'eveningPool', ['wifi', 'parking', 'pool', 'bar']],
    ['Onna Coral Beach Resort', '恩納コーラルビーチリゾート', 'Онна Шүрэн Эрэг', 'Onna', '恩納村', '', 34500, 4.7, 1356, 'resort', 'oceanPool', ['wifi', 'parking', 'pool', 'spa', 'restaurant']],
    ['Onna Blue Lagoon Villas', '恩納ブルーラグーンヴィラ', 'Онна Хөх Булан Вилла', 'Onna', '恩納村', '', 69000, 4.9, 318, 'luxury', 'poolVilla', ['wifi', 'parking', 'pool', 'spa', 'gym', 'breakfast']],
    ['Nago Seaside Lodge', '名護シーサイドロッジ', 'Наго Далайн Эргийн Лож', 'Nago', '名護市', '', 9200, 4.1, 402, 'budget', 'seaDeck', ['wifi', 'parking']],
    ['Nago Forest Pool Hotel', '名護フォレストプールホテル', 'Наго Ойн Усан Сан', 'Nago', '名護市', '', 25500, 4.6, 589, 'resort', 'tropicalPool', ['wifi', 'parking', 'pool', 'breakfast', 'restaurant']],
  ],
  Fukuoka: [
    ['Hakata Ramen Inn', '博多ラーメンイン', 'Хаката Рамэн Инн', 'Hakata-ku', '福岡市博多区', 'Hakata', 5800, 3.8, 1244, 'budget', 'smallRoom', ['wifi']],
    ['Hakata Station Business Hotel', '博多駅ビジネスホテル', 'Хаката Стэйшн Бизнес', 'Hakata-ku', '福岡市博多区', 'Hakata', 9900, 4.2, 1533, 'business', 'brightRoom', ['wifi', 'breakfast']],
    ['Nakasu Riverside Hotel', '中洲リバーサイドホテル', 'Накасү Риверсайд Зочид буудал', 'Hakata-ku', '福岡市博多区', 'Nakasu-Kawabata', 16500, 4.3, 910, 'business', 'darkRoom', ['wifi', 'bar', 'restaurant']],
    ['Tenjin Urban Hotel', '天神アーバンホテル', 'Тэнжин Урбан Зочид буудал', 'Chuo-ku', '福岡市中央区', 'Tenjin', 21800, 4.5, 678, 'business', 'classicRoom', ['wifi', 'gym', 'restaurant', 'breakfast']],
    ['Ohori Park Garden Suites', '大濠公園ガーデンスイート', 'Охори Парк Гарден Люкс', 'Chuo-ku', '福岡市中央区', 'Ohorikoen', 36000, 4.7, 344, 'luxury', 'redChairSuite', ['wifi', 'parking', 'spa', 'restaurant']],
    ['Momochi Seaside Terrace', '百道シーサイドテラス', 'Момочи Далайн Тэррас', 'Sawara-ku', '福岡市早良区', 'Nishijin', 52000, 4.8, 296, 'luxury', 'grandNight', ['wifi', 'parking', 'pool', 'spa', 'gym']],
    ['Itoshima Hot Spring Lodge', '糸島温泉ロッジ', 'Итошима Рашаант Лож', 'Itoshima', '糸島市', 'Chikuzen-Maebaru', 14800, 4.6, 455, 'ryokan', 'terrace', ['wifi', 'parking', 'onsen', 'breakfast']],
  ],
};

const photoUrl = (id: string) => `https://images.unsplash.com/photo-${id}?w=800`;

export const mockHotels: Hotel[] = Object.entries(ROWS).flatMap(([key, rows]) => {
  const prefecture = key as keyof typeof PREFECTURES;
  return rows.map(
    ([name, nameJp, nameMn, city, cityJp, station, price, rating, reviewCount, kind, photo, amenities], index): Hotel => ({
      id: `demo-${prefecture.toLowerCase()}-${index + 1}`,
      name,
      nameJp,
      nameMn,
      location: `${city}, ${prefecture}`,
      locationJp: `${PREFECTURES[prefecture]}${cityJp}`,
      city,
      prefecture,
      description: DESCRIPTIONS[kind].en,
      descriptionJp: DESCRIPTIONS[kind].jp,
      descriptionMn: DESCRIPTIONS[kind].mn,
      price,
      currency: 'JPY',
      rating,
      reviewCount,
      images: [photoUrl(PHOTOS[photo])],
      amenities: amenities.map(amenity => AMENITIES[amenity]),
      roomTypes: [
        {
          id: 'standard',
          name: 'Standard Room',
          nameJp: 'スタンダードルーム',
          nameMn: 'Энгийн өрөө',
          price,
          capacity: CAPACITY[kind],
          available: true,
        },
      ],
      coordinates: { lat: LOCATIONS[station || city][0], lng: LOCATIONS[station || city][1] },
      nearestStation: station || undefined,
    })
  );
});
