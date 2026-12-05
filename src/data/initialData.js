import { getSceneImage } from '../utils/sceneImages';

export const STATUS_STEPS = [
  'Yangi',
  'Qabul qilindi',
  'Ishchi guruh yoʻlda',
  'Taʼmirlanmoqda',
  'Hal qilindi'
];

export const NAVOIY_CENTER = [40.0985, 65.3792];

export const CATEGORY_META = {
  water: {
    id: 'water',
    label: 'Suv taʼminoti',
    agencyName: 'Suv idorasi',
    officialOrg: '«Navoiy suv taʼminoti» AJ',
    color: '#2563EB',
    badgeBg: 'bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300 border-blue-200 dark:border-blue-800',
    subTypes: [
      { label: 'Magistral suv quvuri yorilishi', autoPriority: 'Shoshilinch' },
      { label: 'Ichimlik suvi shlangi oqishi', autoPriority: 'Oddiy' },
      { label: 'Quduq qopqogʻi ochiq / toshish', autoPriority: 'Shoshilinch' }
    ]
  },
  gas: {
    id: 'gas',
    label: 'Gaz taʼminoti',
    agencyName: 'Gaz idorasi',
    officialOrg: '«Hududgaz Navoiy» GTF',
    color: '#F59E0B',
    badgeBg: 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    subTypes: [
      { label: 'Gaz sizib chiqishi (kuchli hid)', autoPriority: 'Xavfli' },
      { label: 'GRP / Gaz taqsimlash qutisi nosozligi', autoPriority: 'Xavfli' },
      { label: 'Gaz bosimi pasayishi', autoPriority: 'Oddiy' }
    ]
  },
  electric: {
    id: 'electric',
    label: 'Elektr tarmoqlari',
    agencyName: 'Elektr tarmoqlari',
    officialOrg: '«Navoiy HETK» AJ',
    color: '#DC2626',
    badgeBg: 'bg-red-100 text-red-800 dark:bg-red-950/70 dark:text-red-300 border-red-200 dark:border-red-800',
    subTypes: [
      { label: 'Uzilgan tok simi (uchqun chiqmoqda)', autoPriority: 'Xavfli' },
      { label: 'Transformator punkti qizishi / tutun', autoPriority: 'Xavfli' },
      { label: 'Tok stolbasi ogʻishi yoki yoritish uzilishi', autoPriority: 'Shoshilinch' }
    ]
  }
};

export const PRIORITY_META = {
  Oddiy: {
    points: 50,
    weight: 1,
    badge: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-300 dark:border-slate-700'
  },
  Shoshilinch: {
    points: 100,
    weight: 2,
    badge: 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border-amber-300 dark:border-amber-700'
  },
  Xavfli: {
    points: 150,
    weight: 3,
    badge: 'bg-red-100 text-red-800 dark:bg-red-950/80 dark:text-red-300 border-red-300 dark:border-red-700'
  }
};

const now = Date.now();
const hoursAgo = (h) => new Date(now - h * 3600 * 1000).toISOString();

export const INITIAL_BRIGADES = [
  { id: 'BR-W1', category: 'water', name: 'Brigada #4 — 8-kichik tuman', spec: 'Magistral quvur va payvandlash (4 xodim)', status: 'free' },
  { id: 'BR-W2', category: 'water', name: 'Brigada #9 — Gʻalaba shoh koʻchasi', spec: 'Nasos va suv tarmoqlari guruhi (3 xodim)', status: 'busy' },
  { id: 'BR-W3', category: 'water', name: 'Brigada #12 — Guliston / Janubiy', spec: 'Maxsus texnika va avariya guruhi (5 xodim)', status: 'free' },
  { id: 'BR-G1', category: 'gas', name: 'Brigada #2 — Navoiy shahar (104)', spec: 'Gaz xavfsizligi tezkor guruhi (4 xodim)', status: 'free' },
  { id: 'BR-G2', category: 'gas', name: 'Brigada #6 — 10-kichik tuman', spec: 'GRP va yuqori bosim ustasi (3 xodim)', status: 'busy' },
  { id: 'BR-G3', category: 'gas', name: 'Brigada #11 — Meʼmorlar MFY', spec: 'Gaz tarmoqlari taʼmirlash brigadasi (4 xodim)', status: 'free' },
  { id: 'BR-E1', category: 'electric', name: 'Brigada #7 — Navoiy shahar ETK', spec: 'Yuqori kuchlanish va transformator (4 xodim)', status: 'free' },
  { id: 'BR-E2', category: 'electric', name: 'Brigada #3 — Yoshlik MFY ETK', spec: 'Havo liniyalari va avtovishka (5 xodim)', status: 'busy' },
  { id: 'BR-E3', category: 'electric', name: 'Brigada #15 — Shimoliy ETK', spec: 'Kabel va stolba tiklash guruhi (4 xodim)', status: 'free' }
];

