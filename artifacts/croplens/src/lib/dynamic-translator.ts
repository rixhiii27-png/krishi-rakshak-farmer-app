/**
 * KRISHI RAKSHAK - Central Dynamic Content Localization Engine
 * Provides authentic, farmer-friendly agricultural translations for:
 * 1. Plant names, descriptions, uses, soils, water requirements, and care guides
 * 2. Diseases, symptoms, severity, and treatments
 * 3. Weather alerts, condition descriptions, and spray recommendations
 * 4. Market crop names, mandi details, units, and price explanations
 * 5. Farm tracker crop stages, activity types, and notes
 * 6. Agricultural news summaries and tips
 *
 * Supports all 22 8th Schedule Indian Languages + English.
 */

import type { AppLanguage } from './locales/types';
import type { PlantRecord } from './plant-database';

// 1. Comprehensive Regional Crop Name Mapping
export const CROP_NAME_LOCALIZATIONS: Record<string, Partial<Record<AppLanguage, string>>> = {
  tomato: {
    en: 'Tomato',
    hi: 'टमाटर',
    kn: 'ಟೊಮೇಟೊ',
    ta: 'தக்காளி',
    te: 'టమోటా',
    bn: 'টমেটো',
    mr: 'टोमॅटो',
    gu: 'ટામેટા',
    ml: 'തക്കാളി',
    or: 'ଟମାଟୋ',
    pa: 'ਟਮਾਟਰ',
    as: 'বিলাহী',
    mai: 'टमाटर',
    sa: 'रक्तवार्ताकम्',
    kok: 'टोमॅटो',
    ne: 'गोलभेँडा / टमाटर',
    sd: 'ٽماٽر',
    doi: 'टमाटर',
    mni: 'খামেন আসংবা',
    brx: 'थामाथुर',
    sat: 'ᱴᱟᱢᱟᱴᱟᱨ',
    ks: 'ٹماٹر',
  },
  mango: {
    en: 'Mango',
    hi: 'आम',
    kn: 'ಮಾವು',
    ta: 'மாம்பழம்',
    te: 'మామిడి',
    bn: 'আম',
    mr: 'आंबा',
    gu: 'કેરી',
    ml: 'മാങ്ങ',
    or: 'ଆମ୍ବ',
    pa: 'ਅੰਬ',
    as: 'আম',
    mai: 'आम',
    sa: 'आम्रम्',
    kok: 'आंबो',
    ne: 'आँप',
    sd: 'انب',
    doi: 'अंब',
    mni: 'হেইনোউ',
    brx: 'थाइजौ',
    sat: 'ᱩᱞ',
    ks: 'امب',
  },
  rice: {
    en: 'Rice / Paddy',
    hi: 'धान / चावल',
    kn: 'ಭತ್ತ / ಅಕ್ಕಿ',
    ta: 'நெல் / அரிசி',
    te: 'వరి / బియ్యం',
    bn: 'ধান / চাল',
    mr: 'भात / तांदूळ',
    gu: 'ડાંગર / ચોખા',
    ml: 'നെല്ല് / അരി',
    or: 'ଧାନ / ଚାଉଳ',
    pa: 'ਝੋਨਾ / ਚਾਵਲ',
    as: 'ধান / চাউল',
    mai: 'धान / चाउर',
    sa: 'धान्यम् / व्रीहिः',
    kok: 'भात / तांदूळ',
    ne: 'धान / चामल',
    sd: 'چانور',
    doi: 'झोना / चोल',
    mni: 'ফৌ / চেং',
    brx: 'माइ',
    sat: 'ᱦᱩᱲᱩ / ᱪᱟᱣᱞᱮ',
    ks: 'دانی / تومل',
  },
  wheat: {
    en: 'Wheat',
    hi: 'गेहूँ',
    kn: 'ಗೋಧಿ',
    ta: 'கோதுமை',
    te: 'గోధుమలు',
    bn: 'গম',
    mr: 'गहू',
    gu: 'ઘઉં',
    ml: 'ഗോതമ്പ്',
    or: 'ଗହମ',
    pa: 'ਕਣਕ',
    as: 'ঘেঁহু',
    mai: 'गेहूँ',
    sa: 'गोधूमः',
    kok: 'गंव',
    ne: 'गहुँ',
    sd: 'ڪڻڪ',
    doi: 'कणक',
    mni: 'গেহুম',
    brx: 'गहम',
    sat: 'ᱜᱩᱦᱩᱢ',
    ks: 'گنہ',
  },
  cotton: {
    en: 'Cotton',
    hi: 'कपास',
    kn: 'ಹತ್ತಿ',
    ta: 'பருத்தி',
    te: 'పత్తి',
    bn: 'তুলা',
    mr: 'कापूस',
    gu: 'કપાસ',
    ml: 'പരുത്തി',
    or: 'କପା',
    pa: 'ਕਪਾਹ / ਨਰਮਾ',
    as: 'কপাহ',
    mai: 'कपास',
    sa: 'कार्पासः',
    kok: 'कापूस',
    ne: 'कपास',
    sd: 'ڪپهه',
    doi: 'कपास',
    mni: 'লশিং',
    brx: 'खुन्दुं',
    sat: 'ᱠᱟᱥᱠᱚᱢ',
    ks: 'کپاس',
  },
  chilli: {
    en: 'Chilli',
    hi: 'मिर्च',
    kn: 'ಮೆಣಸಿನಕಾಯಿ',
    ta: 'மிளகாய்',
    te: 'మిరపకాయ',
    bn: 'লঙ্কা',
    mr: 'मिरची',
    gu: 'મરચાં',
    ml: 'പച്ചമുളക്',
    or: 'ଲଙ୍କା',
    pa: 'ਮਿਰਚ',
    as: 'জলকীয়া',
    mai: 'मरिच',
    sa: 'मरीचिका',
    kok: 'मिरसांग',
    ne: 'खुर्सानी',
    sd: 'مرچ',
    doi: 'मिर्च',
    mni: 'মোরোক',
    brx: 'फाबाय',
    sat: 'ᱢᱟᱨᱤᱪ',
    ks: 'مرژوانٛگنہٕ',
  },
  potato: {
    en: 'Potato',
    hi: 'आलू',
    kn: 'ಆಲೂಗಡ್ಡೆ',
    ta: 'உருளைக்கிழங்கு',
    te: 'బంగాళాదుంప',
    bn: 'আলু',
    mr: 'बटाटा',
    gu: 'બટાકા',
    ml: 'ഉരുളക്കിഴങ്ങ്',
    or: 'ଆଳୁ',
    pa: 'ਆਲੂ',
    as: 'আলু',
    mai: 'आलू',
    sa: 'आलुकम्',
    kok: 'बटाटो',
    ne: 'आलु',
    sd: 'پٽاٽو',
    doi: 'आलू',
    mni: 'আলু',
    brx: 'थालिर',
    sat: 'ᱟᱹᱞᱩ',
    ks: 'ألُو',
  },
  onion: {
    en: 'Onion',
    hi: 'प्याज',
    kn: 'ಈರುಳ್ಳಿ',
    ta: 'வெங்காயம்',
    te: 'ఉల్లిపాయ',
    bn: 'পেঁয়াজ',
    mr: 'कांदा',
    gu: 'ડુંગળી',
    ml: 'സവാള / ഉള്ളി',
    or: 'ପିଆଜ',
    pa: 'ਪਿਆਜ਼ / ਗੰਢਾ',
    as: 'পিয়াঁজ',
    mai: 'पियाज',
    sa: 'पलाण्डुः',
    kok: 'पियाव',
    ne: 'प्याज',
    sd: 'بصر',
    doi: 'पियाज',
    mni: 'তিলহৌ',
    brx: 'फिआस',
    sat: 'ᱯᱮᱭᱟᱡᱽ',
    ks: 'گنڈٕ',
  },
  maize: {
    en: 'Maize / Corn',
    hi: 'मक्का / भुट्टा',
    kn: 'ಮೆಕ್ಕೆಜೋಳ',
    ta: 'மக்காச்சோளம்',
    te: 'మొక్కజొన్న',
    bn: 'ভুট্টা',
    mr: 'मका',
    gu: 'મકાઈ',
    ml: 'ചോളം',
    or: 'ମକା',
    pa: 'ਮੱਕੀ',
    as: 'মাকৈ',
    mai: 'मक्का',
    sa: 'महाकायः',
    kok: 'मको',
    ne: 'मकै',
    sd: 'مکئي',
    doi: 'छल्ली / मक्की',
    mni: 'চুহি',
    brx: 'माखै',
    sat: 'ᱡᱚᱱᱰᱨᱟ',
    ks: 'مکئی',
  },
  sugarcane: {
    en: 'Sugarcane',
    hi: 'गन्ना',
    kn: 'ಕಬ್ಬು',
    ta: 'கரும்பு',
    te: 'చెరకు',
    bn: 'আখ',
    mr: 'ऊस',
    gu: 'શેરડી',
    ml: 'കരിമ്പ്',
    or: 'ଆଖୁ',
    pa: 'ਗੰਨਾ',
    as: 'কুঁহিয়াৰ',
    mai: 'ऊख',
    sa: 'इक्षुः',
    kok: 'ऊंस',
    ne: 'उखु',
    sd: 'ڪمند',
    doi: 'गन्ना',
    mni: 'চু',
    brx: 'खेरहौ',
    sat: 'ᱟᱹᱠᱷ',
    ks: 'نۄکھ',
  },
  soybean: {
    en: 'Soybean',
    hi: 'सोयाबीन',
    kn: 'ಸೋಯಾಬೀನ್',
    ta: 'சோயாபீன்',
    te: 'సోయాచిక్కుడు',
    bn: 'সয়াবিন',
    mr: 'सोयाबीन',
    gu: 'સોયાબીન',
    ml: 'സോയാബീൻ',
    or: 'ସୋୟାବିନ୍',
    pa: 'ਸੋਇਆਬੀਨ',
    as: 'ছয়াবিন',
    mai: 'सोयाबीन',
    sa: 'सोयाबीनम्',
    kok: 'सोयाबीन',
    ne: 'भटमास / सोयबिन',
    sd: 'سويا بين',
    doi: 'सोयाबीन',
    mni: 'হৱাইজার',
    brx: 'सयाबीन',
    sat: 'ᱥᱚᱭᱟᱵᱤᱱ',
    ks: 'سویا بین',
  },
  mustard: {
    en: 'Mustard',
    hi: 'सरसों',
    kn: 'ಸಾಸಿವೆ',
    ta: 'கடுகு',
    te: 'ఆవాలు',
    bn: 'সরিষা',
    mr: 'मोहरी',
    gu: 'રાઈ / સરસવ',
    ml: 'കടുക്',
    or: 'ସୋରିଷ',
    pa: 'ਸਰ੍ਹੋਂ',
    as: 'সৰিয়হ',
    mai: 'तोरी / सरसो',
    sa: 'सर्षपः',
    kok: 'ससंव',
    ne: 'तोरी',
    sd: 'سرنهن',
    doi: 'सरों',
    mni: 'হাংগাম',
    brx: 'बिसाम',
    sat: 'ᱢᱟᱹᱱᱤ',
    ks: 'ਸਰਿਆਹ',
  },
  groundnut: {
    en: 'Groundnut / Peanut',
    hi: 'मूंगफली',
    kn: 'ಕಡಲೆಕಾಯಿ',
    ta: 'வேர்க்கடலை',
    te: 'వేరుశనగ',
    bn: 'চিনাবাদাম',
    mr: 'भुईमूग',
    gu: 'મગફળી',
    ml: 'നിലക്കടല',
    or: 'ଚିନାବାଦାମ',
    pa: 'ਮੂੰਗਫਲੀ',
    as: 'বাদাম',
    mai: 'बादाम',
    sa: 'भूमुद्गः',
    kok: 'भुंयचणे',
    ne: 'बदाम',
    sd: 'مڱ ڦلي',
    doi: 'मूंगफली',
    mni: 'হৱাই আসংবা',
    brx: 'बादाम',
    sat: 'ᱵᱟᱫᱟᱢ',
    ks: 'مۄنٛگ پھٔلؠ',
  },
  banana: {
    en: 'Banana',
    hi: 'केला',
    kn: 'ಬಾಳೆಹಣ್ಣು',
    ta: 'வாழைப்பழம்',
    te: 'అరటిపండు',
    bn: 'কলা',
    mr: 'केळी',
    gu: 'કેળાં',
    ml: 'വാഴപ്പഴം',
    or: 'କଦଳୀ',
    pa: 'ਕੇਲਾ',
    as: 'কল',
    mai: 'केला',
    sa: 'कदलीफलम्',
    kok: 'केळें',
    ne: 'केरा',
    sd: 'ڪيلو',
    doi: 'केला',
    mni: 'লাফোই',
    brx: 'थालिर',
    sat: 'ᱠᱟᱭᱨᱟ',
    ks: 'کؠل',
  },
  brinjal: {
    en: 'Brinjal / Eggplant',
    hi: 'बैंगन',
    kn: 'ಬದನೆಕಾಯಿ',
    ta: 'கத்தரிக்காய்',
    te: 'వంకాయ',
    bn: 'বেগুন',
    mr: 'वांगी',
    gu: 'રીંગણ',
    ml: 'വഴുതനങ്ങ',
    or: 'ବାଇଗଣ',
    pa: 'ਬੈਂਗਣ',
    as: 'বেঙেনা',
    mai: 'भाँटा',
    sa: 'वार्ताकम्',
    kok: 'वांगें',
    ne: 'भन्टा',
    sd: 'واڱڻ',
    doi: 'बैंगण',
    mni: 'খামেন',
    brx: 'फान्थाव',
    sat: 'ᱵᱮᱝᱜᱟᱲ',
    ks: 'وانٛگن',
  },
  garlic: {
    en: 'Garlic',
    hi: 'लहसुन',
    kn: 'ಬೆಳ್ಳುಳ್ಳಿ',
    ta: 'பூண்டு',
    te: 'వెల్లుల్లి',
    bn: 'রসুন',
    mr: 'लसूण',
    gu: 'લસણ',
    ml: 'വെളുത്തുള്ളി',
    or: 'ରସୁଣ',
    pa: 'ਲਸਣ',
    as: 'নহৰু',
    mai: 'लहसुन',
    sa: 'लशुनम्',
    kok: 'लोसूण',
    ne: 'लसुन',
    sd: 'ٿوم',
    doi: 'थूम',
    mni: 'চনাম',
    brx: 'सामब्राम',
    sat: 'ᱨᱟᱹᱥᱩᱬ',
    ks: 'روہم',
  },
  ginger: {
    en: 'Ginger',
    hi: 'अदरक',
    kn: 'ಶುಂಠಿ',
    ta: 'இஞ்சி',
    te: 'అల్లం',
    bn: 'আদা',
    mr: 'आले',
    gu: 'આદુ',
    ml: 'ഇഞ്ചി',
    or: 'ଅଦା',
    pa: 'ਅਦਰਕ',
    as: 'আদা',
    mai: 'आदि',
    sa: 'आर्द्रकम्',
    kok: 'आलें',
    ne: 'अदुवा',
    sd: 'ادرڪ',
    doi: 'अदरक',
    mni: 'শিং',
    brx: 'हाइजेङ',
    sat: 'ᱟᱫᱟ',
    ks: 'अदरक',
  },
  turmeric: {
    en: 'Turmeric',
    hi: 'हल्दी',
    kn: 'ಅರಿಶಿನ',
    ta: 'மஞ்சள்',
    te: 'పసుపు',
    bn: 'হলুদ',
    mr: 'हळद',
    gu: 'હળદર',
    ml: 'മഞ്ഞൾ',
    or: 'ହଳଦୀ',
    pa: 'ਹਲਦੀ',
    as: 'হালধি',
    mai: 'हरदी',
    sa: 'हरिद्रा',
    kok: 'हळद',
    ne: 'हलेदो / बेसार',
    sd: 'هيڊ',
    doi: 'हल्दी',
    mni: 'য়াওইঙসি',
    brx: 'हालि',
    sat: 'ᱥᱟᱥᱟᱝ',
    ks: 'لؠدرٕ',
  },
};

