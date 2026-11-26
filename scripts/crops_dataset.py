# scripts/crops_dataset.py
# Comprehensive structured Indian Agricultural Knowledge Base (60+ crops)

CROPS = [
    # -------------------------------------------------------------
    # 1. CEREALS & MILLETS
    # -------------------------------------------------------------
    {
        "id": "rice",
        "commonName": "Rice / Paddy",
        "scientificName": "Oryza sativa",
        "family": "Poaceae",
        "genus": "Oryza",
        "species": "sativa",
        "category": "Cereal",
        "cropType": "Kharif",
        "localNames": {
            "hindi": "धान / चावल (Dhaan / Chawal)",
            "kannada": "ಭತ್ತ / ಅಕ್ಕಿ (Bhatta / Akki)",
            "tamil": "நெல் / அரிசி (Nel / Arisi)",
            "telugu": "వరి / బియ్యం (Vari / Biyyam)",
            "marathi": "भात / तांदूळ (Bhat / Tandul)",
            "bengali": "ধান / চাল (Dhan / Chal)",
            "gujarati": "ડાંગર / ચોખા (Dangar / Chokha)",
            "punjabi": "ਝੋਨਾ / ਚਾਵਲ (Jhona / Chawal)",
            "malayalam": "നെല്ല് / അരി (Nellu / Ari)",
            "odia": "ଧାନ / ଚାଉଳ (Dhana / Chaula)"
        },
        "leafCharacteristics": "Long, slender, linear-lanceolate leaves with parallel venation, scabrid (rough) margins, and a prominent membranous ligule with two hairy falcate auricles at the junction with the sheath.",
        "stemCharacteristics": "Round, hollow, jointed culm with smooth nodes, tillering vigorously from the crown at the soil surface; 60 - 150 cm tall.",
        "flowerCharacteristics": "Terminal drooping panicle bearing single-flowered spikelets with lemma and palea, often awned or unawned; yellow anthers.",
        "fruitSeedCharacteristics": "Caryopsis (paddy grain) tightly covered by golden yellow, straw, or brown husk (lemma and palea), containing starchy endosperm.",
        "growthHabit": "Tufted, tillering, semi-aquatic annual C3 grass thriving in flooded soils.",
        "distinguishingFeatures": "Prominent membranous ligule with fringed auricles at leaf collar, hollow culm with aerenchyma for oxygen transport, terminal arching panicle.",
        "confusablePlants": [
            {"name": "Barnyard Grass (Echinochloa colona / crus-galli - Weed)", "distinction": "Barnyard grass completely lacks a ligule and auricles at the leaf collar, which are always present in cultivated rice."},
            {"name": "Wild Rice (Oryza rufipogon)", "distinction": "Wild rice shatters its grains immediately upon maturity and has very long red awns."}
        ],
        "season": "Kharif (Aman/Samba: June-Nov), Rabi/Boro (Nov-May)",
        "climate": "Hot and humid tropical/subtropical climate with plenty of sunshine and abundant water",
        "soil": "Heavy clay to clay loam, alluvial soils capable of holding water (puddled condition)",
        "preferredPh": "5.5 - 7.0",
        "temperature": "22°C - 34°C (critical minimum 15°C)",
        "waterRequirements": "Very High (1100 - 1500 mm); continuous 2-5 cm standing water during tillering to flowering",
        "rainfall": "1000 - 2000 mm",
        "sowingInformation": "Nursery sowing followed by transplanting 21-25 day old seedlings at 20cm x 15cm (2-3 seedlings/hill) or Direct Seeded Rice (DSR)",
        "harvestingInformation": "Harvest when 80-85% of panicles turn golden yellow and grain moisture drops to 20-22%",
        "growthDuration": "110 - 150 days depending on variety",
        "nutrientRequirements": "N: 100-120 kg, P2O5: 50-60 kg, K2O: 40-50 kg, ZnSO4: 25 kg/ha",
        "commonDiseases": [
            {
                "name": "Blast (Leaf, Collar, Neck Blast)",
                "scientificPathogen": "Magnaporthe oryzae (Pyricularia oryzae)",
                "category": "fungal",
                "symptoms": ["Eye/spindle-shaped lesions with ash-grey center and dark brown borders on leaf blades", "Rotten blackened neck at panicle base resulting in chaffy grains (neck blast)"],
                "prevention": ["Seed treatment with Tricyclazole 75% WP @ 2g/kg", "Avoid excessive nitrogen application"],
                "treatmentGuidance": ["Foliar spray with Tricyclazole 75% WP @ 0.6g/L or Isoprothiolane 40% EC @ 1.5ml/L at early tillering and panicle emergence"],
                "severity": "severe"
            },
            {
                "name": "Bacterial Leaf Blight (BLB)",
                "scientificPathogen": "Xanthomonas oryzae pv. oryzae",
                "category": "bacterial",
                "symptoms": ["Water-soaked to yellowish-white wavy lesions starting from leaf tips and margins, progressing downwards", "Bacterial milky ooze drops on leaf surface in early morning"],
                "prevention": ["Drain field water temporarily", "Avoid clipping seedling tips during transplanting"],
                "treatmentGuidance": ["Spray Streptocycline @ 0.1g/L + Copper Oxychloride 50% WP @ 2.5g/L"],
                "severity": "severe"
            }
        ],
        "commonPests": ["Yellow Stem Borer (Scirpophaga incertulas)", "Brown Plant Hopper (BPH - Nilaparvata lugens)", "Leaf Folder (Cnaphalocrocis medinalis)", "Gall Midge"],
        "symptoms": ["Dead hearts in vegetative stage and white ears (chaffy white panicles) at heading; hopper burn in circular patches"],
        "prevention": ["Maintain alternate wetting and drying (AWD)", "Conserve spiders and mirid bugs"],
        "treatmentGuidance": ["For stem borer: Chlorantraniliprole 18.5% SC @ 0.3ml/L or Cartap Hydrochloride 50% SP @ 2g/L. For BPH: Pymetrozine 50% WDG @ 0.6g/L or Triflumezopyrim 10% SC @ 0.5ml/L directed at stem base"],
        "uses": ["Primary staple food for over 65% of India's population", "Rice bran oil, flattened rice (poha), puffed rice", "Straw for cattle feed, mushroom beds, and paper pulp"],
        "regions": ["West Bengal", "Uttar Pradesh", "Punjab", "Andhra Pradesh", "Telangana", "Tamil Nadu", "Odisha", "Bihar", "Chhattisgarh", "Karnataka", "Assam"],
        "searchKeywords": ["rice", "paddy", "dhaan", "chawal", "bhatta", "nel", "vari", "oryza sativa", "cereal"],
        "farmerTips": ["Practice Alternate Wetting and Drying (AWD) using a field water tube to save 30% water and drastically reduce Brown Plant Hopper attacks."],
        "iconType": "grain"
    },
    {
        "id": "wheat",
        "commonName": "Wheat",
        "scientificName": "Triticum aestivum",
        "family": "Poaceae",
        "genus": "Triticum",
        "species": "aestivum",
        "category": "Cereal",
        "cropType": "Rabi",
        "localNames": {
            "hindi": "गेहूं (Gehun)",
            "kannada": "ಗೋಧಿ (Godhi)",
            "tamil": "கோதுமை (Godhumai)",
            "telugu": "గోధుమలు (Godhumalu)",
            "marathi": "गहू (Gahu)",
            "bengali": "গম (Gom)",
            "gujarati": "ઘઉં (Ghau)",
            "punjabi": "ਕਣਕ (Kanak)",
            "malayalam": "ഗോതമ്പ് (Gothambu)",
            "odia": "ଗହମ (Gahama)"
        },
        "leafCharacteristics": "Long, flat, lanceolate leaf blades with parallel veins, smooth or slightly scabrid surface; small hairy claw-like auricles clasping the stem at the base of the blade.",
        "stemCharacteristics": "Hollow, cylindrical, jointed culm with 5-7 solid nodes, tillering freely from the crown; 75 - 120 cm tall.",
        "flowerCharacteristics": "Terminal compact spike (ear/head) composed of 15-20 zig-zag spikelets on a central rachis; spikelets bear 3-5 florets, often with stiff awns (bearded) or awnless.",
        "fruitSeedCharacteristics": "Caryopsis (naked wheat grain) oval to oblong with rounded back and deep longitudinal groove (crease) on ventral side; golden yellow to amber.",
        "growthHabit": "Erect, tillering winter annual C3 grass.",
        "distinguishingFeatures": "Clasping small hairy auricles at the leaf sheath junction, terminal composite spike with awned spikelets, grains with deep ventral crease.",
        "confusablePlants": [
            {"name": "Barley (Hordeum vulgare)", "distinction": "Barley has very large, prominent, glabrous auricles that overlap extensively, and a rough attached hull, unlike free-threshing wheat."},
            {"name": "Canary Grass / Gullidanda (Phalaris minor - Weed)", "distinction": "Phalaris minor has pinkish sap at the root collar when cut, and lacks auricles, whereas wheat has distinct hairy auricles and no pink pigment."}
        ],
        "season": "Rabi (November sowing, March-April harvest)",
        "climate": "Cool, dry winter climate during tillering and heading; warm, sunny, bright weather during grain filling and ripening",
        "soil": "Well-drained fertile loam to clay loam, Gangetic alluvium",
        "preferredPh": "6.0 - 7.5",
        "temperature": "10°C - 15°C (tillering), 20°C - 25°C (grain filling)",
        "waterRequirements": "Moderate (350 - 450 mm); 4-6 critical irrigations (Crown Root Initiation CRI at 21 DAS is most critical)",
        "rainfall": "400 - 600 mm",
        "sowingInformation": "Sow at 20-22.5 cm row spacing using seed drill at 4-5 cm depth; seed rate 100 kg/ha (timely), 125 kg/ha (late sown)",
        "harvestingInformation": "Harvest when straw and ears turn golden yellow and grain is hard (12-14% moisture)",
        "growthDuration": "120 - 145 days",
        "nutrientRequirements": "N: 120-150 kg, P2O5: 60 kg, K2O: 40 kg, ZnSO4: 25 kg/ha",
        "commonDiseases": [
            {
                "name": "Yellow / Stripe Rust",
                "scientificPathogen": "Puccinia striiformis f. sp. tritici",
                "category": "fungal",
                "symptoms": ["Bright yellow linear stripes of powdery pustules along leaf veins in cool weather"],
                "prevention": ["Sow rust-resistant varieties (HD-3086, PBW-550, DBW-187, DBW-222)"],
                "treatmentGuidance": ["Foliar spray with Propiconazole 25% EC @ 1ml/L or Tebuconazole 25.9% EC @ 1ml/L at first notice"],
                "severity": "severe"
            },
            {
                "name": "Karnal Bunt",
                "scientificPathogen": "Tilletia indica (Neovossia indica)",
                "category": "fungal",
                "symptoms": ["Partial conversion of grains into black powdery teliospore masses with fishy odor (trimethylamine)"],
                "prevention": ["Avoid excessive irrigation during flowering; use certified disease-free seed"],
                "treatmentGuidance": ["Spray Propiconazole 25% EC @ 1ml/L at earhead emergence"],
                "severity": "severe"
            }
        ],
        "commonPests": ["Wheat Aphid (Sitobion avenae)", "Termites (Microtermes obesi)", "Armyworm"],
        "symptoms": ["Sucking of sap from earheads causing shrivelled grains; lodging of plants severed at root crown by termites"],
        "prevention": ["Seed treatment with Thiamethoxam 30% FS @ 3ml/kg seed for termite protection"],
        "treatmentGuidance": ["Foliar spray with Thiamethoxam 25% WG @ 0.2g/L or Imidacloprid 17.8% SL @ 0.3ml/L for aphids"],
        "uses": ["Staple chapati, roti, paratha, puri, bread, biscuits, semolina (sooji), noodles", "Straw (bhusa) as vital livestock roughage"],
        "regions": ["Uttar Pradesh", "Punjab", "Haryana", "Madhya Pradesh", "Rajasthan", "Bihar", "Gujarat", "Maharashtra"],
        "searchKeywords": ["wheat", "gehun", "kanak", "godhi", "godhumai", "triticum aestivum", "cereal"],
        "farmerTips": ["Never miss irrigation at Crown Root Initiation (CRI) stage (20-22 days after sowing); skipping it can reduce yield by up to 30%."],
        "iconType": "grain"
    },
    {
        "id": "maize",
        "commonName": "Maize / Corn",
        "scientificName": "Zea mays",
        "family": "Poaceae",
        "genus": "Zea",
        "species": "mays",
        "category": "Cereal",
        "cropType": "Kharif",
        "localNames": {
            "hindi": "मक्का (Makka)",
            "kannada": "ಮುಸುಕಿನ ಜೋಳ (Musukina Jola)",
            "tamil": "மக்காச்சோளம் (Makkacholam)",
            "telugu": "మొక్కజొన్న (Mokkajonna)",
            "marathi": "मका (Maka)",
            "bengali": "ভুট্টা (Bhutta)",
            "gujarati": "મકાઈ (Makai)",
            "punjabi": "ਮੱਕੀ (Makki)",
            "malayalam": "മക്കച്ചോളം (Makkacholam)",
            "odia": "ମକା (Maka)"
        },
        "leafCharacteristics": "Broad, large, wavy-margined linear-lanceolate leaves arranged alternately on opposite sides of the stem, with prominent midrib.",
        "stemCharacteristics": "Stout, solid, erect single culm with distinct nodes and prop/brace roots emerging from lower aerial nodes; 1.5 - 3 m tall.",
        "flowerCharacteristics": "Monoecious plant: male flowers in terminal branched tassels at stem top; female flowers in axillary ears (cobs) wrapped in leafy husks with long silky styles (corn silk).",
        "fruitSeedCharacteristics": "Caryopsis (corn kernels) densely arranged in 8-20 regular rows on a central woody cob; golden yellow, white, red, or orange.",
        "growthHabit": "Tall, robust, non-tillering annual C4 grass with extensive fibrous root system and stilt roots.",
        "distinguishingFeatures": "Separate male tassel at apex and female ear/cob in middle leaf axils with silk; prop roots anchoring the lower stem.",
        "confusablePlants": [
            {"name": "Sorghum / Jowar (Sorghum bicolor)", "distinction": "Sorghum produces grains in a terminal earhead at the top of the plant, whereas Maize produces grains inside axillary cobs with silk along the stem."}
        ],
        "season": "Kharif (June-Oct), Rabi (Oct-March in south and east India), Summer/Spring (Jan-May)",
        "climate": "Warm, sunny subtropical and tropical climate; sensitive to frost and prolonged water stagnation",
        "soil": "Deep, fertile, well-drained loams and silt loams with high organic matter",
        "preferredPh": "6.0 - 7.5",
        "temperature": "21°C - 30°C",
        "waterRequirements": "Moderate to High (500 - 700 mm); critical stages are tasseling and silking",
        "rainfall": "600 - 900 mm",
        "sowingInformation": "Sow at 60cm x 20cm spacing at 4-5 cm depth; seed rate 20 kg/ha (grain hybrids), 25 kg/ha (fodder)",
        "harvestingInformation": "Harvest when husk leaves turn straw yellow and dry, and a black layer forms at the tip of the kernel (physiological maturity)",
        "growthDuration": "90 - 115 days",
        "nutrientRequirements": "N: 120-150 kg, P2O5: 60 kg, K2O: 40-50 kg, ZnSO4: 25 kg/ha",
        "commonDiseases": [
            {
                "name": "Maydis Leaf Blight / Southern Blight",
                "scientificPathogen": "Bipolaris maydis",
                "category": "fungal",
                "symptoms": ["Elongated diamond or rectangular lesions between leaf veins with buff centers and reddish-brown borders"],
                "prevention": ["Sow resistant hybrids (DHM-117, PMH-1)", "Seed treatment with Mancozeb @ 3g/kg"],
                "treatmentGuidance": ["Foliar spray with Mancozeb 75% WP @ 2.5g/L or Azoxystrobin 18.2% + Difenoconazole 11.4% SC @ 1ml/L"],
                "severity": "moderate"
            },
            {
                "name": "Turcicum Leaf Blight / Northern Blight",
                "scientificPathogen": "Exserohilum turcicum",
                "category": "fungal",
                "symptoms": ["Large spindle-shaped greyish-green or tan necrotic lesions up to 15 cm long on leaves"],
                "prevention": ["Crop rotation and removal of infected crop residues"],
                "treatmentGuidance": ["Spray Mancozeb 75% WP @ 2.5g/L or Propiconazole 25% EC @ 1ml/L at first appearance"],
                "severity": "severe"
            }
        ],
        "commonPests": ["Fall Armyworm (FAW - Spodoptera frugiperda)", "Stem Borer (Chilo partellus)", "Corn Earworm"],
        "symptoms": ["Ragged shot-holes and heavy sawdust-like frass inside the central leaf whorl; bore holes in developing cobs"],
        "prevention": ["Intercrop with Desmodium or Cowpea; install FAW pheromone traps @ 10/ha; push-pull pest management"],
        "treatmentGuidance": ["Whorl application of Chlorantraniliprole 18.5% SC @ 0.4 ml/L or Emamectin Benzoate 5% SG @ 0.4 g/L or Spinetoram 11.7% SC @ 0.5 ml/L"],
        "uses": ["Human food (makki ki roti, sweet corn, popcorn)", "Primary poultry and cattle feed energy source", "Starch, glucose syrup, ethanol, corn oil"],
        "regions": ["Karnataka", "Madhya Pradesh", "Maharashtra", "Telangana", "Andhra Pradesh", "Bihar", "Rajasthan", "Uttar Pradesh", "Tamil Nadu"],
        "searchKeywords": ["maize", "corn", "makka", "musukina jola", "bhutta", "makki", "zea mays", "cereal"],
        "farmerTips": ["Inspect the central leaf whorl 10-20 days after germination; early control of Fall Armyworm with whorl-drop applications saves the entire crop."],
        "iconType": "grain"
    },
    {
        "id": "ragi",
        "commonName": "Finger Millet / Ragi",
        "scientificName": "Eleusine coracana",
        "family": "Poaceae",
        "genus": "Eleusine",
        "species": "coracana",
        "category": "Millets",
        "cropType": "Kharif",
        "localNames": {
            "hindi": "मडुआ / रागी (Madua / Ragi)",
            "kannada": "ರಾಗಿ (Ragi)",
            "tamil": "கேழ்வரகு / ராகி (Kezhvaragu / Ragi)",
            "telugu": "రాగులు / తైదలు (Ragulu / Taidalu)",
            "marathi": "नाचणी (Nachani)",
            "bengali": "মারুয়া (Marua)",
            "gujarati": "રાગી / નાગલી (Ragi / Nagli)",
            "punjabi": "ਮੰਡਲ (Mandal)",
            "malayalam": "കൂവരക് / പഞ്ഞപ്പുല്ല് (Koovaraku / Panjippullu)",
            "odia": "ମାଣ୍ଡିଆ (Mandia)"
        },
        "leafCharacteristics": "Linear, flat, grass-like leaves with prominent midrib, smooth upper surface, and flattened keeled sheaths clasping the stem.",
        "stemCharacteristics": "Tufted, flattened (compressed), erect culm with dense nodes, branching from base; 60 - 120 cm tall.",
        "flowerCharacteristics": "Terminal digitately arranged inflorescence resembling an outstretched human hand with 4-8 curved finger-like spikes radiating from a single point.",
        "fruitSeedCharacteristics": "Tiny, spherical, globular seeds enclosed in a loose pericarp; reddish-brown, dark brown, or white.",
        "growthHabit": "Tillering, robust, erect annual C4 millet grass with fibrous root system.",
        "distinguishingFeatures": "Distinctive finger-like radiating spikes at the head of the stem (like a bird's foot or open hand), flattened culm base, tiny reddish seeds.",
        "confusablePlants": [
            {"name": "Goosegrass (Eleusine indica - Weed)", "distinction": "Wild goosegrass has smaller, straight spikes, fewer fingers (2-5), and seeds shatter easily before harvest."}
        ],
        "season": "Kharif (June-July sowing) and Rabi/Summer (under irrigation in South India)",
        "climate": "Warm tropical/subtropical climate; thrives in dryland rainfed zones with low rainfall",
        "soil": "Red sandy loam, laterite, medium black soils; tolerates acidic soils",
        "preferredPh": "5.0 - 7.5",
        "temperature": "25°C - 34°C",
        "waterRequirements": "Low (300 - 400 mm); highly drought-resilient",
        "rainfall": "500 - 800 mm",
        "sowingInformation": "Transplanting 21-day nursery seedlings at 25cm x 10cm or line sowing at 30cm row spacing; seed rate 5 kg/ha (transplanted), 10 kg/ha (direct)",
        "harvestingInformation": "Harvest when finger earheads turn rusty brown and seeds harden; harvest in two pickings or cut heads",
        "growthDuration": "100 - 125 days",
        "nutrientRequirements": "N: 50-60 kg, P2O5: 30-40 kg, K2O: 20-30 kg/ha",
        "commonDiseases": [
            {
                "name": "Ragi Blast (Leaf, Neck, and Finger Blast)",
                "scientificPathogen": "Pyricularia grisea",
                "category": "fungal",
                "symptoms": ["Spindle-shaped lesions on leaves", "Blackened lesion at finger base causing broken fingers or chaffy grain fill"],
                "prevention": ["Sow blast-resistant varieties (GPU-28, ML-365, KMR-301)", "Seed treatment with Tricyclazole @ 2g/kg"],
                "treatmentGuidance": ["Foliar spray with Tricyclazole 75% WP @ 0.6g/L or Kitazin 48% EC @ 1ml/L at earhead emergence"],
                "severity": "severe"
            }
        ],
        "commonPests": ["Ragi Stem Borer (Sesamia inferens)", "Earhead Caterpillar", "Aphids"],
        "symptoms": ["Dead hearts in young shoots and bored earheads"],
        "prevention": ["Clean cultivation and removal of stubbles"],
        "treatmentGuidance": ["Spray Chlorantraniliprole 18.5% SC @ 0.3ml/L or Quinalphos 25% EC @ 2ml/L"],
        "uses": ["Ragi mudde (ragi balls), ragi roti, porridge (ambil), dosa, malt, baby weaning foods", "Richest plant source of calcium (344 mg/100g) and dietary fiber"],
        "regions": ["Karnataka", "Tamil Nadu", "Andhra Pradesh", "Odisha", "Maharashtra", "Uttarakhand", "Jharkhand", "Gujarat"],
        "searchKeywords": ["ragi", "finger millet", "nachani", "mandia", "kezhvaragu", "ragulu", "eleusine coracana", "millets"],
        "farmerTips": ["Ragi grains can be stored safely in traditional bins for over 5-10 years without insect damage or loss of nutritive value."],
        "iconType": "grain"
    }
]

print(f"Dataset module initialized with {len(CROPS)} core crops.")
