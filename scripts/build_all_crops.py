#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Generates the complete 67-crop normalized Indian Agriculture Knowledge Base.
Grounded in ICAR, SAUs, and national botanical standards.
"""
import json
import os

# Existing botanical enrichments for the original 20 plants
EXISTING_ENRICHMENTS = {
    "mango": {
        "leafCharacteristics": "Simple, alternate, oblong-lanceolate leaves (15-30 cm) with wavy margins and prominent pinnate venation; copper-red or purple when young, maturing to deep dark glossy green; aromatic resinous odor when crushed.",
        "stemCharacteristics": "Massive woody trunk with dark grey-brown rough, furrowed bark; spreading hemispherical canopy reaching 10-30 m height.",
        "flowerCharacteristics": "Large branched terminal panicles bearing thousands of minute yellowish-pink flowers (staminate and hermaphrodite) with 5 petals and sweet scent.",
        "fruitSeedCharacteristics": "Large fleshy drupe with smooth leathery skin (green, yellow, or reddish) and sweet fibrous or buttery orange-yellow pulp surrounding a large fibrous woody stone (endocarp).",
        "growthHabit": "Dense, large, long-lived perennial evergreen fruit tree with deep taproot system (up to 6m).",
        "distinguishingFeatures": "Young coppery-purple drooping foliage, aromatic crushed leaves, prominent terminal flower panicles, large hanging drupes.",
        "confusablePlants": [
            {"name": "Cashew (Anacardium occidentale)", "distinction": "Cashew has rounded obovate leathery leaves with blunt tips, whereas mango leaves are lanceolate with acute tapering apex."},
            {"name": "Wild Almond / Badam (Terminalia catappa)", "distinction": "Badam has distinct whorled horizontal tiered branching and massive paddle-shaped leaves that turn bright red before shedding."}
        ]
    },
    "tomato": {
        "leafCharacteristics": "Odd-pinnately compound leaves (15-30 cm) with 5-9 ovate, irregularly lobed and toothed leaflets; covered in sticky glandular hairs that emit a pungent characteristic solanaceous scent.",
        "stemCharacteristics": "Herbaceous, green, grooved stem covered with glandular trichomes (hairs), erect when young, becoming decumbent/trailing (determinate bush) or climbing/vining (indeterminate).",
        "flowerCharacteristics": "Small yellow flowers (1-2 cm) in nodding cymes; 5-6 reflexed yellow petals surrounding a tight conical yellow staminal cone.",
        "fruitSeedCharacteristics": "Fleshy 2-locular to multi-locular berry, globular, oblong, or pear-shaped; green turning bright scarlet-red, orange, or yellow upon ripening; containing numerous flat kidney-shaped seeds embedded in jelly.",
        "growthHabit": "Branching herbaceous annual or short-lived perennial cultivated as an annual vegetable.",
        "distinguishingFeatures": "Strong glandular scent on touching leaves, yellow reflexed flower petals with cone-like stamens, glandular hairs on all green parts.",
        "confusablePlants": [
            {"name": "Black Nightshade / Makoi (Solanum nigrum)", "distinction": "Solanum nigrum has simple leaves (not compound), white star-like flowers, and small black or orange berries, unlike cultivated tomato."},
            {"name": "Potato (Solanum tuberosum)", "distinction": "Potato foliage lacks the characteristic pungent tomato odor, has white/purple flowers, and produces underground stem tubers."}
        ]
    },
    "banana": {
        "leafCharacteristics": "Massive, spirally arranged, oblong paddle-like leaves (1.5 - 3 m long, 60 cm wide) with thick midrib and parallel lateral veins that tear easily in wind.",
        "stemCharacteristics": "Pseudostem formed by tightly packed, overlapping concentric leaf sheaths; true stem is an underground subterranean corm/rhizome.",
        "flowerCharacteristics": "Large pendulous terminal inflorescence emerging from center of pseudostem; female flowers at base develop into hands of fruit, male bud (heart) enclosed in large purple-red leathery bracts at the tip.",
        "fruitSeedCharacteristics": "Elongated, curved, fleshy parthenocarpic berry clustered in tiers (hands); green turning bright yellow; seedless in cultivated varieties.",
        "growthHabit": "Giant perennial herbaceous monocot with pseudostem arising from an underground corm.",
        "distinguishingFeatures": "Overlapping leaf sheaths forming pseudostem, huge paddle leaves with pinnate venation, drooping purple-red inflorescence bud.",
        "confusablePlants": [
            {"name": "Plantain / Cooking Banana (Musa paradisiaca)", "distinction": "Plantains have firmer starchy flesh, higher angularity in fruit, and are cooked before consumption rather than eaten raw like dessert bananas."},
            {"name": "Ensete / False Banana (Ensete ventricosum)", "distinction": "Ensete does not produce suckers/offshoots from the base and has a single large swollen monocarpic trunk."}
        ]
    },
    "rice": {
        "leafCharacteristics": "Slender, linear, flat grass blades with prominent membranous ligule and two hairy claw-like auricles at the junction with the sheath.",
        "stemCharacteristics": "Round, hollow culm with smooth nodes, tillering profusely; specialized aerenchyma tissue for submerged growth.",
        "flowerCharacteristics": "Terminal drooping panicle with single-flowered spikelets, awned or awnless; 6 stamens per floret.",
        "fruitSeedCharacteristics": "Caryopsis (paddy grain) tightly enclosed in golden husk (lemma and palea).",
        "growthHabit": "Tillering, semi-aquatic annual C3 grass.",
        "distinguishingFeatures": "Prominent ligule and hairy auricles at leaf collar, submerged growth habit, drooping panicle.",
        "confusablePlants": [
            {"name": "Barnyard Grass (Echinochloa colona - Weed)", "distinction": "Barnyard grass completely lacks a ligule and auricles, which are prominent in rice."}
        ]
    },
    "ragi": {
        "leafCharacteristics": "Linear, flat, grass blades with prominent midrib; sheaths compressed and keeled.",
        "stemCharacteristics": "Tufted, flattened culm branching from the base, 60 - 120 cm tall.",
        "flowerCharacteristics": "Terminal digitate inflorescence of 4-8 curved finger-like spikes radiating from a single point.",
        "fruitSeedCharacteristics": "Minute spherical reddish-brown grains loosely enclosed in pericarp.",
        "growthHabit": "Tillering robust annual C4 millet grass.",
        "distinguishingFeatures": "Finger-like radiating spikes at the head of the stem like an open hand.",
        "confusablePlants": [
            {"name": "Goosegrass (Eleusine indica)", "distinction": "Goosegrass has fewer, straighter spikes and seeds shatter prematurely."}
        ]
    },
    "coconut": {
        "leafCharacteristics": "Large, pinnately compound feather-like fronds (4 - 6 m long) with 200-250 linear-lanceolate rigid leaflets radiating from a stout petiole.",
        "stemCharacteristics": "Tall, unbranched, erect or gracefully curved columnar trunk marked with circular leaf scars; swollen base (bole); 15 - 30 m tall.",
        "flowerCharacteristics": "Spadix inflorescence enclosed in a woody spathe; male flowers numerous at top, female flowers (button coconuts) few at the base.",
        "fruitSeedCharacteristics": "Large fibrous drupe consisting of smooth exocarp (green/yellow/orange), thick fibrous mesocarp (coir husk), hard woody endocarp (shell), white solid endosperm (copra), and liquid water.",
        "growthHabit": "Tall, solitary, perennial monocotyledonous palm tree.",
        "distinguishingFeatures": "Feather fronds clustered at apex of smooth ringed trunk, heavy drooping bunches of fibrous coconuts in leaf axils.",
        "confusablePlants": [
            {"name": "Areca Palm / Betel Nut (Areca catechu)", "distinction": "Areca palm has a slender green trunk (12-15cm diameter), shorter upright fronds, and produces small egg-shaped orange nuts (4-5cm), not giant coconuts."},
            {"name": "Oil Palm (Elaeis guineensis)", "distinction": "Oil palm has much more rigid spiny petioles, shorter stout trunk, and produces dense tight heads of small plum-like oil-rich fruits."}
        ]
    },
    "cotton": {
        "leafCharacteristics": "Alternate, cordate (heart-shaped) leaves with 3-5 distinct palmate lobes and prominent veins; small nectar glands on lower midrib.",
        "stemCharacteristics": "Erect, woody, branching tap-rooted shrub (1 - 2 m) with monopodial vegetative branches and sympodial fruiting branches.",
        "flowerCharacteristics": "Large showy cup-shaped flowers with 3 large fringed green epicalyx bracts (squares); creamy white to pale yellow petals turning pinkish-purple after pollination.",
        "fruitSeedCharacteristics": "Leathery 3-5 locular capsule (cotton boll) that cracks open at maturity to reveal white fluffy seed hairs (lint) attached to dark brown seeds.",
        "growthHabit": "Erect, woody branching perennial shrub cultivated as an annual commercial fiber crop.",
        "distinguishingFeatures": "Palmate 3-5 lobed leaves, large creamy flowers with fringed epicalyx bracts, fluffy white bolls splitting open.",
        "confusablePlants": [
            {"name": "Okra / Bhindi (Abelmoschus esculentus)", "distinction": "Okra leaves are also palmate but its fruit is an elongated edible ribbed pod, not a round boll that cracks into white cotton lint."},
            {"name": "Kenaf / Hibiscus cannabinus", "distinction": "Kenaf has deeply dissected serrated leaves and yields bast stem fiber, not seed hair lint in bolls."}
        ]
    },
    "chilli": {
        "leafCharacteristics": "Simple, alternate or paired, ovate to elliptic leaves with entire margins and acute tips; dark green, glabrous or sparsely pubescent.",
        "stemCharacteristics": "Herbaceous becoming semi-woody at base, dichotomously branching erect shrub, 40 - 100 cm tall.",
        "flowerCharacteristics": "Small solitary or clustered flowers in leaf axils; star-shaped with 5-6 white (rarely purple) petals and bluish-purple anthers.",
        "fruitSeedCharacteristics": "Elongated, conical, or round pungent berry (pod) with shiny skin; green turning bright scarlet red, yellow, or orange; containing many flat kidney-shaped seeds on a central placenta.",
        "growthHabit": "Branching herbaceous to semi-woody perennial shrub cultivated as an annual spice.",
        "distinguishingFeatures": "Dichotomously branching green stem, star-like white axillary flowers, pungent green/red conical glossy pods.",
        "confusablePlants": [
            {"name": "Bell Pepper / Capsicum (Capsicum annuum var. grossum)", "distinction": "Bell peppers produce large, blocky, non-pungent 3-4 lobed fruits with thick succulent walls, unlike slender pungent chilli pods."},
            {"name": "Tomato (Solanum lycopersicum)", "distinction": "Tomato has compound leaves with strong odor and reflexed yellow petals, while chilli has simple leaves and white flat-facing flowers."}
        ]
    },
    "potato": {
        "leafCharacteristics": "Odd-pinnately compound leaves with 3-4 pairs of ovate large leaflets interspersed with smaller secondary leaflets; green, slightly pubescent.",
        "stemCharacteristics": "Herbaceous, angular, winged green or purplish aerial stems; underground stolons swell at tips to produce tubers.",
        "flowerCharacteristics": "Terminal clusters of star-shaped flowers with white, pink, violet, or blue petals and prominent yellow central stamens.",
        "fruitSeedCharacteristics": "Small green toxic round berries (containing solanine) resembling small green cherry tomatoes; commercial propagation is via underground tubers with 'eyes' (buds).",
        "growthHabit": "Herbaceous, bushy annual with underground stem tubers.",
        "distinguishingFeatures": "Compound leaves with interspersed small leaflets, angular winged stem, underground starchy tubers with dormant buds.",
        "confusablePlants": [
            {"name": "Tomato (Solanum lycopersicum)", "distinction": "Potato leaves have distinctive secondary leaflets between primary leaflets and lack the strong pungent aroma of tomato foliage."},
            {"name": "Sweet Potato (Ipomoea batatas)", "distinction": "Sweet potato is a trailing Convolvulaceae vine with heart-shaped or lobed simple leaves and funnel-shaped morning glory flowers; its tubers are swollen roots."}
        ]
    },
    "onion": {
        "leafCharacteristics": "Hollow, cylindrical (fistular), tubular leaves with bluish-green waxy bloom; flattened on upper surface, arranged in two opposite ranks from stem plate.",
        "stemCharacteristics": "Compressed, disk-shaped underground basal stem plate from which fleshy concentric scale leaves and fibrous adventitious roots arise.",
        "flowerCharacteristics": "Dense spherical terminal umbel of hundreds of tiny greenish-white or purplish flowers atop a tall hollow flowering stalk (scape).",
        "fruitSeedCharacteristics": "Tunicate underground bulb composed of fleshy inner storage scales enclosed in papery brown, white, or red dry protective outer scales; small angular black seeds.",
        "growthHabit": "Biennial monocotyledonous herb cultivated as an annual bulb crop.",
        "distinguishingFeatures": "Hollow cylindrical waxy leaves, pungent allyl sulfide aroma when bruised, layered concentric bulb with basal plate.",
        "confusablePlants": [
            {"name": "Garlic (Allium sativum)", "distinction": "Garlic has solid, flat, ribbon-like leaves (not hollow cylindrical) and a compound bulb made of individual cloves."},
            {"name": "Leek (Allium ampeloprasum)", "distinction": "Leeks have flat solid V-shaped leaves and produce a long white cylindrical stalk rather than a rounded concentric bulb."}
        ]
    },
    "rose": {
        "leafCharacteristics": "Alternate, odd-pinnately compound leaves with 3-7 ovate, sharply serrated leaflets; prominent stipules adnate to the petiole base.",
        "stemCharacteristics": "Woody, multi-branched erect, arching, or climbing shrub armed with sharp curved or straight prickles (thorns).",
        "flowerCharacteristics": "Solitary or clustered terminal showy flowers with 5 to numerous overlapping petals (in cultivated doubles); highly fragrant; red, pink, yellow, white, or orange.",
        "fruitSeedCharacteristics": "Fleshy, berry-like red or orange hypanthium (rose hip) containing hairy achenes.",
        "growthHabit": "Woody, thorny, deciduous or semi-evergreen perennial flowering shrub.",
        "distinguishingFeatures": "Prickly woody canes, sharply serrated pinnate leaflets, adnate stipules, multi-petaled fragrant blossoms.",
        "confusablePlants": [
            {"name": "Bramble / Wild Blackberry (Rubus sp.)", "distinction": "Blackberry has palmate/trifoliolate leaves with white flowers and aggregate black fruits (blackberries), unlike true roses which form hips."}
        ]
    },
    "jasmine": {
        "leafCharacteristics": "Opposite or in whorls of three, simple or trifoliolate, ovate to elliptic, glossy dark green leaves with wavy margins and acute apex.",
        "stemCharacteristics": "Scandent, climbing or sprawling semi-woody perennial shrub with slender, green, angular stems.",
        "flowerCharacteristics": "Intensely fragrant white, star-like flowers in terminal cymes; tubular corolla with 5-9 spreading lobes; opening in evening.",
        "fruitSeedCharacteristics": "Small, globular, fleshy two-lobed berry turning purple-black when ripe (rarely seen in cultivated bushes).",
        "growthHabit": "Evergreen scrambling or climbing woody flowering shrub.",
        "distinguishingFeatures": "Intensely sweet evening fragrance, star-shaped pure white tubular flowers, glossy opposite leaves.",
        "confusablePlants": [
            {"name": "Night-blooming Jasmine / Raat ki Rani (Cestrum nocturnum)", "distinction": "Cestrum nocturnum has long narrow leaves, greenish-white tubular flowers with intoxicating nocturnal odor, and belongs to Solanaceae, not Oleaceae."},
            {"name": "Crepe Jasmine / Chandni (Tabernaemontana divaricata)", "distinction": "Chandni has milky white latex sap when cut and scentless or mildly scented windmill-shaped white petals."}
        ]
    },
    "neem": {
        "leafCharacteristics": "Alternate, odd-pinnately compound leaves (20-40 cm) with 20-30 crowded, curved, falcate (sickle-shaped), sharply serrated asymmetric leaflets; bitter taste.",
        "stemCharacteristics": "Stout, straight trunk with rough, dark grey-brown, deeply fissured bark; dense rounded crown; 15 - 25 m tall.",
        "flowerCharacteristics": "Small, white to pale cream, star-shaped, honey-scented flowers borne in drooping axillary panicles.",
        "fruitSeedCharacteristics": "Smooth, oblong or oval drupe (1.5-2 cm); green turning yellow when ripe, with sweetish pulp containing a hard stone with 1-2 oil-rich seeds.",
        "growthHabit": "Fast-growing, drought-hardy, deep-rooted perennial evergreen agro-forestry tree.",
        "distinguishingFeatures": "Distinctive sickle-shaped (falcate) serrated leaflets with unequal bases, intensely bitter taste in all tissues, sweet white flower panicles.",
        "confusablePlants": [
            {"name": "Chinaberry / Mahanimb / Bakayan (Melia azedarach)", "distinction": "Melia has bipinnate leaves (twice compound) with lilac/purple flowers and poisonous yellow berries that remain on tree in winter."},
            {"name": "Curry Leaf (Murraya koenigii)", "distinction": "Curry leaf is a small shrub with aromatic non-bitter leaves used in cooking, not a giant bitter shade tree."}
        ]
    },
    "guava": {
        "leafCharacteristics": "Opposite, simple, oblong to elliptical leaves with prominent sunken veins on upper surface and raised veins below; aromatic when crushed.",
        "stemCharacteristics": "Smooth, attractive copper-pink or greenish-brown bark that peels off in thin flakes/curls; quadrangular 4-angled young twigs.",
        "flowerCharacteristics": "Solitary or 2-3 clustered white flowers in leaf axils with 4-5 petals and numerous prominent white stamens (brush-like).",
        "fruitSeedCharacteristics": "Round, ovoid, or pear-shaped berry (5-10 cm) with persistent floral calyx at apex; green to yellow rind; white or pink sweet-tart pulp with hard seeds.",
        "growthHabit": "Shallow-rooted, multi-stemmed perennial evergreen fruit tree or large shrub.",
        "distinguishingFeatures": "Characteristic peeling copper bark revealing greenish trunk, 4-angled green twigs, prominent ribbed leaf venation, persistent calyx on fruit.",
        "confusablePlants": [
            {"name": "Jamun (Syzygium cumini)", "distinction": "Jamun has smooth dark grey bark that does not peel in copper flakes, glossy leaves without sunken ribbed veins, and deep purple elongated fruits."}
        ]
    },
    "sugarcane": {
        "leafCharacteristics": "Long, narrow, linear ribbon-like leaves (1 - 1.5 m) with sharp serrated margins and thick white prominent midrib.",
        "stemCharacteristics": "Tall, unbranched, solid, fibrous jointed culm (2 - 5 m tall, 2-5 cm thick) with prominent nodes, root rings, and lateral buds (eyes); stored sucrose.",
        "flowerCharacteristics": "Terminal, silvery, feathery arrow-like panicle (arrow) covered with long silky hairs; formed only under specific photoperiodic triggers.",
        "fruitSeedCharacteristics": "Small tiny caryopsis (fuzz); rarely used for planting as commercial propagation is 100% through vegetative stem cuttings (setts).",
        "growthHabit": "Tall, dense, clumping perennial C4 giant grass with massive fibrous root system.",
        "distinguishingFeatures": "Solid thick juicy sweet cane stalks with distinct nodes and buds, sharp serrated leaf margins with white midrib.",
        "confusablePlants": [
            {"name": "Sorghum / Sweet Sorghum (Sorghum bicolor)", "distinction": "Sorghum produces a dense terminal seed earhead and is hollow/softer stem, not a perennial giant solid cane clump."},
            {"name": "Wild Kans Grass (Saccharum spontaneum)", "distinction": "Kans grass has very thin, woody, pithy non-sweet canes with aggressive rhizomes and excessive silky arrows."}
        ]
    },
    "turmeric": {
        "leafCharacteristics": "Large, oblong-lanceolate, glossy dark green leaves (60-100 cm long) emerging in two ranks from a central pseudostem; long petiole with prominent parallel venation.",
        "stemCharacteristics": "Underground tuberous rhizome consisting of a central ovate bulb (mother rhizome) and cylindrical branching lateral fingers; bright orange-yellow inside.",
        "flowerCharacteristics": "Dense spike (10-15 cm) emerging between leaf sheaths with large green bracts at base and pink or white upper bracts (coma); pale yellow tubular flowers.",
        "fruitSeedCharacteristics": "Rarely produces viable seeds; vegetative propagation via mother and finger rhizomes.",
        "growthHabit": "Erect herbaceous perennial monocot with aromatic underground rhizomes, cultivated as an annual spice.",
        "distinguishingFeatures": "Deep orange-yellow aromatic rhizome with high curcumin, large paddle leaves, pink/green composite flower spike.",
        "confusablePlants": [
            {"name": "Ginger (Zingiber officinale)", "distinction": "Ginger has much narrower, shorter, grass-like lanceolate leaves (15-20cm) and pale yellow/fibrous rhizomes, unlike broad turmeric paddles."},
            {"name": "Wild Turmeric / Kasturi Manjal (Curcuma aromatica)", "distinction": "Kasturi manjal has fragrant camphoraceous rhizomes that are cream-yellow inside and is non-edible (used for cosmetic face packs)."}
        ]
    },
    "ginger": {
        "leafCharacteristics": "Alternate, linear-lanceolate, smooth grass-like leaves (15-25 cm long, 2-3 cm wide) tapering to a fine point, with sheathing bases.",
        "stemCharacteristics": "Erect, slender leafy aerial pseudostem (60 - 100 cm tall); underground thick, palmate, knotted, fibrous rhizome (hand) with pale buff skin and yellow flesh.",
        "flowerCharacteristics": "Rare in cultivation; conical spike on separate leafless flowering stem with green overlapping bracts and pale yellow flowers with purple-spotted lips.",
        "fruitSeedCharacteristics": "Propagated vegetatively using rhizome pieces (bits) with at least 1-2 viable buds.",
        "growthHabit": "Erect herbaceous perennial spice with aromatic underground rhizomes.",
        "distinguishingFeatures": "Narrow linear leaves on slender pseudostem, pungent spicy gingerol aroma in underground knotted rhizome hands.",
        "confusablePlants": [
            {"name": "Turmeric (Curcuma longa)", "distinction": "Turmeric leaves are 3-4 times broader with large distinct petioles, and rhizomes are bright orange-yellow, not buff-yellow."},
            {"name": "Galangal / Greater Galangal (Alpinia galanga)", "distinction": "Galangal has much taller robust stems (1.5-2m), larger leaves, and very hard, woody, pinkish-orange rhizomes with sharp medicinal taste."}
        ]
    },
    "parthenium": {
        "leafCharacteristics": "Deeply lobed, pinnatifid to bipinnatifid, alternate leaves resembling carrot leaves; covered in fine glandular hairs that secrete toxic parthenin sesquiterpene lactones.",
        "stemCharacteristics": "Erect, rigid, longitudinally grooved (striate), much-branched herbaceous stem; 50 - 150 cm tall.",
        "flowerCharacteristics": "Numerous small, white or creamy-white star-like composite heads (capitula) in terminal open panicles; 5 tiny ray florets per head.",
        "fruitSeedCharacteristics": "Tiny black flattened achenes (up to 25,000 per plant) with persistent floral scales, easily carried by wind and water.",
        "growthHabit": "Aggressive, invasive, fast-growing annual weed.",
        "distinguishingFeatures": "Deeply dissected carrot-like leaves, profusely branched stems with tiny white star flowers, causes severe dermatitis and allergy upon contact.",
        "confusablePlants": [
            {"name": "Carrot / Gajar (Daucus carota)", "distinction": "Cultivated carrot forms a thick edible orange root and large flat white umbels, while Parthenium produces scattered tiny star heads on grooved woody stems."}
        ]
    }
}

print("Existing enrichments loaded.")
