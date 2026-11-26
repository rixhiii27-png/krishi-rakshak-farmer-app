# scripts/build_full_database.py
import os
import sys
import json
import re

sys.path.append(os.path.dirname(__file__))

from new_crops_data import NEW_CROPS
from new_crops_data2 import NEW_CROPS_PART2
from new_crops_data3 import NEW_CROPS_PART3
from new_crops_data4 import NEW_CROPS_PART4
from new_crops_data5 import NEW_CROPS_PART5

ALL_NEW_CROPS = NEW_CROPS + NEW_CROPS_PART2 + NEW_CROPS_PART3 + NEW_CROPS_PART4 + NEW_CROPS_PART5

# Botanical enrichment data for the 20 existing crops
EXISTING_ENRICHMENTS = {
    'mango': {
        'leafCharacteristics': 'Simple, alternate, oblong-lanceolate, leathery leaves (15-30 cm) with wavy margins; coppery-red or bronze when young, maturing to dark glossy green; aromatic resinous odor when crushed.',
        'stemCharacteristics': 'Large, spreading, evergreen woody tree with rough, dark brown, fissured bark and dense rounded dome-shaped canopy; 10 - 30 m tall.',
        'flowerCharacteristics': 'Large branched terminal panicles (10-40 cm) bearing thousands of tiny, yellowish-green, 5-petaled staminate and hermaphrodite flowers; sweet honey-like fragrance.',
        'fruitSeedCharacteristics': 'Large, fleshy drupe with prominent beak and resinous aroma; skin smooth green ripening to golden-yellow, orange, or blushed red; juicy sweet aromatic pulp surrounding a fibrous, stony endocarp enclosing a single large seed.',
        'distinguishingFeatures': 'Dense rounded dome evergreen canopy, bronze young flush leaves, terminal conical flower panicles, beaked fleshy drupe with stony fibrous seed.',
        'confusablePlants': [
            {'name': 'Cashew (Anacardium occidentale)', 'distinction': 'Cashew has obovate blunt-tipped leaves and produces a kidney-shaped nut sitting outside a swollen yellow/red cashew apple.'}
        ]
    },
    'tomato': {
        'leafCharacteristics': 'Alternate, odd-pinnately compound leaves (15-30 cm) with 5-9 ovate to oblong serrated leaflets and interspersed smaller folioles; glandular hairs secrete distinctive pungent solanaceous aroma.',
        'stemCharacteristics': 'Herbaceous, erect or sprawling/vining, branching stem densely clothed in glandular and non-glandular hairs, becoming semi-woody with age; 60 - 200 cm tall.',
        'flowerCharacteristics': 'Curved cymes of 3-12 nodding, bright yellow, star-shaped flowers; 5-6 reflexed petals and a prominent central yellow staminal cone enclosing the style.',
        'fruitSeedCharacteristics': 'Fleshy globose, oblate, or pear-shaped berry; green ripening to bright red (lycopene), orange, or yellow; 2 to many locules containing juicy placenta and numerous small flat hairy seeds.',
        'distinguishingFeatures': 'Compound serrated leaves with strong pungent glandular aroma, bright yellow reflexed star flowers with central cone, succulent red berry with green persistent calyx.',
        'confusablePlants': [
            {'name': 'Potato (Solanum tuberosum)', 'distinction': 'Potato foliage has rounded terminal leaflets, white/purple flowers with orange-yellow anthers, and underground starchy tubers.'},
            {'name': 'Black Nightshade / Makoi (Solanum nigrum)', 'distinction': 'Makoi has simple leaves, tiny white star flowers, and clusters of tiny black or orange pea-sized berries.'}
        ]
    },
    'banana': {
        'leafCharacteristics': 'Massive, spirally arranged, oblong to elliptic leaves (1.5 - 3 m long, 50-80 cm wide) with prominent central midrib and lateral parallel veins easily tearing in wind; bright green with waxy bloom.',
        'stemCharacteristics': 'Underground corm (rhizome) producing a robust, cylindrical false trunk (pseudostem) composed of tightly packed, concentric, overlapping leaf sheaths; 2 - 6 m tall.',
        'flowerCharacteristics': 'Terminal pendulous or erect inflorescence emerging through pseudostem center; large, fleshy, ovate, dark purple-red bracts opening sequentially to reveal rows of yellowish tubular flowers (female flowers at base, male flowers at apex).',
        'fruitSeedCharacteristics': 'Large, elongated, curved, 3-5 angled berry (finger) borne in compact double-rowed clusters (hands); green ripening to bright yellow; sweet, creamy, seedless starchy pulp in cultivated parthenocarpic triploid clones.',
        'distinguishingFeatures': 'Massive arching torn leaves, tall succulent pseudostem formed of leaf sheaths, hanging flower bud with dark purple bracts, heavy bunches of curved yellow fruit.',
        'confusablePlants': [
            {'name': 'Plantain (Musa paradisiaca)', 'distinction': 'Cooking plantains are starchier, longer, more angular, and must be cooked before eating compared to sweet dessert table bananas.'},
            {'name': 'Traveler\'s Palm (Ravenala madagascariensis)', 'distinction': 'Traveler\'s palm has leaves arranged strictly in a single flat, 2-dimensional vertical fan, not spirally around a pseudostem.'}
        ]
    },
    'rice': {
        'leafCharacteristics': 'Alternate, linear, flat, lanceolate leaves (20-60 cm long, 1-2 cm wide) with scabrous margins, prominent midrib; CRITICAL IDENTIFICATION FEATURE: Long, pointed, membranous, split white ligule (10-15 mm) and hairy fringed auricles at the junction of sheath and blade.',
        'stemCharacteristics': 'Tufted, erect, hollow, round, jointed culms (stems) with solid nodes; 80 - 150 cm tall; tillering vigorously from basal nodes in flooded mud.',
        'flowerCharacteristics': 'Terminal, terminal branched panicle (15-30 cm) with spikelets borne on short pedicels; each spikelet contains a single floret enclosed by lemma and palea; yellow stamens.',
        'fruitSeedCharacteristics': 'Single-seeded caryopsis enclosed tightly by the husk (lemma and palea); golden-yellow, brown, or black husk; edible white or red grain inside after milling.',
        'distinguishingFeatures': 'Prominent white membranous ligule and hairy fringed auricles at leaf collar, submerged hollow culms with aerenchyma, terminal drooping grain panicle.',
        'confusablePlants': [
            {'name': 'Barnyard Grass / Sanwa (Echinochloa crus-galli - Weed)', 'distinction': 'Barnyard grass mimics young rice perfectly but has ABSOLUTELY NO ligule or auricles at the leaf-sheath junction.'},
            {'name': 'Wheat (Triticum aestivum)', 'distinction': 'Wheat has short blunt ligules and clasping claw-like auricles, grows in cool winter conditions, and produces a compact spike, not a branched panicle.'}
        ]
    },
    'wheat': {
        'leafCharacteristics': 'Alternate, linear, flat, dull green leaves (20-35 cm) with parallel veins; CRITICAL IDENTIFICATION FEATURE: Distinct clasping, claw-like, hairy auricles that wrap around the stem at the collar, and a short membranous ligule.',
        'stemCharacteristics': 'Erect, cylindrical, hollow, jointed culm with 5-7 solid nodes; 60 - 120 cm tall; produces 4-8 tillers per plant.',
        'flowerCharacteristics': 'Terminal, unbranched, 2-sided compact spike (ear/head, 8-15 cm long) composed of 15-25 alternating spikelets sessile on a zigzag rachis; spikelets awned (bearded) or awnless.',
        'fruitSeedCharacteristics': 'Oval to oblong caryopsis grain (kernel, 5-8 mm) with a deep ventral groove (crease) and a brush of fine hairs at the apex; golden amber, red, or white.',
        'distinguishingFeatures': 'Clasping claw-like auricles at leaf collar, clear watery sap when severed (unlike pink juice of weed Phalaris), compact 2-sided spike ear with ventral crease grain.',
        'confusablePlants': [
            {'name': 'Canary Grass / Gullidanda (Phalaris minor - Weed)', 'distinction': 'Gullidanda has no auricles, has a long pointed ligule, exudes pink/red juice when seedling crown is broken, and forms a dense bottle-brush cylindrical panicle.'},
            {'name': 'Barley (Hordeum vulgare)', 'distinction': 'Barley has much larger, conspicuous, glabrous overlapping auricles that completely encircle the culm, and very long stiff parallel awns.'}
        ]
    },
    'cotton': {
        'leafCharacteristics': 'Alternate, cordate-based leaves with 3-5 broad palmate lobes, entire margins, long petioles, and extrafloral nectar glands on the midrib underside.',
        'stemCharacteristics': 'Erect, robust, branched woody-herbaceous taprooted main stem with two types of branches: vegetative (monopodial) and fruiting (sympodial); 1 - 2 m tall.',
        'flowerCharacteristics': 'Large, showy, solitary flowers in leaf axils; 3 large, fringed, cordate green epicalyx bracts (squares); creamy white or yellow petals turning pink/purple on the second day after pollination.',
        'fruitSeedCharacteristics': 'Leathery, spherical or ovoid, 3-5 locular capsule (boll); green ripening to brown, splitting open at maturity to reveal masses of fluffy snow-white cellulose seed hairs (cotton lint) enclosing dark brown fuzzy seeds.',
        'distinguishingFeatures': 'Large 3-5 lobed palmate leaves, showy cream flowers turning pink surrounded by 3 fringed green bracts, bursting bolls of pure white cotton fibers.',
        'confusablePlants': [
            {'name': 'Okra / Bhindi (Abelmoschus esculentus)', 'distinction': 'Okra has similar yellow flowers with maroon eyes but produces long elongated ribbed green edible vegetable pods, not bursting white lint bolls.'}
        ]
    }
}