// 2. Weather Condition Localizations
export const WEATHER_CONDITION_LOCALIZATIONS: Record<string, Partial<Record<AppLanguage, string>>> = {
  sunny: {
    en: 'Sunny & Clear',
    hi: 'धूप और साफ मौसम',
    kn: 'ಬಿಸಿಲು ಮತ್ತು ಸ್ಪಷ್ಟ ಆಕಾಶ',
    ta: 'வெயில் மற்றும் தெளிவான வானிலை',
    te: 'ఎండ మరియు నిర్మలమైన ఆకాశం',
    bn: 'রৌদ্রোজ্জ্বল ও পরিষ্কার আকাশ',
    mr: 'उष्ण आणि निरभ्र आकाश',
    gu: 'તડકો અને ચોખ્ખું વાતાવરણ',
    ml: 'സൂര്യപ്രകാശമുള്ള തെളിഞ്ഞ കാലാവസ്ഥ',
    or: 'ଖରାଟିଆ ଓ ପରିଷ୍କାର ପାଗ',
    pa: 'ਧੁੱਪ ਅਤੇ ਸਾਫ਼ ਮੌਸਮ',
    as: 'ৰৌদ্ৰোজ্জ্বল আৰু পৰিষ্কাৰ বতৰ',
    ur: 'دھوپ اور صاف موسم',
  },
  partlyCloudy: {
    en: 'Partly Cloudy',
    hi: 'आंशिक बादल',
    kn: 'ಭಾಗಶಃ ಮೋಡ ಕವಿದಿದೆ',
    ta: 'பகுதி மேகமூட்டம்',
    te: 'పాక్షికంగా మేఘావృతం',
    bn: 'আংশিক মেঘলা',
    mr: 'अंशतः ढगाळ',
    gu: 'અંશતઃ વાદળછાયું',
    ml: 'ഭാഗികമായി മേഘാവൃതം',
    or: 'ଆଂଶିକ ମେଘୁଆ',
    pa: 'ਅੰਸ਼ਕ ਤੌਰ ਤੇ ਬੱਦਲਵਾਈ',
    as: 'আংশিক ডাৱৰীয়া',
    ur: 'جزوی طور پر ابر آلود',
  },
  rainy: {
    en: 'Rain Expected',
    hi: 'बारिश की संभावना',
    kn: 'ಮಳೆಯಾಗುವ ಸಾಧ್ಯತೆ',
    ta: 'மழை வாய்ப்பு உள்ளது',
    te: 'వర్షం కురిసే అవకాశం',
    bn: 'বৃষ্টির সম্ভাবনা',
    mr: 'पावसाची शक्यता',
    gu: 'વરસાદની શક્યતા',
    ml: 'മഴക്ക് സാധ്യത',
    or: 'ବର୍ଷା ସମ୍ଭାବନା',
    pa: 'ਮੀਂਹ ਦੀ ਸੰਭਾਵਨਾ',
    as: 'বৰষুণৰ সম্ভাৱনা',
    ur: 'بارش کا امکان',
  },
  thunderstorm: {
    en: 'Thunderstorm Warning',
    hi: 'आंधी-तूफान और बिजली की चेतावनी',
    kn: 'ಗುಡುಗು-ಮಿಂಚು ಸಹಿತ ಮಳೆ ಎಚ್ಚರಿಕೆ',
    ta: 'இடி மின்னலுடன் கூடிய மழை எச்சரிக்கை',
    te: 'ఉరుములు మెరుపులతో కూడిన వర్షం హెచ్చరిక',
    bn: 'বজ্রবিদ্যুৎ সহ বৃষ্টির সতর্কতা',
    mr: 'वादळी वाऱ्यासह पावसाचा इशारा',
    gu: 'ગાજવીજ સાથે વરસાદની ચેતવણી',
    ml: 'ഇടിമിന്നലോടു കൂടിയ മഴ മുന്നറിയിപ്പ്',
    or: 'ଘଡ଼ଘଡ଼ି ସହ ବର୍ଷା ସତର୍କତା',
    pa: 'ਗਰਜ-ਚਮਕ ਨਾਲ ਮੀਂਹ ਦੀ ਚਿਤਾਵਨੀ',
    as: 'বজ্ৰপাতসহ ধুমুহাৰ সতৰ্কবাৰ্তা',
    ur: 'گرج چمک کے ساتھ طوفان کی وارننگ',
  },
};

