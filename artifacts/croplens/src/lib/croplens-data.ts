export type Language = {
  code: string;
  native: string;
  english: string;
  available: boolean;
};

export const languages: Language[] = [
  { code: 'en', native: 'English', english: 'English', available: true },
  { code: 'hi', native: 'हिन्दी', english: 'Hindi', available: true },
  { code: 'kn', native: 'ಕನ್ನಡ', english: 'Kannada', available: true },
  { code: 'as', native: 'অসমীয়া', english: 'Assamese', available: false },
  { code: 'bn', native: 'বাংলা', english: 'Bengali', available: false },
  { code: 'brx', native: 'बड़ो', english: 'Bodo', available: false },
  { code: 'doi', native: 'डोगरी', english: 'Dogri', available: false },
  { code: 'gu', native: 'ગુજરાતી', english: 'Gujarati', available: false },
  { code: 'kok', native: 'कोंकणी', english: 'Konkani', available: false },
  { code: 'mai', native: 'मैथिली', english: 'Maithili', available: false },
  { code: 'ml', native: 'മലയാളം', english: 'Malayalam', available: false },
  { code: 'mni', native: 'মৈতৈলোন্', english: 'Manipuri', available: false },
  { code: 'mr', native: 'मराठी', english: 'Marathi', available: false },
  { code: 'ne', native: 'नेपाली', english: 'Nepali', available: false },
  { code: 'or', native: 'ଓଡ଼ିଆ', english: 'Odia', available: false },
  { code: 'pa', native: 'ਪੰਜਾਬੀ', english: 'Punjabi', available: false },
  { code: 'sa', native: 'संस्कृतम्', english: 'Sanskrit', available: false },
  { code: 'sat', native: 'ᱥᱟᱱᱛᱟᱲᱤ', english: 'Santali', available: false },
  { code: 'sd', native: 'سنڌي', english: 'Sindhi', available: false },
  { code: 'ta', native: 'தமிழ்', english: 'Tamil', available: false },
  { code: 'te', native: 'తెలుగు', english: 'Telugu', available: false },
  { code: 'ur', native: 'اُردُو', english: 'Urdu', available: false },
];

export const cropGuides = [
  { id: 'rice', name: 'Rice', local: 'Paddy', season: 'Kharif', water: 'High', soil: 'Clay loam', icon: 'grain' },
  { id: 'cotton', name: 'Cotton', local: 'Kapās', season: 'Kharif', water: 'Medium', soil: 'Black soil', icon: 'plant' },
  { id: 'tomato', name: 'Tomato', local: 'Tamatar', season: 'All year', water: 'Medium', soil: 'Sandy loam', icon: 'tomato' },
  { id: 'wheat', name: 'Wheat', local: 'Gehun', season: 'Rabi', water: 'Medium', soil: 'Loam', icon: 'sprout' },
  { id: 'maize', name: 'Maize', local: 'Makka', season: 'Kharif', water: 'Medium', soil: 'Well-drained', icon: 'grain' },
  { id: 'sugarcane', name: 'Sugarcane', local: 'Ganna', season: 'Annual', water: 'High', soil: 'Loam', icon: 'plant' },
  { id: 'chilli', name: 'Chilli', local: 'Mirchi', season: 'Kharif', water: 'Low', soil: 'Sandy loam', icon: 'leaf' },
  { id: 'groundnut', name: 'Groundnut', local: 'Moongphali', season: 'Kharif', water: 'Low', soil: 'Sandy soil', icon: 'seed' },
];

export const newsItems = [
  { id: 1, tag: 'Weather watch', title: 'Light rain likely across northern Karnataka', body: 'A short shower is expected late tomorrow. Keep harvested grain covered and avoid spraying before rain.', time: 'Today · 06:40' },
  { id: 2, tag: 'Market', title: 'Tur dal prices steady at Kalaburagi yard', body: 'Arrivals are normal this week. Compare at least two buyers before accepting a rate.', time: 'Yesterday · 17:20' },
  { id: 3, tag: 'Field note', title: 'Check cotton leaves after morning dew', body: 'Look under leaves for tiny pale spots. Early checking makes treatment simpler and cheaper.', time: 'Yesterday · 09:15' },
  { id: 4, tag: 'Government', title: 'PM-KISAN instalment status can be checked online', body: 'Keep your registered mobile number ready when checking the latest instalment update.', time: '18 Jun · 11:00' },
];