export const INITIAL_REPORTS = [
  {
    id: 'TZ-2048',
    category: 'electric',
    title: 'Uzilgan tok simi yoʻlak ustiga tushgan',
    description: 'Daraxt shoxi sinishi oqibatida havo elektr simi uzilib, uchqun chiqarmoqda. Piyodalar uchun xavfli.',
    priority: 'Xavfli',
    status: 'Yangi',
    district: 'Navoiy sh., 8-kichik tuman, Gʻalaba shoh koʻchasi',
    lat: 40.1042,
    lng: 65.3738,
    createdAt: hoursAgo(0.6),
    source: 'Telegram-bot',
    reporterName: 'Xushnudbek E.',
    isMine: true,
    confirmations: 4,
    brigadeId: null,
    brigadeName: null,
    beforeImage: getSceneImage('electric', 'before', 'Navoiy 8-k/t • 40.1042, 65.3738'),
    afterImage: null,
    afterNote: '',
    citizenVerified: null,
    pointsAwarded: 0
  },
  {
    id: 'TZ-2047',
    category: 'gas',
    title: 'Koʻp qavatli uy yonidagi GRP qutisidan gaz sizmoqda',
    description: '24-uy oldidagi sariq gaz taqsimlash qutisi atrofida kuchli gaz hidi sezilmoqda.',
    priority: 'Xavfli',
    status: 'Ishchi guruh yoʻlda',
    district: 'Navoiy sh., 10-kichik tuman, M. Tarobiy koʻchasi',
    lat: 40.1128,
    lng: 65.3768,
    createdAt: hoursAgo(1.4),
    source: 'Veb-platforma',
    reporterName: 'Azizbek Karimov',
    isMine: false,
    confirmations: 6,
    brigadeId: 'BR-G2',
    brigadeName: 'Brigada #6 — 10-kichik tuman',
    beforeImage: getSceneImage('gas', 'before', '10-kichik tuman • Gaz qutisi'),
    afterImage: null,
    afterNote: '',
    citizenVerified: null,
    pointsAwarded: 0
  },
  {
    id: 'TZ-2046',
    category: 'water',
    title: 'Ichimlik suvi quvuri yorilib, koʻchani suv bosmoqda',
    description: 'Asfalt ostidan toza ichimlik suvi otilib chiqmoqda, katta isrof boʻlyapti.',
    priority: 'Shoshilinch',
    status: 'Taʼmirlanmoqda',
    district: 'Navoiy sh., Islom Karimov koʻchasi (Markaz)',
    lat: 40.0986,
    lng: 65.3794,
    createdAt: hoursAgo(2.8),
    source: 'Telegram-bot',
    reporterName: 'Xushnudbek E.',
    isMine: true,
    confirmations: 3,
    brigadeId: 'BR-W2',
    brigadeName: 'Brigada #9 — Gʻalaba shoh koʻchasi',
    beforeImage: getSceneImage('water', 'before', 'I. Karimov koʻchasi • Quvur avariyasi'),
    afterImage: null,
    afterNote: '',
    citizenVerified: null,
    pointsAwarded: 0
  },
  {
    id: 'TZ-2045',
    category: 'electric',
    title: 'Transformator punktida qisqa tutashuv va tutun',
    description: 'TP-118 transformator punktidan gʻuvillagan ovoz va tutun chiqdi, atrofdagi uylarda chiroq oʻchgan.',
    priority: 'Xavfli',
    status: 'Taʼmirlanmoqda',
    district: 'Navoiy sh., Alisher Navoiy koʻchasi (Yoshlik MFY)',
    lat: 40.0926,
    lng: 65.3842,
    createdAt: hoursAgo(3.5),
    source: 'Telegram-bot',
    reporterName: 'Dilnoza Rahimova',
    isMine: false,
    confirmations: 5,
    brigadeId: 'BR-E2',
    brigadeName: 'Brigada #3 — Yoshlik MFY ETK',
    beforeImage: getSceneImage('electric', 'before', 'Yoshlik MFY • TP-118 transformator'),
    afterImage: null,
    afterNote: '',
    citizenVerified: null,
    pointsAwarded: 0
  },
  {
    id: 'TZ-2044',
    category: 'water',
    title: 'Bogʻcha yonidagi suv quvuri yorilishi bartaraf etildi',
    description: 'MTM darvozasi oldidagi suv quvuri xomut va payvand yordamida toʻliq tiklandi.',
    priority: 'Shoshilinch',
    status: 'Hal qilindi',
    district: 'Navoiy sh., 7-kichik tuman, Amir Temur koʻchasi',
    lat: 40.1018,
    lng: 65.3895,
    createdAt: hoursAgo(9.5),
    source: 'Veb-platforma',
    reporterName: 'Xushnudbek E.',
    isMine: true,
    confirmations: 2,
    brigadeId: null,
    brigadeName: 'Brigada #4 — 8-kichik tuman',
    beforeImage: getSceneImage('water', 'before', '7-kichik tuman • Oldingi holat'),
    afterImage: getSceneImage('water', 'after', 'Payvandlash yakunlandi • Isrof toʻxtatildi'),
    afterNote: 'Yorilgan 150mm quvur almashtirildi va bosim sinovidan oʻtkazildi.',
    citizenVerified: null,
    pointsAwarded: 100
  },
  {
    id: 'TZ-2043',
    category: 'gas',
    title: 'Mahalla kirishidagi gaz ventili sizishi tuzatildi',
    description: 'Yer usti gaz quvuri flanets birikmasidagi sizish yangi prokladka bilan germetiklandi.',
    priority: 'Xavfli',
    status: 'Hal qilindi',
    district: 'Navoiy sh., 9-kichik tuman, Meʼmorlar koʻchasi',
    lat: 40.1092,
    lng: 65.3682,
    createdAt: hoursAgo(18.0),
    source: 'Telegram-bot',
    reporterName: 'Xushnudbek E.',
    isMine: true,
    confirmations: 3,
    brigadeId: null,
    brigadeName: 'Brigada #2 — Navoiy shahar (104)',
    beforeImage: getSceneImage('gas', 'before', 'Meʼmorlar koʻchasi • Gaz flanetsi'),
    afterImage: getSceneImage('gas', 'after', '104 xizmati: Koʻpikli tekshiruv — toza'),
    afterNote: 'Flanets muhrlandi, gaz analizatori bilan 0% sizish tasdiqlandi.',
    citizenVerified: 'approved',
    pointsAwarded: 150
  },
  {
    id: 'TZ-2042',
    category: 'water',
    title: 'Sugʻorish va ichimlik tarmogʻi ulanish joyida oqish',
    description: 'Yoʻl chetidagi quduqdan suv sizib chiqmoqda.',
    priority: 'Oddiy',
    status: 'Qabul qilindi',
    district: 'Navoiy sh., Janubiy koʻchasi, Guliston MFY',
    lat: 40.0858,
    lng: 65.3748,
    createdAt: hoursAgo(4.2),
    source: 'Telegram-bot',
    reporterName: 'Jasur Tursunov',
    isMine: false,
    confirmations: 1,
    brigadeId: null,
    brigadeName: null,
    beforeImage: getSceneImage('water', 'before', 'Guliston MFY • Quduq oqishi'),
    afterImage: null,
    afterNote: '',
    citizenVerified: null,
    pointsAwarded: 0
  }
];