// 3. Farming Action / Advisory Localizations
export function getLocalizedFarmingAdvisory(
  rainProbability: number,
  temp: number,
  lang: AppLanguage
): { status: string; advice: string; spraySafety: string } {
  const isRain = rainProbability >= 45;
  const isHot = temp >= 38;

  if (isRain) {
    const statusMap: Partial<Record<AppLanguage, string>> = {
      hi: '⚠️ भारी बारिश की चेतावनी · छिड़काव रोकें',
      kn: '⚠️ ಮಳೆಯ ಮುನ್ಸೂಚನೆ · ಔಷಧ ಸಿಂಪಡಣೆ ಮುಂದೂಡಿ',
      ta: '⚠️ மழை எச்சரிக்கை · பூச்சிக்கொல்லி தெளிப்பதை தவிர்க்கவும்',
      te: '⚠️ వర్ష సూచన · మందుల పిచికారీ వాయిదా వేయండి',
      bn: '⚠️ বৃষ্টির সতর্কতা · ওষুধ স্প্রে স্থগিত রাখুন',
      mr: '⚠️ पावसाचा इशारा · फवारणी थांबवा',
      gu: '⚠️ વરસાદની ચેતવણી · દવાનો છંટકાવ મોકૂફ રાખો',
      ml: '⚠️ മഴ മുന്നറിയിപ്പ് · കീടനാശിനി തളിക്കൽ മാറ്റിവെക്കുക',
      or: '⚠️ ବର୍ଷା ସତର୍କତା · ଔଷଧ ସିଞ୍ଚନ ସ୍ଥଗିତ ରଖନ୍ତୁ',
      pa: '⚠️ ਮੀਂਹ ਦੀ ਚਿਤਾਵਨੀ · ਸਪਰੇਅ ਰੋਕੋ',
      as: '⚠️ বৰষুণৰ সতৰ্কবাৰ্তা · স্প্ৰে স্থগিত ৰাখক',
      ur: '⚠️ بارش کی تنبیہ · سپرے کا عمل موخر کریں',
      en: '⚠️ Rain Expected · Delay Spraying & Deep Irrigation',
    };
    const adviceMap: Partial<Record<AppLanguage, string>> = {
      hi: `आज ${rainProbability}% बारिश का अनुमान है। खेतों में पानी निकासी का प्रबंध रखें और रसायनों का छिड़काव न करें।`,
      kn: `ಇಂದು ${rainProbability}% ಮಳೆಯ ಸಂಭವವಿದೆ. ಹೊಲದಲ್ಲಿ ನೀರು ನಿಲ್ಲದಂತೆ ನೋಡಿಕೊಳ್ಳಿ ಮತ್ತು ಕೀಟನಾಶಕ ಸಿಂಪಡಿಸಬೇಡಿ.`,
      ta: `இன்று ${rainProbability}% மழைக்கு வாய்ப்புள்ளது. வயலில் நீர் தேங்காமல் பார்த்துக் கொள்ளவும்.`,
      te: `నేడు ${rainProbability}% వర్షం కురిసే అవకాశం ఉంది. పొలంలో నీటి పారుదల జాగ్రత్తలు తీసుకోండి.`,
      bn: `আজ ${rainProbability}% বৃষ্টির সম্ভাবনা আছে। জমিতে জল নিকাশের ব্যবস্থা রাখুন।`,
      mr: `आज ${rainProbability}% पावसाची शक्यता आहे. शेतात पाणी साचू देऊ नका व फवारणी टाळा.`,
      gu: `આજે ${rainProbability}% વરસાદની શક્યતા છે. ખેતરમાં પાણી ભરાવા ન દો.`,
      ml: `ഇന്ന് ${rainProbability}% മഴയ്ക്ക് സാധ്യതയുണ്ട്. വയലിൽ വെള്ളം കെട്ടിനിൽക്കാതെ ശ്രദ്ധിക്കുക.`,
      or: `ଆଜି ${rainProbability}% ବର୍ଷା ସମ୍ଭାବନା ଅଛି। ଜମିରେ ଜଳ ନିଷ୍କାସନ ବ୍ୟବସ୍ଥା କରନ୍ତୁ।`,
      pa: `ਅੱਜ ${rainProbability}% ਮੀਂਹ ਦੀ ਸੰਭਾਵਨਾ ਹੈ। ਖੇਤਾਂ ਵਿੱਚ ਪਾਣੀ ਦੀ ਨਿਕਾਸੀ ਦਾ ਧਿਆਨ ਰੱਖੋ।`,
      as: `আজি ${rainProbability}% বৰষুণৰ সম্ভাৱনা। পথাৰৰ পানী নিষ্কাশনৰ ব্যৱস্থা কৰক।`,
      ur: `آج ${rainProbability} فیصد بارش کا امکان ہے۔ کھیتوں سے نکاسی آب کا انتظام کریں۔`,
      en: `Rain probability is ${rainProbability}%. Ensure drainage and pause chemical spraying today.`,
    };
    return {
      status: statusMap[lang] || statusMap.en!,
      advice: adviceMap[lang] || adviceMap.en!,
      spraySafety: lang === 'hi' ? '❌ छिड़काव के लिए असुरक्षित' : lang === 'kn' ? '❌ ಸಿಂಪಡಣೆಗೆ ಸೂಕ್ತವಲ್ಲ' : '❌ Unfavorable for Spraying',
    };
  }

  if (isHot) {
    const statusMap: Partial<Record<AppLanguage, string>> = {
      hi: '☀️ तेज धूप व गर्मी · हल्की सिंचाई आवश्यक',
      kn: '☀️ ತೀವ್ರ ಬಿಸಿಲು · ಲಘು ನೀರಾವರಿ ಅಗತ್ಯ',
      ta: '☀️ கடுமையான வெயில் · மிதமான பாசனம் தேவை',
      te: '☀️ తీవ్రమైన ఎండ · తేలికపాటి తడులు ఇవ్వండి',
      bn: '☀️ অতিরিক্ত গরম · হালকা সেচ প্রয়োজন',
      mr: '☀️ तीव्र ऊन · हलके पाणी द्यावे',
      gu: '☀️ તીવ્ર ગરમી · હળવું પિયત આપો',
      ml: '☀️ കഠിനമായ ചൂട് · ചെറിയ തോതിൽ നനക്കുക',
      or: '☀️ ପ୍ରଚଣ୍ଡ ଖରା · ହାଲୁକା ଜଳସେଚନ ଦରକାର',
      pa: '☀️ ਤੇਜ਼ ਗਰਮੀ · ਹਲਕੀ ਸਿੰਚਾਈ ਕਰੋ',
      as: '☀️ প্ৰখৰ ৰʼদ · পাতলীয়া পানী যোগান দিয়ক',
      ur: '☀️ شدید دھوپ · ہلکی آبپاشی کی ضرورت',
      en: '☀️ High Temperature · Morning/Evening Irrigation Advised',
    };
    const adviceMap: Partial<Record<AppLanguage, string>> = {
      hi: `तापमान ${temp}°C तक पहुंच गया है। दोपहर के समय खेत में काम करने से बचें और सुबह या शाम को सिंचाई करें।`,
      kn: `ತಾಪಮಾನ ${temp}°C ಗೆ ತಲುಪಿದೆ. ಮಧ್ಯಾಹ್ನ ಹೊಲದ ಕೆಲಸ ತಪ್ಪಿಸಿ, ಬೆಳಿಗ್ಗೆ ಅಥವಾ ಸಂಜೆ ನೀರು ಹಾಯಿಸಿ.`,
      ta: `வெப்பநிலை ${temp}°C ஆக உள்ளது. நண்பகலில் களப்பணியைத் தவிர்த்து காலை/மாலையில் பாசனம் செய்யவும்.`,
      te: `ఉష్ణోగ్రత ${temp}°C గా ఉంది. మధ్యాహ్నం వేళల్లో పొలం పనులు మానుకోండి.`,
      bn: `তাপমাত্রা ${temp}°C। দুপুরে মাঠের কাজ এড়িয়ে চলুন এবং সকালে বা বিকেলে সেচ দিন।`,
      mr: `तापमान ${temp}°C आहे. दुपारचे काम टाळा व सकाळी किंवा संध्याकाळी पाणी द्या.`,
      gu: `તાપમાન ${temp}°C છે. બપોરે કામ કરવાનું ટાળો અને સવારે કે સાંજે પિયત કરો.`,
      ml: `താപനില ${temp}°C ആണ്. ഉച്ചസമയത്തെ പണി ഒഴിവാക്കി രാവിലെ നനയ്ക്കുക.`,
      or: `ତାପମାତ୍ରା ${temp}°C ଅଛି। ମଧ୍ୟାହ୍ନରେ କାମ ଏଡାନ୍ତୁ ଓ ସକାଳେ ଜଳ ଦିଅନ୍ତୁ।`,
      pa: `ਤਾਪਮਾਨ ${temp}°C ਹੈ। ਦੁਪਹਿਰ ਨੂੰ ਕੰਮ ਤੋਂ ਬਚੋ ਅਤੇ ਸਵੇਰੇ-ਸ਼ਾਮ ਪਾਣੀ ਦਿਓ।`,
      as: `তাপমাত্ৰা ${temp}°C পাইছে। দুপৰীয়া কাম এৰক আৰু পুৱা/গধূলি পানী দিয়ক।`,
      ur: `درجہ حرارت ${temp} ڈگری سینٹی گریڈ ہے۔ دوپہر کے وقت کام سے پرہیز کریں۔`,
      en: `Temperature is ${temp}°C. Avoid midday fieldwork and irrigate in early morning or evening.`,
    };
    return {
      status: statusMap[lang] || statusMap.en!,
      advice: adviceMap[lang] || adviceMap.en!,
      spraySafety: lang === 'hi' ? '⚠️ केवल सुबह/शाम छिड़कें' : lang === 'kn' ? '⚠️ ಬೆಳಿಗ್ಗೆ/ಸಂಜೆ ಮಾತ್ರ ಸಿಂಪಡಿಸಿ' : '⚠️ Spray only early morning/late evening',
    };
  }

  // Favorable clear day
  const statusMap: Partial<Record<AppLanguage, string>> = {
    hi: '✅ खेत के काम के लिए अनुकूल दिन',
    kn: '✅ ಹೊಲದ ಕೆಲಸಕ್ಕೆ ಅತ್ಯುತ್ತಮ ದಿನ',
    ta: '✅ விவசாய வேலைக்கு உகந்த நாள்',
    te: '✅ పొలం పనులకు అనుకూలమైన రోజు',
    bn: '✅ মাঠের কাজের জন্য অনুকূল দিন',
    mr: '✅ शेतीच्या कामांसाठी उत्तम दिवस',
    gu: '✅ ખેતીકામ માટે અનુકૂળ દિવસ',
    ml: '✅ കൃഷിപ്പണിക്ക് അനുയോജ്യമായ ദിവസം',
    or: '✅ ଚାଷ କାର୍ଯ୍ୟ ପାଇଁ ଅନୁକୂଳ ଦିନ',
    pa: '✅ ਖੇਤ ਦੇ ਕੰਮ ਲਈ ਵਧੀਆ ਦਿਨ',
    as: '✅ খেতিৰ কামৰ বাবে উপযুক্ত দিন',
    ur: '✅ کھیتی باڑی کے کام کے لیے موزوں دن',
    en: '✅ Favorable Day for Field Work',
  };
  const adviceMap: Partial<Record<AppLanguage, string>> = {
    hi: 'मौसम साफ और अनुकूल है। बुवाई, निराई-गुड़ाई, कटाई और कीटनाशक छिड़काव के लिए उपयुक्त समय है।',
    kn: 'ಹವಾಮಾನ ಸ್ವಚ್ಛವಾಗಿದೆ. ಬಿತ್ತನೆ, ಕಳೆ ಕೀಳುವುದು, ಕಟಾವು ಮತ್ತು ಕೀಟನಾಶಕ ಸಿಂಪಡಣೆಗೆ ಸೂಕ್ತ ದಿನ.',
    ta: 'வானிலை சீராக உள்ளது. விதைப்பு, களையெடுத்தல் மற்றும் உரம்/மருந்து தெளிக்க ஏற்ற நாள்.',
    te: 'వాతావరణం అనుకూలంగా ఉంది. విత్తడం, కలుపు తీయడం మరియు మందుల పిచಿಕారీకి మంచి సమయం.',
    bn: 'আবহাওয়া পরিষ্কার। বীজ বপন, আগাছা দমন ও স্প্রে করার জন্য ভালো সময়।',
    mr: 'हवामान स्वच्छ आहे. पेरणी, खुरपणी, कापणी आणि फवारणीसाठी योग्य दिवस.',
    gu: 'વાતાવરણ ચોખ્ખું છે. વાવણી, નીંદણ અને દવા છાંટવા માટે સારો દિવસ.',
    ml: 'കാലാവസ്ഥ അനുകൂലമാണ്. വിതയ്ക്കൽ, കള പറിക്കൽ, മരുന്ന് തളിക്കൽ എന്നിവയ്ക്ക് അനുയോജ്യം.',
    or: 'ପାଗ ପରିଷ୍କାର ଅଛି। ବୁଣା, ଘାସ ବଛା ଓ ଔଷଧ ସିଞ୍ଚନ ପାଇଁ ଉପଯୁକ୍ତ ସମୟ।',
    pa: 'ਮੌਸਮ ਸਾਫ਼ ਹੈ। ਬਿਜਾਈ, ਗੋਡੀ ਅਤੇ ਸਪਰੇਅ ਕਰਨ ਲਈ ਢੁਕਵਾਂ ਸਮਾਂ ਹੈ।',
    as: 'বতৰ পৰিষ্কাৰ। বীজ সিঁচা, বন-বাত নিৰোৱা আৰু ঔষধ স্প্ৰে কৰাৰ বাবে ভাল সময়।',
    ur: 'موسم سازگار ہے۔ بوائی، گوڈی اور سپرے کے لیے موزوں دن ہے۔',
    en: 'Clear weather. Ideal for sowing, weeding, harvesting, and pest control spray.',
  };

  return {
    status: statusMap[lang] || statusMap.en!,
    advice: adviceMap[lang] || adviceMap.en!,
    spraySafety: lang === 'hi' ? '✅ छिड़काव के लिए सुरक्षित' : lang === 'kn' ? '✅ ಸಿಂಪಡಣೆಗೆ ಸುರಕ್ಷಿತ' : '✅ Safe for Spraying',
  };
}