def generate_full_database_file():
    source_file = 'artifacts/croplens/src/lib/plant-database.ts'
    with open(source_file, 'r', encoding='utf-8') as f:
        src_content = f.read()

    # Find the start of PLANT_DATABASE array
    match = re.search(r'export const PLANT_DATABASE:\s*PlantRecord\[\]\s*=\s*\[', src_content)
    if not match:
        print("Could not find start of PLANT_DATABASE array!")
        return False
    
    header_end = match.end()

    # Let's extract existing 20 crop objects from src_content
    # Each starts with { \n id: '...' and ends with }
    # We can parse the array of objects
    # Or we can write a clean parser that extracts the 20 plant objects.
    
    # Let's see: We can parse the 20 items by scanning for `id: '`
    ORIGINAL_20_IDS = set(['mango', 'tomato', 'banana', 'rice', 'ragi', 'coconut', 'cotton', 'chilli', 'potato', 'onion', 'rose', 'jasmine', 'neem', 'guava', 'sugarcane', 'wheat', 'maize', 'turmeric', 'ginger', 'parthenium'])

    plant_blocks = []
    items = re.findall(r'(\{\s*id:\s*[\'"][a-zA-Z0-9_\-]+[\'"].*?\n  \},)', src_content, re.DOTALL)
    print(f"Extracted {len(items)} existing plant blocks from plant-database.ts")

    # Let's enrich existing items with botanical features if not already present
    enriched_items = []
    seen_ids = set()
    for item in items:
        # get id
        id_match = re.search(r'id:\s*[\'"]([a-zA-Z0-9_\-]+)[\'"]', item)
        if not id_match:
            continue
        pid = id_match.group(1)
        if pid not in ORIGINAL_20_IDS or pid in seen_ids:
            continue
        seen_ids.add(pid)
        if pid in EXISTING_ENRICHMENTS:
            enrich = EXISTING_ENRICHMENTS[pid]
            # Check if leafCharacteristics already in item
            if 'leafCharacteristics' not in item:
                # Insert enrichments before `season:`
                insert_str = ""
                for k, v in enrich.items():
                    if isinstance(v, str):
                        clean_v = v.replace("'", "\\'")
                        insert_str += f"    {k}: '{clean_v}',\n"
                    elif isinstance(v, list):
                        json_v = json.dumps(v, ensure_ascii=False)
                        insert_str += f"    {k}: {json_v},\n"
                
                item = item.replace("    season:", insert_str + "    season:")
        enriched_items.append(item)

    # Now format all the new crops into TypeScript code
    new_crop_blocks = []
    for crop in ALL_NEW_CROPS:
        lines = ["  {"]
        for key, val in crop.items():
            if isinstance(val, str):
                # escape single quotes
                safe_val = val.replace("'", "\\'")
                lines.append(f"    {key}: '{safe_val}',")
            elif isinstance(val, (int, float, bool)):
                lines.append(f"    {key}: {str(val).lower() if isinstance(val, bool) else val},")
            elif isinstance(val, dict):
                dict_lines = [f"    {key}: {{"]
                for dk, dv in val.items():
                    safe_dv = str(dv).replace("'", "\\'")
                    dict_lines.append(f"      {dk}: '{safe_dv}',")
                dict_lines.append("    },")
                lines.append("\n".join(dict_lines))
            elif isinstance(val, list):
                if not val:
                    lines.append(f"    {key}: [],")
                elif key == 'commonDiseases':
                    d_lines = [f"    {key}: ["]
                    for d in val:
                        d_lines.append("      {")
                        for dk, dv in d.items():
                            if isinstance(dv, str):
                                safe_dv = dv.replace("'", "\\'")
                                d_lines.append(f"        {dk}: '{safe_dv}',")
                            elif isinstance(dv, list):
                                json_list = json.dumps(dv, ensure_ascii=False)
                                d_lines.append(f"        {dk}: {json_list},")
                        d_lines.append("      },")
                    d_lines.append("    ],")
                    lines.append("\n".join(d_lines))
                elif key == 'confusablePlants':
                    cp_lines = [f"    {key}: ["]
                    for cp in val:
                        safe_n = cp['name'].replace("'", "\\'")
                        safe_d = cp['distinction'].replace("'", "\\'")
                        cp_lines.append(f"      {{ name: '{safe_n}', distinction: '{safe_d}' }},")
                    cp_lines.append("    ],")
                    lines.append("\n".join(cp_lines))
                else:
                    # list of strings
                    json_arr = json.dumps(val, ensure_ascii=False)
                    lines.append(f"    {key}: {json_arr},")
        lines.append("  },")
        new_crop_blocks.append("\n".join(lines))

    print(f"Generated {len(new_crop_blocks)} new crop blocks.")

    # Reconstruct typescript header with updated interface
    new_header = """/**
 * KRISHI RAKSHAK - Comprehensive Normalized Agricultural & Botanical Knowledge Database
 * Covers major Indian crops, fruits, vegetables, plantation crops, spices, cereals, millets,
 * pulses, oilseeds, fiber crops, flowers, agro-forestry trees, medicinal plants, and common weeds.
 * Grounded in ICAR (Indian Council of Agricultural Research), State Agricultural Universities (SAUs),
 * and national botanical classifications from Kashmir to Kanyakumari.
 */

export interface DiseaseRecord {
  name: string;
  scientificPathogen: string;
  category: 'fungal' | 'bacterial' | 'viral' | 'nematode' | 'nutrient_deficiency' | 'abiotic' | 'pest';
  symptoms: string[];
  prevention: string[];
  treatmentGuidance: string[];
  severity: 'mild' | 'moderate' | 'severe';
}

export interface ConfusablePlant {
  name: string;
  distinction: string;
}

export interface PlantRecord {
  id: string;
  commonName: string;
  scientificName: string;
  family: string;
  genus: string;
  species: string;
  category: string;
  cropType: 'Kharif' | 'Rabi' | 'Zaid / Summer' | 'Perennial' | 'All-season' | 'Late Kharif';
  localNames: {
    hindi?: string;
    kannada?: string;
    tamil?: string;
    telugu?: string;
    marathi?: string;
    bengali?: string;
    gujarati?: string;
    punjabi?: string;
    malayalam?: string;
    odia?: string;
    assamese?: string;
    urdu?: string;
  };
  leafCharacteristics?: string;
  stemCharacteristics?: string;
  flowerCharacteristics?: string;
  fruitSeedCharacteristics?: string;
  growthHabit?: string;
  distinguishingFeatures?: string;
  confusablePlants?: ConfusablePlant[];
  season: string;
  climate: string;
  soil: string;
  preferredPh: string;
  temperature: string;
  waterRequirements: string;
  rainfall: string;
  sowingInformation: string;
  harvestingInformation: string;
  growthDuration: string;
  nutrientRequirements: string;
  commonDiseases: DiseaseRecord[];
  commonPests: string[];
  symptoms: string[];
  prevention: string[];
  treatmentGuidance: string[];
  uses: string[];
  regions: string[];
  imageReferences?: string[];
  searchKeywords: string[];
  farmerTips: string[];
  iconType: 'fruit' | 'grain' | 'vegetable' | 'sprout' | 'tree' | 'flower' | 'leaf' | 'pulse';
}

export const PLANT_DATABASE: PlantRecord[] = [
"""

    all_blocks = enriched_items + new_crop_blocks
    full_code = new_header + "\n\n".join(all_blocks) + "\n];\n"

    with open(source_file, 'w', encoding='utf-8') as f:
        f.write(full_code)

    print(f"Successfully wrote {len(all_blocks)} plants to {source_file}!")
    return True

if __name__ == '__main__':
    generate_full_database_file()