export const REWARD_STORE_ITEMS = [
  {
    id: 'RW-1',
    type: 'utility',
    utilityType: 'Elektr energiyasi',
    title: 'Elektr energiyasi uchun 50 000 soʻm kompensatsiya',
    desc: 'Shaxsiy Navoiy HETK hisob raqamingizga toʻgʻridan-toʻgʻri kommunal keshbek tushiriladi.',
    cost: 200,
    uzsValue: 50000
  },
  {
    id: 'RW-2',
    type: 'utility',
    utilityType: 'Tabiiy gaz',
    title: 'Tabiiy gaz toʻlovi uchun 50 000 soʻm kompensatsiya',
    desc: 'Hududgaz Navoiy abonent hisob raqamiga kompensatsiya oʻtkazmasi.',
    cost: 200,
    uzsValue: 50000
  },
  {
    id: 'RW-3',
    type: 'utility',
    utilityType: 'Ichimlik suvi',
    title: 'Suv taʼminoti uchun 35 000 soʻm kompensatsiya',
    desc: 'Navoiy suv taʼminoti shaxsiy hisob raqamiga bonus mablagʻ.',
    cost: 140,
    uzsValue: 35000
  },
  {
    id: 'RW-4',
    type: 'utility',
    utilityType: 'Yillik paket',
    title: 'Yil yakuni: 150 000 soʻmlik kommunal imtiyoz paketi',
    desc: 'Yagona kommunal billing orqali barcha kommunal toʻlovlarga yillik kompensatsiya.',
    cost: 500,
    uzsValue: 150000
  },
  {
    id: 'RW-5',
    type: 'partner',
    utilityType: 'Transport',
    title: 'Jamoat transporti 30 kunlik imtiyoz vaucheri',
    desc: 'Navoiy shahar avtobus yoʻnalishlari uchun oylik elektron karta vaucheri.',
    cost: 180,
    uzsValue: 0
  },
  {
    id: 'RW-6',
    type: 'partner',
    utilityType: 'Ekologiya',
    title: 'Energiya tejovchi LED lampalar toʻplami (5 dona)',
    desc: 'Hamkor doʻkonlardan QR-kod orqali olib ketish vaucheri.',
    cost: 150,
    uzsValue: 0
  }
];