// 4. Crop Stage Localizations
export function getLocalizedCropStage(stage: string, lang: AppLanguage): string {
  const norm = stage.toLowerCase().trim();
  const stages: Record<string, Partial<Record<AppLanguage, string>>> = {
    germination: {
      en: 'Germination & Sprouting',
      hi: 'अंकुरण अवस्था',
      kn: 'ಮೊಳಕೆಯೊಡೆಯುವ ಹಂತ',
      ta: 'முளைத்தல் பருவம்',
      te: 'మొలకెత్తే దశ',
      bn: 'অঙ্কুরোদগম পর্যায়',
      mr: 'उगवण अवस्था',
      gu: 'અંકુરણ અવસ્થા',
      ml: 'മുളയ്ക്കൽ ഘട്ടം',
      or: 'ଗଜା ହେବା ଅବସ୍ଥା',
      pa: 'ਪੁੰਗਰਨ ਦਾ ਪੜਾਅ',
      as: 'অংকুৰণ স্তৰ',
      ur: 'اگاؤ کا مرحلہ',
    },
    vegetative: {
      en: 'Vegetative Growth',
      hi: 'वानस्पतिक बढ़वार अवस्था',
      kn: 'ಸಸ್ಯ ಬೆಳವಣಿಗೆಯ ಹಂತ',
      ta: 'இலை தழை வளர்ச்சி பருவம்',
      te: 'శాకీయ ఎదుగుదల దశ',
      bn: 'অঙ্গজ বৃদ্ধি পর্যায়',
      mr: 'शाकीय वाढीची अवस्था',
      gu: 'વાનસ્પતિક વિકાસ',
      ml: 'കായിക വളർച്ചാ ഘട്ടം',
      or: 'ଗଛ ବୃଦ୍ଧି ଅବସ୍ଥା',
      pa: 'ਬਨਸਪਤੀ ਵਾਧਾ',
      as: 'উদ্ভিদ বিকাশৰ স্তৰ',
      ur: 'نباتیاتی نشوونما',
    },
    flowering: {
      en: 'Flowering & Pollination',
      hi: 'फूल आने की अवस्था (पुष्पन)',
      kn: 'ಹೂ ಬಿಡುವ ಹಂತ',
      ta: 'பூக்கும் பருவம்',
      te: 'పూత దశ',
      bn: 'ফুল ফোটার পর্যায়',
      mr: 'फुलोरा अवस्था',
      gu: 'ફૂલ બેસવાની અવસ્થા',
      ml: 'പൂവിടൽ ഘട്ടം',
      or: 'ଫୁଲ ଫୁଟିବା ଅବସ୍ଥା',
      pa: 'ਫੁੱਲ ਪੈਣ ਦਾ ਪੜਾਅ',
      as: 'ফুল ধৰাৰ স্তৰ',
      ur: 'پھول آنے کا مرحلہ',
    },
    fruiting: {
      en: 'Fruit / Grain Filling',
      hi: 'फल / दाना भराव अवस्था',
      kn: 'ಕಾಯಿ / ಕಾಳು ತುಂಬುವ ಹಂತ',
      ta: 'காய் / கதிர் முதிரும் பருவம்',
      te: 'కాయ / గింజ కట్టే దశ',
      bn: 'ফল / দানা গঠন পর্যায়',
      mr: 'दाणे भरणे / फळ धारणा',
      gu: 'ફળ / દાણા ભરાવવાની અવસ્થા',
      ml: 'കായ്പിടുത്ത ഘട്ടം',
      or: 'ଫଳ / ଦାନା ଧାରଣ ଅବସ୍ଥା',
      pa: 'ਦਾਣੇ ਭਰਨ ਦਾ ਪੜਾਅ',
      as: 'ফল / গুটি ধৰাৰ স্তৰ',
      ur: 'پھل بننے کا مرحلہ',
    },
    harvesting: {
      en: 'Maturity & Harvest Ready',
      hi: 'परिपक्वता व कटाई अवस्था',
      kn: 'ಪಕ್ವತೆ ಮತ್ತು ಕಟಾವು ಹಂತ',
      ta: 'முதிர்ச்சி மற்றும் அறுவடை தயார்',
      te: 'పక్వత మరియు కోత దశ',
      bn: 'পরিপক্বতা ও ফসল কাটার পর্যায়',
      mr: 'पक्वता व काढणीची वेळ',
      gu: 'પાકણી અને કાપણી અવસ્થા',
      ml: 'വിളവെടുപ്പ് ഘട്ടം',
      or: 'ପାକଳ ଓ ଅମଳ ଅବସ୍ଥା',
      pa: 'ਪੱਕਣ ਅਤੇ ਕਟਾਈ ਦਾ ਪੜਾਅ',
      as: 'চপোৱাৰ উপযুক্ত স্তৰ',
      ur: 'کٹائی کا مرحلہ',
    },
  };

  for (const [key, mapping] of Object.entries(stages)) {
    if (norm.includes(key)) {
      return mapping[lang] || mapping.en || stage;
    }
  }

  return stage;
}