export const marketListings = [
  { id: 'market-1', crop: 'Tur dal', quantity: '18 quintals', price: '₹7,420 / quintal', location: 'Kalaburagi, Karnataka', seller: 'Ramesh P.', fresh: 'Listed 2h ago' },
  { id: 'market-2', crop: 'Onion', quantity: '32 quintals', price: '₹2,680 / quintal', location: 'Nashik, Maharashtra', seller: 'Sushila K.', fresh: 'Listed 5h ago' },
  { id: 'market-3', crop: 'Cotton', quantity: '11 quintals', price: '₹7,180 / quintal', location: 'Dharwad, Karnataka', seller: 'Mahesh G.', fresh: 'Listed yesterday' },
  { id: 'market-4', crop: 'Groundnut', quantity: '9 quintals', price: '₹5,940 / quintal', location: 'Anantapur, Andhra Pradesh', seller: 'Lakshmi N.', fresh: 'Listed yesterday' },
];

export const copy = {
  en: {
    greeting: 'Good morning, farmer',
    nextStep: 'Your next good decision',
    hero: 'Look closely. Grow with confidence.',
    heroBody: 'A simple field companion for checking crops, weather and fair market choices.',
    scan: 'Scan my crop',
    weather: 'Weather today',
    market: 'Market prices',
    news: 'Field news',
    voice: 'Ask CropLens',
    offline: 'Ready offline',
    offlineBody: 'Crop guides and your saved listings work without internet.',
    seeAll: 'See all',
    cropGuides: 'Crop guides',
    language: 'Language',
    settings: 'Settings',
    home: 'Home',
  },
  hi: {
    greeting: 'सुप्रभात, किसान',
    nextStep: 'आपका अगला सही फैसला',
    hero: 'ध्यान से देखें। भरोसे से उगाएँ।',
    heroBody: 'फसल, मौसम और सही बाजार भाव समझने वाला आपका आसान साथी।',
    scan: 'फसल की जाँच करें',
    weather: 'आज का मौसम',
    market: 'बाजार भाव',
    news: 'खेती की खबर',
    voice: 'CropLens से पूछें',
    offline: 'ऑफलाइन तैयार',
    offlineBody: 'फसल गाइड और आपकी सहेजी हुई लिस्टिंग बिना इंटरनेट काम करती हैं।',
    seeAll: 'सभी देखें',
    cropGuides: 'फसल गाइड',
    language: 'भाषा',
    settings: 'सेटिंग्स',
    home: 'होम',
  },
  kn: {
    greeting: 'ಶುಭೋದಯ, ರೈತರೆ',
    nextStep: 'ನಿಮ್ಮ ಮುಂದಿನ ಉತ್ತಮ ನಿರ್ಧಾರ',
    hero: 'ಸೂಕ್ಷ್ಮವಾಗಿ ನೋಡಿ. ವಿಶ್ವಾಸದಿಂದ ಬೆಳೆಯಿರಿ.',
    heroBody: 'ಬೆಳೆ, ಹವಾಮಾನ ಮತ್ತು ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಾಗಿ ನಿಮ್ಮ ಸರಳ ಸಹಾಯಕ.',
    scan: 'ನನ್ನ ಬೆಳೆಯನ್ನು ಸ್ಕ್ಯಾನ್ ಮಾಡಿ',
    weather: 'ಇಂದಿನ ಹವಾಮಾನ',
    market: 'ಮಾರುಕಟ್ಟೆ ಬೆಲೆ',
    news: 'ಕೃಷಿ ಸುದ್ದಿ',
    voice: 'CropLens ಕೇಳಿ',
    offline: 'ಆಫ್‌ಲೈನ್ ಸಿದ್ಧ',
    offlineBody: 'ಬೆಳೆ ಮಾರ್ಗದರ್ಶಿಗಳು ಮತ್ತು ಉಳಿಸಿದ ಪಟ್ಟಿಗಳು ಇಂಟರ್ನೆಟ್ ಇಲ್ಲದೆಯೂ ಕೆಲಸ ಮಾಡುತ್ತವೆ.',
    seeAll: 'ಎಲ್ಲವನ್ನೂ ನೋಡಿ',
    cropGuides: 'ಬೆಳೆ ಮಾರ್ಗದರ್ಶಿಗಳು',
    language: 'ಭಾಷೆ',
    settings: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
    home: 'ಮುಖಪುಟ',
  },
} as const;

export type SupportedCopy = keyof typeof copy;