export const CERTIFICATES_LIST = [
  {
    id: 'CERT-1',
    title: 'Faol fuqaro',
    subtitle: 'Navoiy shahrida kommunal resurslarni tejash va tezkor xabar berishdagi faol ishtiroki uchun',
    requiredPoints: 100,
    badgeColor: '#2563EB'
  },
  {
    id: 'CERT-2',
    title: 'Hudud posboni',
    subtitle: 'Favqulodda kommunal xavflarning oldini olish va mahalla xavfsizligiga qoʻshgan hissasi uchun',
    requiredPoints: 250,
    badgeColor: '#10B981'
  },
  {
    id: 'CERT-3',
    title: 'Kommunal xavfsizlik elchisi',
    subtitle: 'Jamoatchilik nazorati va ekologik barqarorlik boʻyicha yillik namunali koʻrsatkichi uchun',
    requiredPoints: 500,
    badgeColor: '#F59E0B'
  }
];

export const INITIAL_CITIZEN_LEADERBOARD = [
  { id: 'c1', name: 'Karimov Azizbek', district: 'Navoiy sh., 10-kichik tuman', monthlyPts: 420, yearlyPts: 2450, reports: 19 },
  { id: 'c2', name: 'Rahimova Dilnoza', district: 'Navoiy sh., Yoshlik MFY', monthlyPts: 360, yearlyPts: 2110, reports: 16 },
  { id: 'c3', name: 'Sodiqov Javohir', district: 'Navoiy sh., 8-kichik tuman', monthlyPts: 290, yearlyPts: 1890, reports: 14 },
  { id: 'c4', name: 'Tursunov Jasur', district: 'Navoiy sh., Guliston MFY', monthlyPts: 240, yearlyPts: 1540, reports: 11 },
  { id: 'c5', name: 'Nazarova Madina', district: 'Navoiy sh., 7-kichik tuman', monthlyPts: 195, yearlyPts: 1320, reports: 9 }
];

export const INITIAL_AGENCY_METRICS = {
  water: { avgHours: 2.1, ratingSum: 47, ratingCount: 10, baseResolved: 2480 },
  gas: { avgHours: 1.4, ratingSum: 49, ratingCount: 10, baseResolved: 1920 },
  electric: { avgHours: 1.9, ratingSum: 46, ratingCount: 10, baseResolved: 2790 }
};

export const TASHKENT_SPOTS = [
  { name: 'Navoiy sh., Islom Karimov koʻchasi', lat: 40.0985, lng: 65.3792 },
  { name: 'Navoiy sh., 8-k/t, Gʻalaba shoh koʻchasi', lat: 40.1042, lng: 65.3738 },
  { name: 'Navoiy sh., Alisher Navoiy bogʻi atrofi', lat: 40.0928, lng: 65.3835 },
  { name: 'Navoiy sh., 10-k/t, M. Tarobiy koʻchasi', lat: 40.1128, lng: 65.3768 },
  { name: 'Navoiy sh., 9-k/t, Meʼmorlar koʻchasi', lat: 40.1092, lng: 65.3682 },
  { name: 'Navoiy sh., Janubiy koʻchasi (Guliston)', lat: 40.0858, lng: 65.3748 }
];