// 5. Get Localized Crop Record from Plant Database
export function getLocalizedCropName(cropIdOrName: string, lang: AppLanguage): string {
  const norm = cropIdOrName.toLowerCase().trim();

  // Check direct mapped catalog
  for (const [key, map] of Object.entries(CROP_NAME_LOCALIZATIONS)) {
    if (norm.includes(key) || key.includes(norm)) {
      if (map[lang]) return map[lang]!;
    }
  }

  return cropIdOrName;
}

// 6. Localized Plant Categories across all 22 scheduled Indian languages
export const CATEGORY_LOCALIZATIONS: Record<string, Partial<Record<AppLanguage, string>>> = {
  all: { en: 'All', hi: 'सभी', kn: 'ಎಲ್ಲಾ', bn: 'সব', te: 'అన్నీ', ta: 'அனைத்தும்', mr: 'सर्व', gu: 'બધા', ml: 'എല്ലാം', or: 'ସମସ୍ତ', pa: 'ਸਾਰੇ', as: 'সকলো', mai: 'सब', sa: 'सर्वाणि', kok: 'सगळें', ne: 'सबै', sd: 'سڀ', doi: 'सारे', mni: 'পুম্নমক', brx: 'गासैबो', sat: 'ᱡᱚᱛᱚ', ks: 'سٲری', ur: 'تمام' },
  fruit: { en: 'Fruit', hi: 'फल', kn: 'ಹಣ್ಣು', bn: 'ফল', te: 'పండ్లు', ta: 'பழம்', mr: 'फळ', gu: 'ફળ', ml: 'പഴം', or: 'ଫଳ', pa: 'ਫਲ', as: 'ফল', mai: 'फल', sa: 'फलम्', kok: 'फळ', ne: 'फलफूल', sd: 'ميوا', doi: 'फल', mni: 'হৈ', brx: 'फिथाय', sat: 'ᱡᱚ', ks: 'میوٕ', ur: 'پھل' },
  vegetable: { en: 'Vegetable', hi: 'सब्जी', kn: 'ತರಕಾರಿ', bn: 'সবজি', te: 'కూరగాయలు', ta: 'காய்கறி', mr: 'भाजीपाला', gu: 'શાકભાજી', ml: 'പച്ചക്കറി', or: 'ପନିପରିବା', pa: 'ਸਬਜ਼ੀ', as: 'শাক-পাচলি', mai: 'तरकारी', sa: 'शाकम्', kok: 'भाजी', ne: 'तरकारी', sd: 'ڀاڄيون', doi: 'सब्जी', mni: 'হৌরো-নাপাং', brx: 'थास्राय', sat: 'ᱩᱛᱩ ᱡᱤᱱᱤᱥ', ks: 'سبزی', ur: 'سبزی' },
  cereal: { en: 'Cereal', hi: 'अनाज', kn: 'ಧಾನ್ಯ', bn: 'দানাশস্য', te: 'తృణధాన్యాలు', ta: 'தானியம்', mr: 'धान्य', gu: 'અનાજ', ml: 'ധാന്യം', or: 'ଶସ୍ୟ', pa: 'ਅਨਾਜ', as: 'দানাশস্য', mai: 'अनाज', sa: 'धान्यम्', kok: 'धान्य', ne: 'अन्न', sd: 'اناج', doi: 'अनाज', mni: 'চেং-হৌ', brx: 'माइ-गहमु', sat: 'ᱜᱩᱦᱩᱢ ᱪᱟᱣᱞᱮ', ks: 'اَناج', ur: 'اناج' },
  millet: { en: 'Millet', hi: 'मोटे अनाज (श्रीअन्न)', kn: 'ಸಿರಿಧಾನ್ಯ', bn: 'মিলেট (মোটা শস্য)', te: 'చిరుధాన్యాలు', ta: 'சிறு தானியம்', mr: 'तृणधान्य (मिलेट)', gu: 'મિલેટ (ધાન્ય)', ml: 'മില്ലറ്റ്', or: 'ମିଲେଟ୍', pa: 'ਮੋਟਾ ਅਨਾਜ', as: 'মিলেট', mai: 'मोटा अनाज', sa: 'क्षुद्रधान्यम्', kok: 'बारीक धान्य', ne: 'कोदो/फापर', sd: 'موٽو اناج', doi: 'मोटा अनाज', mni: 'মিলেত', brx: 'मिलेत', sat: 'ᱢᱤᱞᱮᱴ', ks: 'موٹا اناج', ur: 'موٹا اناج' },
  pulse: { en: 'Pulse / Dal', hi: 'दलहन / दाल', kn: 'ಬೇಳೆಕಾಳು', bn: 'ডালশস্য', te: 'పప్పుధాన్యాలు', ta: 'பருப்பு வகை', mr: 'कडधान्ये / डाळ', gu: 'કઠોળ', ml: 'പയറുവർഗ്ഗങ്ങൾ', or: 'ଡାଲି ଜାତୀୟ', pa: 'ਦਾਲਾਂ', as: 'দাইল শস্য', mai: 'दालि', sa: 'द्विदलम्', kok: 'दाळ', ne: 'दाल/गेडागुडी', sd: 'دالون', doi: 'दाल', mni: 'হৱাই-চেংৱাই', brx: 'दालि', sat: 'ᱫᱟᱹᱞ ᱡᱟᱹᱛᱤ', ks: 'دال', ur: 'دالیں' },
  commercial: { en: 'Commercial Crop', hi: 'व्यावसायिक / नकदी फसल', kn: 'ವಾಣಿಜ್ಯ ಬೆಳೆ', bn: 'অর্থকরী ফসল', te: 'వాణిజ్య పంట', ta: 'பணப்பயிர்', mr: 'व्यापारी / नगदी पीक', gu: 'રોકડિયો પાક', ml: 'വാണിജ്യവിള', or: 'ଅର୍ଥକାରୀ ଫସଲ', pa: 'ਨਕਦੀ ਫਸਲ', as: 'বাণিজ্যিক শস্য', mai: 'व्यावसायिक फसल', sa: 'वाणिज्यसस्यम्', kok: 'नगदी पीक', ne: 'व्यावसायिक बाली', sd: 'ڪمرشل فصل', doi: 'नकदी फसल', mni: 'য়োল-থোকপগী পাম্বী', brx: 'खाउरि फसल', sat: 'ᱵᱮᱯᱟᱨ ᱪᱟᱥ', ks: 'تِجارَتی فصل', ur: 'تجارتی فصل' },
  tree: { en: 'Tree', hi: 'पेड़ / वृक्ष', kn: 'ಮರ', bn: 'গাছ / বৃক্ষ', te: 'చెట్టు / వృక్షం', ta: 'மரம்', mr: 'झाड / वृक्ष', gu: 'વૃક્ષ', ml: 'മരം', or: 'ବୃକ୍ଷ', pa: 'ਦਰੱਖਤ', as: 'গছ-গছনি', mai: 'गाछ', sa: 'वृक्षः', kok: 'झाड', ne: 'रुख', sd: 'وڻ', doi: 'रुक्ख', mni: 'উ', brx: 'बिफां', sat: 'ᱫᱟᱨᱮ', ks: 'کُل', ur: 'درخت' },
  flower: { en: 'Flower', hi: 'फूल / पुष्प', kn: 'ಹೂವು', bn: 'ফুল', te: 'పువ్వు', ta: 'மலர் / பூ', mr: 'फूल', gu: 'ફૂલ', ml: 'പൂവ്', or: 'ଫୁଲ', pa: 'ਫੁੱਲ', as: 'ফুল', mai: 'फूल', sa: 'पुष्पम्', kok: 'फूल', ne: 'फूल', sd: 'گل', doi: 'फुल्ल', mni: 'লৈ', brx: 'बार', sat: 'ᱵᱟᱦᱟ', ks: 'پوش', ur: 'پھول' },
  herb: { en: 'Herb', hi: 'जड़ी-बूटी', kn: 'ಮೂಲಿಕೆ', bn: 'ভেষজ উদ্ভিদ', te: 'మూలిక', ta: 'மூலிகை', mr: 'औषधी वनस्पती', gu: 'વનસ્પતિ / ઔષધિ', ml: 'ഔഷധച്ചെടി', or: 'ତୃଣ / ବନୌଷଧି', pa: 'ਜੜੀ-ਬੂਟੀ', as: 'বনৌষধি', mai: 'जड़ी-बूटी', sa: 'ओषधिः', kok: 'ओखदी वनस्पती', ne: 'जडीबुटी', sd: 'ٻوٽي', doi: 'जड़ी-बूटी', mni: 'হিদাক-নাপাং', brx: 'मुलि लाइफां', sat: 'ᱨᱟᱱ ᱫᱟᱨᱮ', ks: 'جڑی بوٗٹی', ur: 'جڑی بوٹی' },
  medicinal: { en: 'Medicinal Plant', hi: 'औषधीय पौधा', kn: 'ಔಷಧೀಯ ಸಸ್ಯ', bn: 'ভেষজ চারা', te: 'ఔషధ మొక్క', ta: 'மருத்துவத் தாவரம்', mr: 'औषधी झाड', gu: 'ઔષધીય વનસ્પતિ', ml: 'ഔഷധസസ്യം', or: 'ଔଷଧୀୟ ବୃକ୍ଷ', pa: 'ਦਵਾਈ ਵਾਲਾ ਪੌਦਾ', as: 'ঔষধি গছ', mai: 'औषधीय पौधा', sa: 'भेषजपादपः', kok: 'ओखदी झाड', ne: 'औषधीय वनस्पति', sd: 'دوائي ٻوٽو', doi: 'दवाई आला बूटा', mni: 'হিদাক্কী পাম্বী', brx: 'मुलिफोरनि बिफां', sat: 'ᱨᱟᱱ ᱫᱟᱨᱮ ᱱᱟᱹᱲᱤ', ks: 'عِلاجی کُلۍ', ur: 'طبی پودا' },
  spice: { en: 'Spice', hi: 'मसाला', kn: 'ಮಸಾಲೆ ಬೆಳೆ', bn: 'মশলা', te: 'మసాలా పంట', ta: 'மசாலா பொருள்', mr: 'मसाला पीक', gu: 'મસાલા પાક', ml: 'സുഗന്ധവ്യഞ്ജനം', or: 'ମସଲା', pa: 'ਮਸਾਲਾ', as: 'মছলা', mai: 'मसाला', sa: 'सुगन्धद्रव्यम्', kok: 'मसालो', ne: 'मसला', sd: 'مصالحو', doi: 'मसाला', mni: 'মচলা', brx: 'मसाला', sat: 'ᱢᱚᱥᱞᱟ', ks: 'مَسالہٕ', ur: 'مصالحہ' },
  plantation: { en: 'Plantation', hi: 'बागवानी फसल', kn: 'ತೋಟಗಾರಿಕೆ ಬೆಳೆ', bn: 'বাগান ফসল', te: 'తోట పంట', ta: 'தோட்டப்பயிர்', mr: 'बागायती पीक', gu: 'બાગાયતી પાક', ml: 'തോട്ടവിള', or: 'ବଗିଚା ଫସଲ', pa: 'ਬਾਗਬਾਨੀ ਫਸਲ', as: 'বাগান শস্য', mai: 'बागवानी', sa: 'आरामसस्यम्', kok: 'बागायती पीक', ne: 'बगैंचा बाली', sd: 'پوکي وارو فصل', doi: 'बागवानी फसल', mni: 'উহৈ-ৱাহৈ থাবগী লম', brx: 'बागाननि फसल', sat: 'ᱵᱟᱜᱟᱱ ᱪᱟᱥ', ks: 'باغٕچ فصل', ur: 'باغبانی فصل' },
  ornamental: { en: 'Ornamental Plant', hi: 'शोभायमान पौधा', kn: 'ಅಲಂಕಾರಿಕ ಸಸ್ಯ', bn: 'শোভাময় উদ্ভিদ', te: 'అలంకరణ మొక్క', ta: 'அலங்காரச் செடி', mr: 'शोभेची वनस्पती', gu: 'શોભાના છોડ', ml: 'അലങ്കാരച്ചെടി', or: 'ସୌନ୍ଦର୍ଯ୍ୟ ବୃକ୍ଷ', pa: 'ਸਜਾਵਟੀ ਪੌਦਾ', as: 'শোভাবৰ্ধক উদ্ভিদ', mai: 'शोभायमान पौधा', sa: 'शोभापादपः', kok: 'सोबायचें झाड', ne: 'सजावटी बिरुवा', sd: 'سجاوٽي ٻوٽو', doi: 'सजावटी बूटा', mni: 'শেম-শাবগী পাম্বী', brx: 'साजायग्रा लाइफां', sat: 'ᱥᱟᱡᱟᱣ ᱫᱟᱨᱮ', ks: 'سجاوَٹی کُل', ur: 'آرائشی پودا' },
  weed: { en: 'Weed', hi: 'खरपतवार (अवांछित घास)', kn: 'ಕಳೆ ಗಿಡ', bn: 'আগাছা', te: 'కలుపు మొక్క', ta: 'களைச் செடி', mr: 'तण (अनावश्यक गवत)', gu: 'નીંદણ', ml: 'കളച്ചെടി', or: 'ଅନାବନା ଘାସ', pa: 'ਨਦੀਨ', as: 'অপতৃণ / অপতৃণীয় বন', mai: 'घास-पात', sa: 'तृणम्', kok: 'तण', ne: 'झारपात', sd: 'نڪارہ گاهه', doi: 'फालतू घास', mni: 'অকোইবা ইরাবা', brx: 'गाज्रि हाग्रा', sat: 'ᱵᱟᱹᱲᱤᱡ ᱜᱷᱟᱸᱥ', ks: 'فالتوٗ گھاس', ur: 'جڑی بوٹیاں (گھاس پھوس)' },
};

