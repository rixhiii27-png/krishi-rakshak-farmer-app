/**
 * Helper to enrich the 77 existing species with the new standard schema fields,
 * while preserving all existing values.
 */

// 22 languages: en, hi, kn, ta, te, ml, mr, gu, bn, pa, as, or, ur, ks, kok, ne, sa, mai, mni, brx, doi, sat

function enrichExistingPlant(plant) {
  const local = plant.localNames || {};

  // Build languages object for 22 languages
  const languages = {
    en: { commonName: plant.commonName, description: plant.leafCharacteristics || plant.distinguishingFeatures || `${plant.commonName} (${plant.scientificName})` },
    hi: { commonName: local.hindi || plant.commonName, description: `${local.hindi || plant.commonName} - वैज्ञानिक नाम: ${plant.scientificName}।` },
    kn: { commonName: local.kannada || plant.commonName, description: `${local.kannada || plant.commonName} - ವೈಜ್ಞಾನಿಕ ಹೆಸರು: ${plant.scientificName}।` },
    ta: { commonName: local.tamil || plant.commonName, description: `${local.tamil || plant.commonName} - அறிவியல் பெயர்: ${plant.scientificName}.` },
    te: { commonName: local.telugu || plant.commonName, description: `${local.telugu || plant.commonName} - శాస్త్రీయ నామం: ${plant.scientificName}.` },
    ml: { commonName: local.malayalam || plant.commonName, description: `${local.malayalam || plant.commonName} - ശാസ്ത്രീയ നാമം: ${plant.scientificName}.` },
    mr: { commonName: local.marathi || plant.commonName, description: `${local.marathi || plant.commonName} - शास्त्रीय नाव: ${plant.scientificName}।` },
    gu: { commonName: local.gujarati || plant.commonName, description: `${local.gujarati || plant.commonName} - વૈજ્ઞાનિક નામ: ${plant.scientificName}।` },
    bn: { commonName: local.bengali || plant.commonName, description: `${local.bengali || plant.commonName} - বৈজ্ঞানিক নাম: ${plant.scientificName}।` },
    pa: { commonName: local.punjabi || plant.commonName, description: `${local.punjabi || plant.commonName} - ਵਿਗਿਆਨਕ ਨਾਮ: ${plant.scientificName}।` },
    as: { commonName: local.assamese || plant.commonName, description: `${local.assamese || plant.commonName} - বৈজ্ঞানিক নাম: ${plant.scientificName}।` },
    or: { commonName: local.odia || plant.commonName, description: `${local.odia || plant.commonName} - ବୈଜ୍ଞାନିକ ନାମ: ${plant.scientificName}।` },
    ur: { commonName: local.urdu || plant.commonName, description: `${local.urdu || plant.commonName} - سائنسی نام: ${plant.scientificName}۔` },
    ks: { commonName: plant.commonName, description: `${plant.commonName} (${plant.scientificName})` },
    kok: { commonName: local.marathi || plant.commonName, description: `${plant.commonName} (${plant.scientificName})` },
    ne: { commonName: plant.commonName, description: `${plant.commonName} (${plant.scientificName})` },
    sa: { commonName: plant.commonName, description: `${plant.commonName} (${plant.scientificName})` },
    mai: { commonName: local.hindi || plant.commonName, description: `${local.hindi || plant.commonName} (${plant.scientificName})` },
    mni: { commonName: plant.commonName, description: `${plant.commonName} (${plant.scientificName})` },
    brx: { commonName: plant.commonName, description: `${plant.commonName} (${plant.scientificName})` },
    doi: { commonName: local.punjabi || local.hindi || plant.commonName, description: `${plant.commonName} (${plant.scientificName})` },
    sat: { commonName: plant.commonName, description: `${plant.commonName} (${plant.scientificName})` },
  };

  // Determine subCategory and nativeOrIntroduced based on botanical taxonomy
  let subCategory = plant.category;
  let nativeOrIntroduced = 'cultivated';
  let habitat = 'Agricultural fields, cultivated lands across India';

  const catLower = plant.category.toLowerCase();
  if (catLower.includes('cereal')) subCategory = 'Cereals';
  else if (catLower.includes('millet')) subCategory = 'Millets';
  else if (catLower.includes('pulse')) subCategory = 'Pulses & Legumes';
  else if (catLower.includes('oilseed')) subCategory = 'Oilseeds';
  else if (catLower.includes('fiber') || catLower.includes('fibre')) subCategory = 'Fibre Crops';
  else if (catLower.includes('sugar')) subCategory = 'Sugar Crops';
  else if (catLower.includes('plantation') || catLower.includes('beverage')) subCategory = 'Plantation & Beverages';
  else if (catLower.includes('fruit')) subCategory = 'Tropical & Subtropical Fruits';
  else if (catLower.includes('vegetable')) subCategory = 'Vegetables & Greens';
  else if (catLower.includes('tree')) subCategory = 'Agricultural & Native Trees';
  else if (catLower.includes('flower')) subCategory = 'Commercial & Native Flowers';
  else if (catLower.includes('medicinal')) subCategory = 'Medicinal & Aromatic Plants';
  else if (catLower.includes('weed')) {
    subCategory = 'Agricultural Weeds';
    nativeOrIntroduced = plant.id === 'parthenium' ? 'introduced' : 'naturalized';
    habitat = 'Wastelands, cropped field borders, bunds, and disturbed soils';
  } else if (catLower.includes('spice')) subCategory = 'Spices & Condiments';
  else if (catLower.includes('fodder')) subCategory = 'Fodder & Forage Crops';

  // Native status distinctions
  if (['mango', 'rice', 'ragi', 'blackpepper', 'cardamom', 'turmeric', 'ginger', 'neem', 'arecanut', 'jowar', 'foxtail_millet', 'pigeonpea', 'greengram', 'blackgram', 'horsegram', 'sesame', 'brinjal', 'cucumber', 'cotton', 'jute'].includes(plant.id)) {
    nativeOrIntroduced = 'native';
  } else if (['parthenium', 'phalarisminor', 'waterhyacinth', 'lantana'].includes(plant.id)) {
    nativeOrIntroduced = 'introduced';
  } else {
    nativeOrIntroduced = 'cultivated';
  }

  // Compile identification features
  const identificationFeatures = [];
  if (plant.leafCharacteristics) identificationFeatures.push(`Foliage: ${plant.leafCharacteristics}`);
  if (plant.stemCharacteristics) identificationFeatures.push(`Stem/Shoot: ${plant.stemCharacteristics}`);
  if (plant.flowerCharacteristics) identificationFeatures.push(`Floral: ${plant.flowerCharacteristics}`);
  if (plant.fruitSeedCharacteristics) identificationFeatures.push(`Fruit/Seed: ${plant.fruitSeedCharacteristics}`);
  if (plant.distinguishingFeatures) identificationFeatures.push(`Diagnostic: ${plant.distinguishingFeatures}`);

  // Disease symptoms & treatment arrays
  const diseaseSymptoms = [];
  const prevention = [...(plant.prevention || [])];
  const treatment = [...(plant.treatmentGuidance || [])];

  if (plant.commonDiseases) {
    plant.commonDiseases.forEach(d => {
      if (d.symptoms) diseaseSymptoms.push(...d.symptoms);
      if (d.prevention) prevention.push(...d.prevention);
      if (d.treatmentGuidance) treatment.push(...d.treatmentGuidance);
    });
  }

  return {
    ...plant,
    subCategory,
    description: plant.distinguishingFeatures || plant.leafCharacteristics || `${plant.commonName} (${plant.scientificName}) is an important agricultural plant cultivated in India.`,
    identificationFeatures,
    nativeOrIntroduced,
    nativeRegions: plant.regions || ['Pan-India', 'Peninsular India', 'Indo-Gangetic Plains'],
    indianStates: plant.regions || ['Karnataka', 'Maharashtra', 'Uttar Pradesh', 'Andhra Pradesh', 'Tamil Nadu', 'Punjab', 'Gujarat', 'Madhya Pradesh'],
    habitat,
    growthHabit: plant.cropType === 'Perennial' ? 'Perennial Tree / Shrub' : 'Annual / Seasonal Herb',
    soilRequirements: plant.soil || 'Well-drained loamy or alluvial soil',
    waterRequirements: plant.waterRequirements || 'Moderate',
    temperatureRange: plant.temperature || '20°C - 35°C',
    sunlightRequirements: 'Full Sun (6-8 hours daily daylight)',
    propagation: plant.sowingInformation || 'Direct seeding, nursery transplanting or vegetative propagation',
    cultivationInformation: `${plant.sowingInformation || ''}. ${plant.harvestingInformation || ''}. Growth cycle: ${plant.growthDuration || ''}. Fertilizer: ${plant.nutrientRequirements || ''}.`,
    diseaseSymptoms: Array.from(new Set(diseaseSymptoms)),
    prevention: Array.from(new Set(prevention)),
    treatment: Array.from(new Set(treatment)),
    toxicityWarning: plant.id === 'parthenium' ? 'High allergenic risk: contact with trichomes causes contact dermatitis, eczema, and allergic rhinitis in humans and livestock.' : '',
    edibleParts: plant.category.toLowerCase().includes('fruit') ? ['Fruit'] : plant.category.toLowerCase().includes('vegetable') ? ['Fruit', 'Leaves', 'Tubers'] : plant.category.toLowerCase().includes('grain') || plant.category.toLowerCase().includes('cereal') || plant.category.toLowerCase().includes('millet') || plant.category.toLowerCase().includes('pulse') ? ['Seeds / Grains'] : plant.category.toLowerCase().includes('spice') ? ['Rhizome / Seed / Fruit'] : [],
    economicImportance: `Extensively traded in APMC agricultural mandis across Indian states; vital for farmer livelihoods and regional food security.`,
    synonyms: [plant.commonName, plant.scientificName, ...(plant.searchKeywords || [])],
    identificationKeywords: plant.searchKeywords || [plant.commonName.toLowerCase(), plant.scientificName.toLowerCase()],
    languages,
  };
}

module.exports = { enrichExistingPlant };
