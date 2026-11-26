const fs = require('fs');
const path = require('path');
const localesDir = path.resolve('artifacts/croplens/src/lib/locales');

const translations = {
  'nav.satellite': {
    en: 'Satellite Intelligence',
    hi: 'उपग्रह निगरानी',
    kn: 'ಉಪಗ್ರಹ ಇಂಟೆಲಿಜೆನ್ಸ್',
    te: 'ఉపగ్రహ ఇంటెలిజెన్స్',
    ta: 'செயற்கைக்கோள் நுண்ணறிவு',
    mr: 'उपग्रह बुद्धिमत्ता',
    bn: 'স্যাটেলাইট নজরদারি',
    gu: 'સેટેલાઇટ ઇન્ટેલિજન્સ',
    pa: 'ਸੈਟੇਲਾਈਟ ਇੰਟੈਲੀਜੈਂਸ',
    or: 'ଉପଗ୍ରହ ବୁଦ୍ଧିମତ୍ତା',
    ml: 'ഉപഗ്രഹ നിരീക്ഷണം',
    as: 'উপগ্ৰহ চোৰাংচোৱা',
    ur: 'سیٹلائٹ انٹیلی جنس',
    sa: 'उपग्रह बुद्धिमत्ता',
    ne: 'उपग्रह बुद्धिमत्ता',
    sd: 'سيٽلائيٽ ذهانت',
    ks: 'سیٹلائٹ ذہانت',
    kok: 'उपग्रह अहवाल',
    doi: 'उपग्रह रिपोर्ट',
    mai: 'उपग्रह बुद्धिमत्ता',
    sat: 'ᱥᱮᱴᱮᱞᱟᱭᱤᱴ ᱵᱩᱫᱷᱤ',
    brx: 'सेटेलाइट बुदि',
    mni: 'সেটেলাইট ইন্তেলিজেন্স'
  },
  'satellite.history': {
    en: 'Farm History',
    hi: 'खेत का इतिहास',
    kn: 'ಹೊಲದ ಇತಿಹಾಸ',
    te: 'వ్యవసాయ చరిత్ర',
    ta: 'பண்ணை வரலாறு',
    mr: 'शेत इतिहास',
    bn: 'খামারের ইতিহাস',
    gu: 'ખેતરનો ઇતિહાસ',
    pa: 'ਖੇਤ ਦਾ ਇਤਿਹਾਸ',
    or: 'ଜମିର ଇତିହାସ',
    ml: 'പാടത്തിന്റെ ചരിത്രം',
    as: 'পামৰ ইতিহাস',
    ur: 'کھیت کی تاریخ',
    sa: 'क्षेत्रस्य इतिहासः',
    ne: 'खेतको इतिहास',
    sd: 'زمين جي تاريخ',
    ks: 'کھیتچ تاریخ',
    kok: 'शेत इतिहास',
    doi: 'खेत दा इतिहास',
    mai: 'खेतक इतिहास',
    sat: 'ᱠᱷᱮᱛ ᱨᱮᱱᱟᱜ ᱱᱟᱜᱟᱢ',
    brx: 'फोथारनि जारिमिन',
    mni: 'লৌউ-শিংউগী পুৱারি'
  },
  'satellite.moisture': {
    en: 'Moisture (NDMI)',
    hi: 'नमी (NDMI)',
    kn: 'ತೇವಾಂಶ (NDMI)',
    te: 'తేమ (NDMI)',
    ta: 'ஈரப்பதம் (NDMI)',
    mr: 'ओलावा (NDMI)',
    bn: 'আর্দ্রতা (NDMI)',
    gu: 'ભેજ (NDMI)',
    pa: 'ਨਮੀ (NDMI)',
    or: 'ଆର୍ଦ୍ରତା (NDMI)',
    ml: 'ഈർപ്പം (NDMI)',
    as: 'আৰ্দ্ৰতা (NDMI)',
    ur: 'نمی (NDMI)',
    sa: 'आर्द्रता (NDMI)',
    ne: 'नमी (NDMI)',
    sd: 'دمي (NDMI)',
    ks: 'نمی (NDMI)',
    kok: 'ओलावा (NDMI)',
    doi: 'नमी (NDMI)',
    mai: 'नमी (NDMI)',
    sat: 'ᱨᱚᱦᱚᱲ-ᱫᱟᱜ (NDMI)',
    brx: 'दैथावथि (NDMI)',
    mni: 'অতোম্বা (NDMI)'
  },
  'satellite.weatherCorrelation': {
    en: 'Weather Correlation',
    hi: 'मौसम सहसंबंध',
    kn: 'ಹವಾಮಾನ ಸಂಬಂಧ',
    te: 'వాతావరణ సహసంబంధం',
    ta: 'வானிலை தொடர்பு',
    mr: 'हवामान सहसंबंध',
    bn: 'আবহাওয়া সংযোগ',
    gu: 'હવામાન સહસંબંધ',
    pa: 'ਮੌਸਮ ਸੰਬੰਧ',
    or: 'ପାଣିପାଗ ସମ୍ପର୍କ',
    ml: 'കാലാവസ്ഥ ബന്ധം',
    as: 'বতৰ সংযোগ',
    ur: 'موسم کا تعلق',
    sa: 'ऋतु सहसम्बन्धः',
    ne: 'मौसम सहसम्बन्ध',
    sd: 'موسم سان لاڳاپو',
    ks: 'موسم تعلق',
    kok: 'हवामान संबंध',
    doi: 'मौसम संबंध',
    mai: 'मौसम सहसंबंध',
    sat: 'ᱫᱟᱜ-ᱡᱟᱹᱲᱤ ᱥᱟᱹᱜᱟᱹᱭ',
    brx: 'बारहावा सोमोन्दो',
    mni: 'নোং-থাগী মরী'
  },
  'satellite.alerts': {
    en: 'Farm Alerts',
    hi: 'खेत चेतावनी',
    kn: 'ಹೊಲದ ಎಚ್ಚರಿಕೆಗಳು',
    te: 'వ్యవసాయ హెచ్చరికలు',
    ta: 'பண்ணை எச்சரிக்கைகள்',
    mr: 'शेत सूचना',
    bn: 'খামার সতর্কতা',
    gu: 'ખેતરની ચેતવણીઓ',
    pa: 'ਖੇਤ ਚੇਤਾਵਨੀਆਂ',
    or: 'କୃଷି ସତର୍କତା',
    ml: 'ഫാം മുന്നറിയിപ്പുകൾ',
    as: 'পাম সতৰ্কবাৰ্তা',
    ur: 'کھیت کی انتباہات',
    sa: 'क्षेत्र चेतावनी',
    ne: 'खेत चेतावनी',
    sd: 'ککڙيون چتاءُ',
    ks: 'کھیتچ چتاونی',
    kok: 'शेत शिटकावणी',
    doi: 'खेत चेतावनी',
    mai: 'खेतक चेतावनी',
    sat: 'ᱠᱷᱮᱛ ᱥᱟᱛᱟᱨ',
    brx: 'फोथारनि हुसियार',
    mni: 'লৌউ-শিংউগী চেকনবা'
  }
};

const files = fs.readdirSync(localesDir).filter(f => f.endsWith('.ts') && f !== 'types.ts' && f !== 'index.ts');
let updated = 0;

for (const file of files) {
  const lang = path.basename(file, '.ts');
  const filePath = path.join(localesDir, file);
  let content = fs.readFileSync(filePath, 'utf-8');

  let additions = [];
  for (const [key, map] of Object.entries(translations)) {
    const val = map[lang] || map['hi'] || map['en'];
    const safeKey = JSON.stringify(key);
    const safeVal = JSON.stringify(val);
    const regex = new RegExp(`['"]${key.replace('.', '\\.')}['"]\\s*:`);
    if (!regex.test(content)) {
      additions.push(`  ${safeKey}: ${safeVal},`);
    }
  }

  if (additions.length > 0) {
    content = content.replace(/(};\s*)$/, additions.join('\n') + '\n$1');
    fs.writeFileSync(filePath, content, 'utf-8');
    updated++;
  }
}

console.log('Successfully synchronized Phase 2 satellite keys across', updated, 'locale files.');