export function getLocalizedCategory(category: string, lang: AppLanguage): string {
  if (!category) return category;
  const key = category.toLowerCase().trim();
  const mapping = CATEGORY_LOCALIZATIONS[key];
  if (mapping && mapping[lang]) {
    return mapping[lang]!;
  }
  return category;
}

export function getLocalizedPlantName(
  plant: { commonName: string; localNames?: Record<string, string> },
  lang: AppLanguage
): string {
  if (!plant) return '';
  if (lang === 'en') return plant.commonName;

  // 1. Direct match in plant's localNames dictionary
  if (plant.localNames && plant.localNames[lang]) {
    return plant.localNames[lang];
  }

  // 2. Lookup in our master CROP_NAME_LOCALIZATIONS
  const norm = plant.commonName.toLowerCase();
  for (const [key, map] of Object.entries(CROP_NAME_LOCALIZATIONS)) {
    if (norm.includes(key) || key.includes(norm)) {
      if (map[lang]) return map[lang]!;
    }
  }

  return plant.commonName;
}

/// 7. Localized Weather Condition Helper
export function getLocalizedWeatherCondition(condition: string, lang: AppLanguage): string {
  if (!condition) return condition;
  const key = condition.toLowerCase().replace(/\s+/g, '_');
  for (const [condKey, map] of Object.entries(WEATHER_CONDITION_LOCALIZATIONS)) {
    if (key.includes(condKey) || condKey.includes(key)) {
      if (map[lang]) return map[lang]!;
    }
  }
  return condition;
}

// 8. In-Memory & LocalStorage Cache for translateAIResponse
const aiTranslationMemoryCache = new Map<string, string>();

/**
 * PHASE 3 CENTRALIZED FUNCTION:
 * translateAIResponse(text, targetLanguage, context)
 * Translates dynamic text from Gemini AI into the target Indian language
 * with strict preservation of scientific names, chemicals, units, numbers, and URLs.
 */
export async function translateAIResponse(
  text: string,
  targetLanguage: AppLanguage | string,
  context?: string
): Promise<string> {
  if (!text || typeof text !== 'string') return '';
  const trimmed = text.trim();
  if (trimmed.length === 0) return '';
  if (targetLanguage === 'en') return trimmed;

  const cacheKey = `${targetLanguage}::${trimmed}`;

  // 1. In-memory fast cache
  if (aiTranslationMemoryCache.has(cacheKey)) {
    return aiTranslationMemoryCache.get(cacheKey)!;
  }

  // 2. LocalStorage fast cache (survives page reloads)
  try {
    const stored = localStorage.getItem(`krishi_i18n_${cacheKey}`);
    if (stored) {
      aiTranslationMemoryCache.set(cacheKey, stored);
      return stored;
    }
  } catch {}

  // 3. Request translation from backend Gemini API
  try {
    const res = await fetch('/api/gemini/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: trimmed,
        targetLanguage,
        context,
      }),
    });

    if (res.ok) {
      const data = await res.json();
      const result = data.translatedText || trimmed;
      aiTranslationMemoryCache.set(cacheKey, result);
      try {
        localStorage.setItem(`krishi_i18n_${cacheKey}`, result);
      } catch {}
      return result;
    }
  } catch (error) {
    console.warn(`Dynamic translation to ${targetLanguage} could not complete online, returning original:`, error);
  }

  return trimmed;
}

