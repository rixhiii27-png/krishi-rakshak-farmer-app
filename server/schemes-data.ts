/**
 * KRISHI RAKSHAK - Verified Government Agriculture Schemes Registry
 * Official-source-first repository of Central and State Government agricultural programmes.
 * All entries are grounded exclusively in official Central/State ministry portals,
 * Gazette notifications, and ICAR/NABARD guidelines.
 */

export type SchemeJurisdiction = 'central' | 'state';

export type CanonicalCategory =
  | 'Financial Support'
  | 'Crop Insurance'
  | 'Equipment'
  | 'Irrigation'
  | 'Seeds/Input'
  | 'Credit'
  | 'Marketing'
  | 'Other';

export interface VerifiedScheme {
  // Required schema fields (as specified in specification)
  scheme_id: string;
  name: string;
  short_description: string;
  full_description: string;
  jurisdiction: SchemeJurisdiction;
  states: string[];
  department: string;
  category: CanonicalCategory;
  benefits: string;
  eligibility: string[];
  documents: string[];
  application_method: string;
  official_application_url: string;
  official_source_url: string;
  status: 'verified';
  last_verified: string;
  last_updated: string;

  // Compatibility & UI helper fields
  id: string;
  schemeName: string;
  officialShortName: string;
  purpose: string;
  level: SchemeJurisdiction;
  statesCovered: string[];
  eligibilityCriteria: string[];
  documentsRequired: string[];
  applicationUrl: string;
  officialSourceUrl: string;
  lastVerifiedDate: string;
  sourceStatus: 'verified';
  targetCrops: string[];
  categories: CanonicalCategory[];
  keywords?: string[];
  applicationProcess?: {
    mode: 'online' | 'offline' | 'both';
    portalName?: string;
    officialLink?: string;
    steps: string[];
  };
  helplineNumber?: string;
  financialAssistanceDetails?: {
    amountOrRate?: string;
    mode?: string;
  };
}

export const OFFICIAL_GOVERNMENT_SCHEMES: VerifiedScheme[] = [
  // 1. PM-KISAN (Central)
  {
    scheme_id: 'pm-kisan',
    id: 'pm-kisan',
    name: 'Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)',
    schemeName: 'Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)',
    officialShortName: 'PM-KISAN',
    short_description: 'Direct income support of ₹6,000 per year paid in three equal installments to landholding farmer families.',
    full_description: 'PM-KISAN provides direct income support of ₹6,000 per year in three equal installments of ₹2,000 every 4 months directly into the Aadhaar-seeded bank account of eligible landholding farmer families through Direct Benefit Transfer (DBT).',
    purpose: 'Provides direct income support to all landholding farmer families across India to meet agricultural and domestic needs.',
    jurisdiction: 'central',
    level: 'central',
    states: ['All India'],
    statesCovered: ['All India'],
    department: 'Department of Agriculture & Farmers Welfare, Ministry of Agriculture & Farmers Welfare, Govt of India',
    category: 'Financial Support',
    categories: ['Financial Support', 'Other'],
    benefits: '₹6,000 per year in three equal installments of ₹2,000 every four months via DBT directly into Aadhaar-seeded bank accounts.',
    eligibility: [
      'All landholding farmer families having cultivable land in their names.',
      'Aadhaar-seeded and NPCI-mapped bank account.',
      'Mandatory completion of Aadhaar e-KYC on PM-KISAN portal or via biometric CSC.',
      'Land records (RTC / Pahani / 7/12 / Khasra) updated in the respective state revenue portal.'
    ],
    eligibilityCriteria: [
      'All landholding farmer families having cultivable land in their names.',
      'Aadhaar-seeded and NPCI-mapped bank account.',
      'Mandatory completion of Aadhaar e-KYC on PM-KISAN portal or via biometric CSC.',
      'Land records (RTC / Pahani / 7/12 / Khasra) updated in the respective state revenue portal.'
    ],
    documents: [
      'Aadhaar Card of farmer head of family',
      'Updated Land Record Document (RTC / Pahani / 7-12 / Khasra)',
      'Aadhaar-seeded Bank Passbook with IFSC',
      'Active mobile number linked with Aadhaar'
    ],
    documentsRequired: [
      'Aadhaar Card of farmer head of family',
      'Updated Land Record Document (RTC / Pahani / 7-12 / Khasra)',
      'Aadhaar-seeded Bank Passbook with IFSC',
      'Active mobile number linked with Aadhaar'
    ],
    application_method: 'Online Portal & CSC Centers',
    applicationUrl: 'https://pmkisan.gov.in',
    official_application_url: 'https://pmkisan.gov.in',
    official_source_url: 'https://pmkisan.gov.in',
    officialSourceUrl: 'https://pmkisan.gov.in',
    status: 'verified',
    sourceStatus: 'verified',
    last_verified: '2026-08-20',
    lastVerifiedDate: '2026-08-20',
    last_updated: '2026-08-20',
    targetCrops: ['All Crops', 'Paddy', 'Wheat', 'Millets', 'Pulses', 'Oilseeds'],
    keywords: ['pm-kisan', 'pmkisan', 'kisan samman nidhi', 'income support', 'financial assistance', 'dbt', 'central', 'farmer support'],
    helplineNumber: '155261 / 1800-115-526',
    applicationProcess: {
      mode: 'both',
      portalName: 'PM-KISAN Portal',
      officialLink: 'https://pmkisan.gov.in',
      steps: [
        'Visit the official PM-KISAN portal (pmkisan.gov.in) or your nearest Common Service Centre (CSC).',
        'Click on "New Farmer Registration" under Farmers Corner.',
        'Authenticate with your Aadhaar number and mobile OTP.',
        'Enter land survey numbers and landholding area as per official state land records.',
        'Upload your land RTC / Pahani / 7-12 extract.',
        'Complete mandatory e-KYC using Face Auth on PM-KISAN app or fingerprint at CSC.'
      ]
    },
    financialAssistanceDetails: {
      amountOrRate: '₹6,000 / year',
      mode: 'Direct Benefit Transfer (DBT) in 3 tranches'
    }
  },

  // 2. PMFBY (Central)
  {
    scheme_id: 'pmfby',
    id: 'pmfby',
    name: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
    schemeName: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
    officialShortName: 'PMFBY',
    short_description: 'Comprehensive, low-premium crop insurance shielding farmers from sowing failure to post-harvest natural calamities.',
    full_description: 'PMFBY provides comprehensive crop insurance coverage against non-preventable natural risks (drought, flood, unseasonal rain, hailstorm, pest attack, and post-harvest damage) at highly subsidized farmer premium rates of only 1.5% for Rabi, 2.0% for Kharif, and 5.0% for commercial/horticultural crops.',
    purpose: 'Shields farmers against crop failure due to natural calamities, pests, and unseasonal weather with swift, satellite-backed claim settlements.',
    jurisdiction: 'central',
    level: 'central',
    states: ['All India'],
    statesCovered: ['All India'],
    department: 'Ministry of Agriculture & Farmers Welfare, Government of India & State Agriculture Departments',
    category: 'Crop Insurance',
    categories: ['Crop Insurance'],
    benefits: 'Subsidized farmer premium capped at 2% for Kharif food/oilseeds, 1.5% for Rabi crops, and 5% for commercial/horticultural crops. Remaining actuarial premium is subsidized 50:50 by Central and State Governments. Full sum insured payout on notified crop loss.',
    eligibility: [
      'All farmers growing officially notified crops in notified insurance unit areas.',
      'Both loanee farmers (holding KCC loans) and non-loanee farmers.',
      'Tenant farmers and sharecroppers with tenancy agreement / self-declaration as notified by State Government.'
    ],
    eligibilityCriteria: [
      'All farmers growing officially notified crops in notified insurance unit areas.',
      'Both loanee farmers (holding KCC loans) and non-loanee farmers.',
      'Tenant farmers and sharecroppers with tenancy agreement / self-declaration as notified by State Government.'
    ],
    documents: [
      'Aadhaar Card of applicant farmer',
      'Land Record Document (RTC / Pahani / 7-12 / Khasra)',
      'Bank Passbook showing Account Number & IFSC',
      'Crop Sowing Certificate / Self-Declaration of Sowing',
      'Tenancy agreement (if applicant is a tenant farmer)'
    ],
    documentsRequired: [
      'Aadhaar Card of applicant farmer',
      'Land Record Document (RTC / Pahani / 7-12 / Khasra)',
      'Bank Passbook showing Account Number & IFSC',
      'Crop Sowing Certificate / Self-Declaration of Sowing',
      'Tenancy agreement (if applicant is a tenant farmer)'
    ],
    application_method: 'National Crop Insurance Portal & Bank Branches',
    applicationUrl: 'https://pmfby.gov.in',
    official_application_url: 'https://pmfby.gov.in',
    official_source_url: 'https://pmfby.gov.in',
    officialSourceUrl: 'https://pmfby.gov.in',
    status: 'verified',
    sourceStatus: 'verified',
    last_verified: '2026-08-18',
    lastVerifiedDate: '2026-08-18',
    last_updated: '2026-08-18',
    targetCrops: ['All Crops', 'Paddy', 'Wheat', 'Maize', 'Cotton', 'Soybean', 'Groundnut', 'Tomato', 'Potato', 'Onion', 'Chilli', 'Sugarcane', 'Millets', 'Pulses'],
    keywords: ['pmfby', 'fasal bima', 'crop insurance', 'insurance', 'crop loss', 'flood damage', 'drought relief', 'farmer support'],
    helplineNumber: '14447 (National PMFBY Helpline)',
    applicationProcess: {
      mode: 'both',
      portalName: 'National Crop Insurance Portal',
      officialLink: 'https://pmfby.gov.in',
      steps: [
        'Visit pmfby.gov.in or apply at your local Bank branch, PACS, or CSC.',
        'Select State, Season (Kharif/Rabi), Year, and notified Crop.',
        'Enter land survey numbers and area sown.',
        'Pay the subsidized farmer share of premium (1.5% - 5%) before the seasonal cutoff deadline.',
        'Retain the policy acknowledgement receipt for claims and grievance redressal.'
      ]
    },
    financialAssistanceDetails: {
      amountOrRate: 'Full Sum Insured on Loss (Farmer pays only 1.5% - 5% premium)',
      mode: 'Direct Electronic Claim Settlement into Bank Account'
    }
  },

  // 3. PM-KUSUM (Central)
  {
    scheme_id: 'pm-kusum',
    id: 'pm-kusum',
    name: 'Pradhan Mantri Kisan Urja Suraksha evam Utthaan Mahabhiyan (PM-KUSUM)',
    schemeName: 'Pradhan Mantri Kisan Urja Suraksha evam Utthaan Mahabhiyan (PM-KUSUM)',
    officialShortName: 'PM-KUSUM',
    short_description: 'Up to 60% capital subsidy on standalone solar agriculture pumps (3 HP to 10 HP) and solarization of grid pump sets.',
    full_description: 'PM-KUSUM promotes solar energy adoption among farmers by subsidizing standalone solar water pumps (Component B) and solarizing existing grid-connected agricultural pumps (Component C). Farmers receive up to 60% subsidy (30% Central + 30% State), pay only 10% upfront, and finance 30% via bank loan.',
    purpose: 'Provides daylight, reliable irrigation without diesel or power bills by installing subsidized solar water pumps.',
    jurisdiction: 'central',
    level: 'central',
    states: ['All India'],
    statesCovered: ['All India'],
    department: 'Ministry of New and Renewable Energy (MNRE), Govt of India & State Renewable Agencies',
    category: 'Irrigation',
    categories: ['Irrigation', 'Equipment'],
    benefits: 'Up to 60% subsidy on standalone solar agriculture pumps (3 HP to 10 HP): 30% Central Financial Assistance (CFA) + 30% State subsidy. Farmer contributes only 10% upfront. Eliminates diesel and grid power bills.',
    eligibility: [
      'Individual farmers, farmer groups, Water User Associations (WUAs), and FPOs.',
      'Must own agricultural land requiring irrigation with an existing water source (borewell, open well, farm pond).',
      'For standalone pumps, site must not have an existing grid electric pump connection.'
    ],
    eligibilityCriteria: [
      'Individual farmers, farmer groups, Water User Associations (WUAs), and FPOs.',
      'Must own agricultural land requiring irrigation with an existing water source (borewell, open well, farm pond).',
      'For standalone pumps, site must not have an existing grid electric pump connection.'
    ],
    documents: [
      'Aadhaar Card of applicant farmer',
      'Land Record (RTC / Pahani / 7-12 / Jamabandi)',
      'Bank Account Passbook with IFSC',
      'Water Source Certificate / Declaration (Borewell / Well depth & discharge)',
      'No Objection Certificate (NoC) from Discom confirming no existing electric pump (for Component B)'
    ],
    documentsRequired: [
      'Aadhaar Card of applicant farmer',
      'Land Record (RTC / Pahani / 7-12 / Jamabandi)',
      'Bank Account Passbook with IFSC',
      'Water Source Certificate / Declaration (Borewell / Well depth & discharge)',
      'No Objection Certificate (NoC) from Discom confirming no existing electric pump (for Component B)'
    ],
    application_method: 'State Renewable Energy Agency Portal & pmkusum.mnre.gov.in',
    applicationUrl: 'https://pmkusum.mnre.gov.in',
    official_application_url: 'https://pmkusum.mnre.gov.in',
    official_source_url: 'https://mnre.gov.in/solar/schemes',
    officialSourceUrl: 'https://mnre.gov.in/solar/schemes',
    status: 'verified',
    sourceStatus: 'verified',
    last_verified: '2026-08-15',
    lastVerifiedDate: '2026-08-15',
    last_updated: '2026-08-15',
    targetCrops: ['All Crops', 'Vegetables', 'Fruits', 'Cotton', 'Sugarcane', 'Paddy'],
    keywords: ['pm-kusum', 'pmkusum', 'solar pump', 'solar irrigation', 'kusum', 'irrigation', 'equipment', 'renewable energy', 'karnataka'],
    helplineNumber: '1800-180-3333 / 011-24360707',
    applicationProcess: {
      mode: 'online',
      portalName: 'PM-KUSUM / State Renewable Agency Portal',
      officialLink: 'https://pmkusum.mnre.gov.in',
      steps: [
        'Apply online on your State Renewable Energy Portal (e.g. KREDL in Karnataka) or pmkusum.mnre.gov.in.',
        'Select Component B (Standalone Solar Pump) and pump rating (3, 5, 7.5, or 10 HP).',
        'Upload land records, water source certificate, and bank details.',
        'Pay the beneficiary share (approx 10%) through the official treasury payment gateway.',
        'Field inspection by nodal engineers is conducted followed by solar pump installation by empanelled vendors.'
      ]
    },
    financialAssistanceDetails: {
      amountOrRate: 'Up to 60% Subsidy (30% Central + 30% State)',
      mode: 'Capital Subsidy credited directly to equipment vendor'
    }
  },

  // 4. Kisan Credit Card (KCC) (Central)
  {
    scheme_id: 'kisan-credit-card',
    id: 'kisan-credit-card',
    name: 'Kisan Credit Card (KCC) Scheme with Modified Interest Subvention (MISS)',
    schemeName: 'Kisan Credit Card (KCC) Scheme with Modified Interest Subvention (MISS)',
    officialShortName: 'KCC Loan Scheme',
    short_description: 'Concessional crop loans up to ₹3 lakh at an effective annual interest rate of only 4% upon prompt repayment.',
    full_description: 'Kisan Credit Card provides farmers with timely, flexible institutional credit for crop cultivation, post-harvest expenses, and animal husbandry. Under the Modified Interest Subvention Scheme (MISS), loans up to ₹3 lakh are granted at a base interest rate of 7%, with an additional 3% Prompt Repayment Incentive (PRI), bringing the effective interest rate down to just 4% per annum.',
    purpose: 'Provides institutional short-term credit to eliminate farmer dependence on informal money lenders.',
    jurisdiction: 'central',
    level: 'central',
    states: ['All India'],
    statesCovered: ['All India'],
    department: 'Department of Agriculture & Farmers Welfare, Ministry of Finance, RBI & NABARD',
    category: 'Credit',
    categories: ['Credit', 'Financial Support'],
    benefits: 'Short-term agricultural crop loans up to ₹3,00,000 at effective 4% interest per annum (7% base rate minus 3% prompt repayment subvention). Collateral-free limit up to ₹1.6 lakh (expandable to ₹2 lakh). Flexible revolving cash credit valid for 5 years with annual review.',
    eligibility: [
      'All owner cultivators, tenant farmers, oral lessees, and sharecroppers.',
      'Self-Help Groups (SHGs) and Joint Liability Groups (JLGs) of farmers.',
      'Farmers engaged in animal husbandry, dairy, poultry, and fisheries.'
    ],
    eligibilityCriteria: [
      'All owner cultivators, tenant farmers, oral lessees, and sharecroppers.',
      'Self-Help Groups (SHGs) and Joint Liability Groups (JLGs) of farmers.',
      'Farmers engaged in animal husbandry, dairy, poultry, and fisheries.'
    ],
    documents: [
      'Duly filled 1-page simplified KCC Application Form',
      'Aadhaar Card and PAN Card of applicant',
      'Land Record Document (RTC / Pahani / 7-12 / Khasra) showing cropping pattern',
      'Two passport-sized photographs'
    ],
    documentsRequired: [
      'Duly filled 1-page simplified KCC Application Form',
      'Aadhaar Card and PAN Card of applicant',
      'Land Record Document (RTC / Pahani / 7-12 / Khasra) showing cropping pattern',
      'Two passport-sized photographs'
    ],
    application_method: 'Bank Branches & Jansamarth Portal',
    applicationUrl: 'https://agricoop.nic.in',
    official_application_url: 'https://www.jansamarth.in',
    official_source_url: 'https://agricoop.nic.in',
    officialSourceUrl: 'https://agricoop.nic.in',
    status: 'verified',
    sourceStatus: 'verified',
    last_verified: '2026-08-19',
    lastVerifiedDate: '2026-08-19',
    last_updated: '2026-08-19',
    targetCrops: ['All Crops', 'Paddy', 'Wheat', 'Cotton', 'Sugarcane', 'Maize', 'Vegetables', 'Fruits', 'Pulses'],
    keywords: ['kcc', 'kisan credit card', 'crop loan', 'credit', 'interest subvention', '4% loan', 'bank loan', 'farmer credit', 'karnataka'],
    helplineNumber: '1800-115-526 / 155261',
    applicationProcess: {
      mode: 'both',
      portalName: 'JanSamarth Portal & Commercial Banks',
      officialLink: 'https://www.jansamarth.in',
      steps: [
        'Apply online at jansamarth.in under Agri Loan or visit your nearest Bank branch / PACS.',
        'Submit the simplified one-page KCC application form.',
        'Provide land record (RTC/Pahani) and Aadhaar.',
        'Bank sanctions credit limit based on scale of finance within 14 working days.',
        'Receive Rupay KCC debit card for ATM and POS transactions.'
      ]
    },
    financialAssistanceDetails: {
      amountOrRate: 'Loans up to ₹3 Lakh at 4% effective interest p.a.',
      mode: 'Revolving Cash Credit facility'
    }
  },

  // 5. Soil Health Card Scheme (Central)
  {
    scheme_id: 'soil-health-card',
    id: 'soil-health-card',
    name: 'Soil Health Card (SHC) Scheme',
    schemeName: 'Soil Health Card (SHC) Scheme',
    officialShortName: 'Soil Health Card',
    short_description: 'Free biennial soil testing and customized crop-wise fertilizer recommendations for 12 essential nutrients.',
    full_description: 'Soil Health Card scheme provides every farmer with a free biennial assessment of their field soil health across 12 parameters: Macro nutrients (N, P, K), Secondary nutrient (S), Micro nutrients (Zn, Fe, Cu, Mn, Bo), and Physical parameters (pH, EC, OC). Includes customized fertilizer and soil amendment advisories.',
    purpose: 'Promotes balanced, scientific nutrient application, cuts input costs, and restores natural soil fertility.',
    jurisdiction: 'central',
    level: 'central',
    states: ['All India'],
    statesCovered: ['All India'],
    department: 'Department of Agriculture & Farmers Welfare, Ministry of Agriculture & Farmers Welfare, Govt of India',
    category: 'Seeds/Input',
    categories: ['Seeds/Input', 'Other'],
    benefits: '100% free laboratory soil testing every 2 years. Card provides exact dosage recommendations for urea, DAP, MOP, micronutrients, and organic manure tailored to target crop yields, saving ₹2,000-₹4,000 per acre in excessive fertilizer costs.',
    eligibility: [
      'All farmers cultivating agricultural land in India.',
      'Soil samples are collected across grid coordinates by designated village soil testing personnel.'
    ],
    eligibilityCriteria: [
      'All farmers cultivating agricultural land in India.',
      'Soil samples are collected across grid coordinates by designated village soil testing personnel.'
    ],
    documents: [
      'Aadhaar Card of farmer',
      'Survey Number and Land details (RTC / Pahani / 7-12)'
    ],
    documentsRequired: [
      'Aadhaar Card of farmer',
      'Survey Number and Land details (RTC / Pahani / 7-12)'
    ],
    application_method: 'Raitha Samparka Kendra / Krishi Vigyan Kendra & Online Portal',
    applicationUrl: 'https://soilhealth.dac.gov.in',
    official_application_url: 'https://soilhealth.dac.gov.in',
    official_source_url: 'https://soilhealth.dac.gov.in',
    officialSourceUrl: 'https://soilhealth.dac.gov.in',
    status: 'verified',
    sourceStatus: 'verified',
    last_verified: '2026-08-16',
    lastVerifiedDate: '2026-08-16',
    last_updated: '2026-08-16',
    targetCrops: ['All Crops', 'Paddy', 'Wheat', 'Maize', 'Sugarcane', 'Cotton', 'Vegetables', 'Pulses'],
    keywords: ['soil health card', 'soil test', 'soil health', 'fertilizer recommendation', 'inputs', 'seeds/input', 'micronutrients', 'karnataka'],
    helplineNumber: '011-23382012',
    applicationProcess: {
      mode: 'both',
      portalName: 'National Soil Health Portal',
      officialLink: 'https://soilhealth.dac.gov.in',
      steps: [
        'Visit your local Raitha Samparka Kendra (RSK) or Krishi Vigyan Kendra (KVK).',
        'Request soil sample collection from your plot (taken after crop harvest).',
        'State testing lab analyzes the 12 nutrient parameters.',
        'Download your printed Soil Health Card on soilhealth.dac.gov.in by entering your state, district, and survey number.'
      ]
    },
    financialAssistanceDetails: {
      amountOrRate: '100% Free Testing & Advisory',
      mode: 'Government laboratory service'
    }
  },

  // 6. Paramparagat Krishi Vikas Yojana (PKVY) (Central)
  {
    scheme_id: 'pkvy-organic',
    id: 'pkvy-organic',
    name: 'Paramparagat Krishi Vikas Yojana (PKVY) / National Mission on Natural Farming',
    schemeName: 'Paramparagat Krishi Vikas Yojana (PKVY) / National Mission on Natural Farming',
    officialShortName: 'PKVY Organic Farming',
    short_description: '₹50,000 per hectare financial support for organic farming clusters, biological inputs, and PGS certification.',
    full_description: 'PKVY promotes chemical-free, organic and natural farming through cluster approaches. Farmers receive ₹50,000 per hectare over 3 years, of which ₹31,000/ha is directly transferred via DBT for organic seeds, bio-fertilizers, bio-pesticides, and vermicompost, alongside free PGS-India organic certification.',
    purpose: 'Promotes sustainable, eco-friendly organic farming clusters and connects farmers directly to organic premium markets.',
    jurisdiction: 'central',
    level: 'central',
    states: ['All India'],
    statesCovered: ['All India'],
    department: 'Department of Agriculture & Farmers Welfare, Ministry of Agriculture & Farmers Welfare, Govt of India',
    category: 'Other',
    categories: ['Other', 'Seeds/Input', 'Financial Support'],
    benefits: '₹50,000 per hectare over 3 years: ₹31,000/ha via DBT for purchasing organic inputs (bio-fertilizers, bio-pesticides, neem cake, cow-dung formulations), and ₹19,000/ha for training, PGS certification, and packaging/marketing.',
    eligibility: [
      'Farmers willing to practice organic / natural farming in clusters of 20 hectares (approx 50 farmers).',
      'Individual farmers cultivating traditional crops without chemical pesticides.'
    ],
    eligibilityCriteria: [
      'Farmers willing to practice organic / natural farming in clusters of 20 hectares (approx 50 farmers).',
      'Individual farmers cultivating traditional crops without chemical pesticides.'
    ],
    documents: [
      'Aadhaar Card of participating farmer',
      'Land RTC / Pahani / 7-12 showing plot area',
      'Bank Passbook for direct subsidy transfer',
      'Cluster Group Formation Resolution'
    ],
    documentsRequired: [
      'Aadhaar Card of participating farmer',
      'Land RTC / Pahani / 7-12 showing plot area',
      'Bank Passbook for direct subsidy transfer',
      'Cluster Group Formation Resolution'
    ],
    application_method: 'Raitha Samparka Kendra / Block Agri Office & PGS-India Portal',
    applicationUrl: 'https://pgsindia-ncof.gov.in',
    official_application_url: 'https://pgsindia-ncof.gov.in',
    official_source_url: 'https://agricoop.nic.in',
    officialSourceUrl: 'https://agricoop.nic.in',
    status: 'verified',
    sourceStatus: 'verified',
    last_verified: '2026-08-14',
    lastVerifiedDate: '2026-08-14',
    last_updated: '2026-08-14',
    targetCrops: ['All Crops', 'Millets', 'Spices', 'Vegetables', 'Pulses', 'Oilseeds', 'Paddy'],
    keywords: ['pkvy', 'organic farming', 'natural farming', 'bio-fertilizer', 'pgs certification', 'seeds/input', 'other', 'karnataka'],
    helplineNumber: '0120-2764906',
    applicationProcess: {
      mode: 'offline',
      portalName: 'PGS-India Portal & District Agriculture Office',
      officialLink: 'https://pgsindia-ncof.gov.in',
      steps: [
        'Form or join a local organic farming cluster of 20-50 farmers with local Agriculture Officers.',
        'Register your cluster on the PGS-India portal (pgsindia-ncof.gov.in).',
        'Receive financial grant for organic inputs in 3 annual milestones via DBT.',
        'Complete organic inspection and receive official Green / Organic PGS certificate.'
      ]
    },
    financialAssistanceDetails: {
      amountOrRate: '₹50,000 / hectare over 3 years',
      mode: 'DBT for inputs + cluster certification grant'
    }
  },

  // 7. SMAM (Sub-Mission on Agricultural Mechanization) (Central)
  {
    scheme_id: 'smam-mechanization',
    id: 'smam-mechanization',
    name: 'Sub-Mission on Agricultural Mechanization (SMAM / DBT Farm Machinery)',
    schemeName: 'Sub-Mission on Agricultural Mechanization (SMAM / DBT Farm Machinery)',
    officialShortName: 'SMAM Farm Machinery',
    short_description: '40% to 50% subsidy on purchase of tractors, power tillers, rotavators, drone sprayers, and combine harvesters.',
    full_description: 'SMAM provides financial assistance to farmers for purchasing modern agricultural machinery, power tillers, tractor attachments, laser levelers, drone sprayers, and for establishing Custom Hiring Centres (CHCs) to mechanize small and marginal farm holdings.',
    purpose: 'Reduces manual labor drudgery, speeds up farm operations, and makes modern farm machinery affordable.',
    jurisdiction: 'central',
    level: 'central',
    states: ['All India'],
    statesCovered: ['All India'],
    department: 'Mechanization & Technology Division, Ministry of Agriculture & Farmers Welfare, Govt of India',
    category: 'Equipment',
    categories: ['Equipment'],
    benefits: '40% to 50% capital subsidy on tractors, power tillers, rotavators, seed drills, multi-crop threshers, and agricultural drones. SC/ST and women farmers receive higher subsidy up to 50%. Up to 80% subsidy for setting up Custom Hiring Centres (CHCs).',
    eligibility: [
      'All individual farmers owning agricultural land in India.',
      'Priority given to small and marginal farmers, SC/ST, and women farmers.',
      'Applicant must not have availed subsidy for the same category machine in the past 5-7 years.'
    ],
    eligibilityCriteria: [
      'All individual farmers owning agricultural land in India.',
      'Priority given to small and marginal farmers, SC/ST, and women farmers.',
      'Applicant must not have availed subsidy for the same category machine in the past 5-7 years.'
    ],
    documents: [
      'Aadhaar Card of farmer',
      'Land Record (RTC / Pahani / 7-12 / Khasra)',
      'Bank Passbook copy with IFSC',
      'Quotation / Proforma Invoice from authorized empanelled dealer',
      'Caste Certificate (for SC/ST farmers claiming higher subsidy)'
    ],
    documentsRequired: [
      'Aadhaar Card of farmer',
      'Land Record (RTC / Pahani / 7-12 / Khasra)',
      'Bank Passbook copy with IFSC',
      'Quotation / Proforma Invoice from authorized empanelled dealer',
      'Caste Certificate (for SC/ST farmers claiming higher subsidy)'
    ],
    application_method: 'National Agri Machinery DBT Portal (agrimachinery.nic.in)',
    applicationUrl: 'https://agrimachinery.nic.in',
    official_application_url: 'https://agrimachinery.nic.in',
    official_source_url: 'https://agrimachinery.nic.in',
    officialSourceUrl: 'https://agrimachinery.nic.in',
    status: 'verified',
    sourceStatus: 'verified',
    last_verified: '2026-08-17',
    lastVerifiedDate: '2026-08-17',
    last_updated: '2026-08-17',
    targetCrops: ['All Crops', 'Paddy', 'Wheat', 'Sugarcane', 'Cotton', 'Maize', 'Soybean'],
    keywords: ['smam', 'machinery subsidy', 'tractor subsidy', 'equipment', 'power tiller', 'drone sprayer', 'rotavator', 'karnataka'],
    helplineNumber: '011-23382012',
    applicationProcess: {
      mode: 'online',
      portalName: 'National Agri Machinery DBT Portal',
      officialLink: 'https://agrimachinery.nic.in',
      steps: [
        'Register on agrimachinery.nic.in with Aadhaar and state land registration.',
        'Select the machinery category (e.g. Tractor, Power Tiller, Rotavator, Drone).',
        'Upload dealer proforma quotation and land RTC.',
        'Receive online administrative sanction / lottery approval from Department.',
        'Purchase machine from empanelled dealer; physical verification is conducted and subsidy is transferred via DBT.'
      ]
    },
    financialAssistanceDetails: {
      amountOrRate: '40% - 50% Capital Subsidy (up to ₹5 Lakh on high-end machines)',
      mode: 'Direct Benefit Transfer into Bank Account after physical verification'
    }
  },

  // 8. Agriculture Infrastructure Fund (AIF) (Central)
  {
    scheme_id: 'agri-infra-fund',
    id: 'agri-infra-fund',
    name: 'Agriculture Infrastructure Fund (AIF)',
    schemeName: 'Agriculture Infrastructure Fund (AIF)',
    officialShortName: 'AIF Infra Loans',
    short_description: 'Medium-long term debt financing for post-harvest management infrastructure with 3% interest subvention.',
    full_description: 'AIF provides medium-to-long term debt financing facility for investment in viable projects for post-harvest management infrastructure (cold stores, modern warehouses, sorting/grading units, packhouses) with 3% per annum interest subvention up to ₹2 crore loan limit.',
    purpose: 'Enables farmers, FPOs, and agri-entrepreneurs to build cold storages, warehouses, and processing units to prevent distress sales.',
    jurisdiction: 'central',
    level: 'central',
    states: ['All India'],
    statesCovered: ['All India'],
    department: 'Department of Agriculture & Farmers Welfare, Ministry of Agriculture & Farmers Welfare, Govt of India',
    category: 'Marketing',
    categories: ['Marketing', 'Credit', 'Equipment'],
    benefits: '3% per annum interest subvention on bank loans up to ₹2 Crore for a maximum of 7 years. Credit guarantee coverage under CGTMSE for loans up to ₹2 Crore (fees paid by Government).',
    eligibility: [
      'Farmers, Farmer Producer Organizations (FPOs), PACS, Agri-entrepreneurs, and Startups.',
      'Must have agricultural land or long-term lease for post-harvest project.'
    ],
    eligibilityCriteria: [
      'Farmers, Farmer Producer Organizations (FPOs), PACS, Agri-entrepreneurs, and Startups.',
      'Must have agricultural land or long-term lease for post-harvest project.'
    ],
    documents: [
      'Aadhaar / PAN Card of applicant/promoter',
      'Land Title Deed / Registered Lease Agreement',
      'Detailed Project Report (DPR) with cost estimates',
      'Bank account statement for the past 6 months'
    ],
    documentsRequired: [
      'Aadhaar / PAN Card of applicant/promoter',
      'Land Title Deed / Registered Lease Agreement',
      'Detailed Project Report (DPR) with cost estimates',
      'Bank account statement for the past 6 months'
    ],
    application_method: 'Dedicated AIF Online Portal',
    applicationUrl: 'https://agriinfra.dac.gov.in',
    official_application_url: 'https://agriinfra.dac.gov.in',
    official_source_url: 'https://agriinfra.dac.gov.in/Home/Guidelines',
    officialSourceUrl: 'https://agriinfra.dac.gov.in/Home/Guidelines',
    status: 'verified',
    sourceStatus: 'verified',
    last_verified: '2026-08-11',
    lastVerifiedDate: '2026-08-11',
    last_updated: '2026-08-11',
    targetCrops: ['All Crops', 'Fruits', 'Vegetables', 'Grains', 'Pulses', 'Oilseeds', 'Spices'],
    keywords: ['aif', 'agri infra fund', 'cold storage', 'warehouse', 'marketing', 'post harvest', 'credit', 'interest subvention', 'karnataka'],
    helplineNumber: '011-23382012',
    applicationProcess: {
      mode: 'online',
      portalName: 'National AIF Portal',
      officialLink: 'https://agriinfra.dac.gov.in',
      steps: [
        'Register as Beneficiary on agriinfra.dac.gov.in.',
        'Submit the online project application with proposed infrastructure specifications.',
        'Select preferred lending bank and branch.',
        'Application is evaluated by PMU and sanctioned by lending bank within 30-45 days.'
      ]
    },
    financialAssistanceDetails: {
      amountOrRate: '3% Interest Subvention on Loans up to ₹2 Crore',
      mode: 'Interest Subvention credited directly to loan account'
    }
  },

  // 9. PMKSY - Per Drop More Crop (Central)
  {
    scheme_id: 'pmksy-pdmc',
    id: 'pmksy-pdmc',
    name: 'Pradhan Mantri Krishi Sinchayee Yojana - Per Drop More Crop (PDMC)',
    schemeName: 'Pradhan Mantri Krishi Sinchayee Yojana - Per Drop More Crop (PDMC)',
    officialShortName: 'PMKSY Micro Irrigation',
    short_description: '45% to 55% Central subsidy on Drip and Sprinkler micro-irrigation systems for water conservation.',
    full_description: 'PMKSY - Per Drop More Crop focuses on enhancing water use efficiency at the farm level through micro-irrigation technologies (Drip and Sprinkler systems). Small and marginal farmers receive 55% subsidy while other farmers receive 45% subsidy, topped up further by state governments.',
    purpose: 'Maximizes water efficiency, boosts crop yields by 30-40%, and reduces weed growth through precision micro-irrigation.',
    jurisdiction: 'central',
    level: 'central',
    states: ['All India'],
    statesCovered: ['All India'],
    department: 'Department of Agriculture & Farmers Welfare, Ministry of Agriculture & Farmers Welfare, Govt of India',
    category: 'Irrigation',
    categories: ['Irrigation', 'Equipment'],
    benefits: '55% financial assistance for small and marginal farmers; 45% for other farmers on Drip and Sprinkler irrigation installation. Cuts water usage by 40-50% and fertilizer leaching by 30%.',
    eligibility: [
      'All landholding farmers having an assured water source (borewell, open well, farm pond).',
      'Small and marginal farmers receive top priority.'
    ],
    eligibilityCriteria: [
      'All landholding farmers having an assured water source (borewell, open well, farm pond).',
      'Small and marginal farmers receive top priority.'
    ],
    documents: [
      'Aadhaar Card of farmer',
      'Land Record (RTC / Pahani / 7-12 / Khasra)',
      'Water and Power source certificate / electricity bill',
      'Bank Passbook copy with IFSC',
      'Field Sketch / Map showing irrigation layout'
    ],
    documentsRequired: [
      'Aadhaar Card of farmer',
      'Land Record (RTC / Pahani / 7-12 / Khasra)',
      'Water and Power source certificate / electricity bill',
      'Bank Passbook copy with IFSC',
      'Field Sketch / Map showing irrigation layout'
    ],
    application_method: 'State Horticulture / Agriculture Department Portal',
    applicationUrl: 'https://pmksy.gov.in',
    official_application_url: 'https://pmksy.gov.in',
    official_source_url: 'https://pmksy.gov.in',
    officialSourceUrl: 'https://pmksy.gov.in',
    status: 'verified',
    sourceStatus: 'verified',
    last_verified: '2026-08-16',
    lastVerifiedDate: '2026-08-16',
    last_updated: '2026-08-16',
    targetCrops: ['All Crops', 'Vegetables', 'Fruits', 'Sugarcane', 'Cotton', 'Maize', 'Paddy', 'Pulses'],
    keywords: ['pmksy', 'per drop more crop', 'drip irrigation', 'sprinkler', 'irrigation', 'water conservation', 'karnataka'],
    helplineNumber: '011-23382012',
    applicationProcess: {
      mode: 'both',
      portalName: 'PMKSY / State Horticulture Portal',
      officialLink: 'https://pmksy.gov.in',
      steps: [
        'Apply on state horticulture portal (e.g. Karnataka Horticulture Department) or visit RSK.',
        'Submit field map and land RTC.',
        'Empanelled micro-irrigation company conducts farm survey and design layout.',
        'Beneficiary pays non-subsidized share; installation completed with warranty.'
      ]
    },
    financialAssistanceDetails: {
      amountOrRate: '45% to 55% Capital Subsidy (up to 90% in Karnataka with state top-up)',
      mode: 'Direct vendor credit + beneficiary DBT'
    }
  },

  // 10. e-NAM (National Agriculture Market) (Central)
  {
    scheme_id: 'enam-trading',
    id: 'enam-trading',
    name: 'National Agriculture Market (e-NAM) Pan-India Electronic Trading Portal',
    schemeName: 'National Agriculture Market (e-NAM) Pan-India Electronic Trading Portal',
    officialShortName: 'e-NAM Trading',
    short_description: 'Pan-India electronic trading portal integrating APMC mandis to get competitive prices with transparent online bidding.',
    full_description: 'e-NAM is a pan-India electronic trading portal that networks existing APMC mandis to create a unified national market for agricultural commodities. Promotes genuine price discovery based on actual quality assaying, with online payment directly to farmer bank accounts.',
    purpose: 'Removes middlemen commissions, enables competitive transparent auction bids, and guarantees same-day digital payments.',
    jurisdiction: 'central',
    level: 'central',
    states: ['All India'],
    statesCovered: ['All India'],
    department: 'Small Farmers Agribusiness Consortium (SFAC), Ministry of Agriculture & Farmers Welfare, Govt of India',
    category: 'Marketing',
    categories: ['Marketing'],
    benefits: 'Zero registration fee for farmers. Access to buyers across all connected mandis in India. Real-time online bidding, electronic weighing, and direct electronic settlement into farmer bank accounts.',
    eligibility: [
      'Any farmer bringing agricultural produce to an e-NAM integrated APMC market yard.'
    ],
    eligibilityCriteria: [
      'Any farmer bringing agricultural produce to an e-NAM integrated APMC market yard.'
    ],
    documents: [
      'Aadhaar Card of farmer',
      'Bank Passbook with Account Number & IFSC',
      'Mobile Number linked to bank account'
    ],
    documentsRequired: [
      'Aadhaar Card of farmer',
      'Bank Passbook with Account Number & IFSC',
      'Mobile Number linked to bank account'
    ],
    application_method: 'e-NAM Mobile App & APMC Mandi Registration Counter',
    applicationUrl: 'https://enam.gov.in',
    official_application_url: 'https://enam.gov.in',
    official_source_url: 'https://enam.gov.in',
    officialSourceUrl: 'https://enam.gov.in',
    status: 'verified',
    sourceStatus: 'verified',
    last_verified: '2026-08-12',
    lastVerifiedDate: '2026-08-12',
    last_updated: '2026-08-12',
    targetCrops: ['All Crops', 'Paddy', 'Wheat', 'Cotton', 'Maize', 'Soybean', 'Chilli', 'Onion', 'Tomato', 'Pulses'],
    keywords: ['enam', 'e-nam', 'apmc mandi', 'mandi price', 'marketing', 'online bidding', 'fair price', 'karnataka'],
    helplineNumber: '1800-270-0224',
    applicationProcess: {
      mode: 'both',
      portalName: 'e-NAM Official Portal & App',
      officialLink: 'https://enam.gov.in',
      steps: [
        'Register for free on enam.gov.in or download the e-NAM Farmer Mobile App.',
        'Bring harvest produce to the nearest e-NAM APMC mandi gate.',
        'Produce sample is assayed for quality grading; lot is uploaded for live online auction.',
        'Accept the highest transparent electronic bid and receive funds via DBT.'
      ]
    },
    financialAssistanceDetails: {
      amountOrRate: 'Zero Fee & Free Quality Assaying',
      mode: 'Same-day Direct Bank Transfer of produce sale proceeds'
    }
  },

  // 11. National Beekeeping and Honey Mission (NBHM) (Central)
  {
    scheme_id: 'nbhm-beekeeping',
    id: 'nbhm-beekeeping',
    name: 'National Beekeeping and Honey Mission (NBHM)',
    schemeName: 'National Beekeeping and Honey Mission (NBHM)',
    officialShortName: 'NBHM Beekeeping',
    short_description: 'Up to 80% subsidy for scientific beekeeping, honey bee colonies, hives, and honey extraction equipment.',
    full_description: 'NBHM promotes scientific beekeeping to achieve the Sweet Revolution, providing up to 80% financial assistance for purchasing bee colonies, bee hives, honey extractors, and setting up honey testing and processing units.',
    purpose: 'Supplements farmer income and boosts crop yields by 20-30% through enhanced natural pollination.',
    jurisdiction: 'central',
    level: 'central',
    states: ['All India'],
    statesCovered: ['All India'],
    department: 'National Bee Board (NBB), Ministry of Agriculture & Farmers Welfare, Govt of India',
    category: 'Other',
    categories: ['Other', 'Equipment', 'Financial Support'],
    benefits: 'Up to 80% financial assistance for purchase of honeybee colonies, hives, supers, and harvesting tools. Also provides free training through KVKs.',
    eligibility: [
      'Individual farmers, beekeepers, SHGs, and cooperatives.',
      'Should undergo a basic 7-day scientific beekeeping training.'
    ],
    eligibilityCriteria: [
      'Individual farmers, beekeepers, SHGs, and cooperatives.',
      'Should undergo a basic 7-day scientific beekeeping training.'
    ],
    documents: [
      'Aadhaar Card of applicant',
      'Training completion certificate from KVK / NBB',
      'Bank Passbook with IFSC'
    ],
    documentsRequired: [
      'Aadhaar Card of applicant',
      'Training completion certificate from KVK / NBB',
      'Bank Passbook with IFSC'
    ],
    application_method: 'National Bee Board Portal (nbhm.gov.in)',
    applicationUrl: 'https://nbhm.gov.in',
    official_application_url: 'https://nbhm.gov.in',
    official_source_url: 'https://nbhm.gov.in',
    officialSourceUrl: 'https://nbhm.gov.in',
    status: 'verified',
    sourceStatus: 'verified',
    last_verified: '2026-08-10',
    lastVerifiedDate: '2026-08-10',
    last_updated: '2026-08-10',
    targetCrops: ['Mustard', 'Sunflower', 'Fruits', 'Vegetables', 'Pulses'],
    keywords: ['nbhm', 'beekeeping', 'honey mission', 'equipment', 'other', 'honey', 'pollination', 'karnataka'],
    helplineNumber: '011-23382012',
    applicationProcess: {
      mode: 'online',
      portalName: 'National Bee Board Portal',
      officialLink: 'https://nbhm.gov.in',
      steps: [
        'Complete beekeeping training at your local Krishi Vigyan Kendra.',
        'Register on Madhukranti / nbhm.gov.in.',
        'Submit project proposal for bee colonies and extraction equipment.',
        'Subsidy is sanctioned and credited upon physical verification of apiary.'
      ]
    },
    financialAssistanceDetails: {
      amountOrRate: 'Up to 80% Subsidy on Beehives & Equipment',
      mode: 'DBT after apiary verification'
    }
  },

  // 12. Raitha Siri Scheme (Karnataka State)
  {
    scheme_id: 'raitha-siri-ka',
    id: 'raitha-siri-ka',
    name: 'Raitha Siri Scheme (Millet Cultivation Incentive)',
    schemeName: 'Raitha Siri Scheme (Millet Cultivation Incentive)',
    officialShortName: 'Raitha Siri',
    short_description: '₹10,000 per hectare direct cash incentive for farmers cultivating minor millets in Karnataka.',
    full_description: 'Raitha Siri is a flagship Karnataka government scheme that provides financial assistance of ₹10,000 per hectare (up to 2 hectares / ₹20,000 per farmer) directly credited into the Aadhaar-linked bank account of farmers cultivating minor millets (Ragi, Jowar, Bajra, Foxtail, Little, Kodo millet) verified through the Karnataka seasonal crop survey.',
    purpose: 'Encourages millet production in dry and rainfed areas of Karnataka to improve farmer incomes and nutritional security.',
    jurisdiction: 'state',
    level: 'state',
    states: ['Karnataka'],
    statesCovered: ['Karnataka'],
    department: 'Department of Agriculture, Government of Karnataka',
    category: 'Financial Support',
    categories: ['Financial Support', 'Seeds/Input', 'Other'],
    benefits: 'Direct financial assistance of ₹10,000 per hectare (maximum ₹20,000 for 2 hectares) transferred directly into the farmer’s Aadhaar-linked bank account via Karnataka DBT (FRUITS portal) after crop survey verification.',
    eligibility: [
      'Farmers holding agricultural land in Karnataka cultivating notified minor millets.',
      'Crop cultivation must be verified and recorded in the Karnataka Seasonal Crop Survey (e-Kshana / Bhoomi).',
      'Applicant must possess a valid 10-digit FRUITS ID in Karnataka.'
    ],
    eligibilityCriteria: [
      'Farmers holding agricultural land in Karnataka cultivating notified minor millets.',
      'Crop cultivation must be verified and recorded in the Karnataka Seasonal Crop Survey (e-Kshana / Bhoomi).',
      'Applicant must possess a valid 10-digit FRUITS ID in Karnataka.'
    ],
    documents: [
      'Karnataka FRUITS ID (FID - 10 digits)',
      'Aadhaar Card of farmer',
      'Bhoomi RTC / Pahani with survey number',
      'Crop Survey Record registered in Karnataka Crop Survey App',
      'Aadhaar-seeded Bank Passbook'
    ],
    documentsRequired: [
      'Karnataka FRUITS ID (FID - 10 digits)',
      'Aadhaar Card of farmer',
      'Bhoomi RTC / Pahani with survey number',
      'Crop Survey Record registered in Karnataka Crop Survey App',
      'Aadhaar-seeded Bank Passbook'
    ],
    application_method: 'Karnataka FRUITS Portal & Raitha Samparka Kendra (RSK)',
    applicationUrl: 'https://fruits.karnataka.gov.in',
    official_application_url: 'https://fruits.karnataka.gov.in',
    official_source_url: 'https://raitamitra.karnataka.gov.in',
    officialSourceUrl: 'https://raitamitra.karnataka.gov.in',
    status: 'verified',
    sourceStatus: 'verified',
    last_verified: '2026-08-19',
    lastVerifiedDate: '2026-08-19',
    last_updated: '2026-08-19',
    targetCrops: ['Ragi (Finger Millet)', 'Millets', 'Jowar (Sorghum)', 'Bajra (Pearl Millet)', 'Foxtail Millet', 'Little Millet', 'Kodo Millet'],
    keywords: ['raitha siri', 'karnataka', 'millet incentive', 'ragi', 'financial support', 'fruits id', 'dbt', 'seeds/input', 'other'],
    helplineNumber: '1800-425-3553 / 080-22212804',
    applicationProcess: {
      mode: 'both',
      portalName: 'Karnataka FRUITS Portal',
      officialLink: 'https://fruits.karnataka.gov.in',
      steps: [
        'Ensure your land records and Aadhaar are linked in FRUITS (fruits.karnataka.gov.in).',
        'Record millet sowing in the Karnataka Farmer Crop Survey Mobile App.',
        'Village Agriculture Officer completes GPS plot verification.',
        'Incentive of ₹10,000/ha is directly credited via state treasury DBT.'
      ]
    },
    financialAssistanceDetails: {
      amountOrRate: '₹10,000 / hectare (Max ₹20,000 per farmer)',
      mode: 'Karnataka State Treasury DBT via FRUITS'
    }
  },

  // 13. Krishi Bhagya Scheme (Karnataka State)
  {
    scheme_id: 'krishi-bhagya-ka',
    id: 'krishi-bhagya-ka',
    name: 'Krishi Bhagya Scheme (Dryland Water Harvesting & Farm Ponds)',
    schemeName: 'Krishi Bhagya Scheme (Dryland Water Harvesting & Farm Ponds)',
    officialShortName: 'Krishi Bhagya',
    short_description: '80% to 90% subsidy for construction of farm ponds (Krishi Honda), polythene lining, diesel/solar pumps, and shade net.',
    full_description: 'Krishi Bhagya is Karnataka’s signature rainfed farming programme providing comprehensive in-situ rainwater harvesting packages: Farm ponds (Krishi Honda), polythene lining to prevent seepage, diesel/solar pump sets to lift water, micro-irrigation systems, and shade-net houses to protect high-value crops.',
    purpose: 'Guarantees protective life-saving irrigation for rainfed crops during dry spells and droughts in Karnataka.',
    jurisdiction: 'state',
    level: 'state',
    states: ['Karnataka'],
    statesCovered: ['Karnataka'],
    department: 'Department of Agriculture, Government of Karnataka',
    category: 'Irrigation',
    categories: ['Irrigation', 'Equipment'],
    benefits: '80% subsidy for General category farmers and 90% subsidy for SC/ST farmers on digging farm ponds, polythene lining, diesel/solar pumpsets, and shade-net structures. Prevents total crop loss during drought.',
    eligibility: [
      'Farmers possessing dry / rainfed agricultural land in notified drought-prone taluks of Karnataka.',
      'Must have registered land RTC and FRUITS ID.'
    ],
    eligibilityCriteria: [
      'Farmers possessing dry / rainfed agricultural land in notified drought-prone taluks of Karnataka.',
      'Must have registered land RTC and FRUITS ID.'
    ],
    documents: [
      'FRUITS ID (FID)',
      'Aadhaar Card of farmer',
      'Bhoomi RTC (Pahani)',
      'Caste Certificate (for 90% subsidy for SC/ST)',
      'Bank Passbook copy with IFSC'
    ],
    documentsRequired: [
      'FRUITS ID (FID)',
      'Aadhaar Card of farmer',
      'Bhoomi RTC (Pahani)',
      'Caste Certificate (for 90% subsidy for SC/ST)',
      'Bank Passbook copy with IFSC'
    ],
    application_method: 'Raitha Samparka Kendra (RSK) & Raita Mitra Portal',
    applicationUrl: 'https://raitamitra.karnataka.gov.in',
    official_application_url: 'https://raitamitra.karnataka.gov.in',
    official_source_url: 'https://raitamitra.karnataka.gov.in',
    officialSourceUrl: 'https://raitamitra.karnataka.gov.in',
    status: 'verified',
    sourceStatus: 'verified',
    last_verified: '2026-08-18',
    lastVerifiedDate: '2026-08-18',
    last_updated: '2026-08-18',
    targetCrops: ['All Crops', 'Ragi', 'Millets', 'Groundnut', 'Maize', 'Vegetables', 'Pulses'],
    keywords: ['krishi bhagya', 'krishi honda', 'farm pond', 'karnataka', 'irrigation', 'equipment', 'drought relief', 'polythene lining'],
    helplineNumber: '1800-425-3553 / 080-22212804',
    applicationProcess: {
      mode: 'offline',
      portalName: 'Raitha Samparka Kendra / Raita Mitra',
      officialLink: 'https://raitamitra.karnataka.gov.in',
      steps: [
        'Visit your local Raitha Samparka Kendra (RSK) in Karnataka.',
        'Submit application with FRUITS ID and RTC.',
        'Assistant Agriculture Officer inspects plot and marks pond dimensions.',
        'Construction and lining are completed; subsidy is disbursed via DBT.'
      ]
    },
    financialAssistanceDetails: {
      amountOrRate: '80% - 90% Capital Subsidy on Farm Ponds & Pumpsets',
      mode: 'Direct Benefit Transfer'
    }
  },

  // 14. Ganga Kalyana Scheme (Karnataka State)
  {
    scheme_id: 'ganga-kalyana-ka',
    id: 'ganga-kalyana-ka',
    name: 'Ganga Kalyana Yojana (Free Borewell & Energization)',
    schemeName: 'Ganga Kalyana Yojana (Free Borewell & Energization)',
    officialShortName: 'Ganga Kalyana',
    short_description: 'Complete 100% grant up to ₹3.5 lakh for individual borewell drilling, pumpset, and electricity connection for SC/ST/OBC farmers.',
    full_description: 'Ganga Kalyana Scheme provides individual and community irrigation borewells with pumpsets, electrification, and pipeline laying to small and marginal farmers belonging to SC, ST, and Backward Classes (OBC) in Karnataka with dry agricultural land.',
    purpose: 'Transforms un-irrigated drylands of disadvantaged farmers into fertile, multi-crop irrigated farms.',
    jurisdiction: 'state',
    level: 'state',
    states: ['Karnataka'],
    statesCovered: ['Karnataka'],
    department: 'Social Welfare & Backward Classes Development Corporation, Government of Karnataka',
    category: 'Irrigation',
    categories: ['Irrigation'],
    benefits: 'Complete financial grant up to ₹3,50,000 per individual borewell (drilling, casing pipe, submersible pump, and ESCOM power connection). Community irrigation grants up to ₹7,50,000 for cluster dry plots. Farmer pays zero costs.',
    eligibility: [
      'Small and marginal farmers of Karnataka belonging to SC, ST, or notified Backward Classes (Categories 1, 2A, 2B, 3A, 3B).',
      'Annual family income must not exceed ₹1,50,000 in rural areas.',
      'Must own between 1.20 acres and 5 acres of dry agricultural land without existing functional borewell.'
    ],
    eligibilityCriteria: [
      'Small and marginal farmers of Karnataka belonging to SC, ST, or notified Backward Classes (Categories 1, 2A, 2B, 3A, 3B).',
      'Annual family income must not exceed ₹1,50,000 in rural areas.',
      'Must own between 1.20 acres and 5 acres of dry agricultural land without existing functional borewell.'
    ],
    documents: [
      'Aadhaar Card of farmer',
      'Caste & Income Certificate (issued by Tahsildar with RD-number)',
      'Bhoomi RTC (Pahani) showing dry land ownership',
      'Small/Marginal Farmer Certificate',
      'FRUITS ID Card'
    ],
    documentsRequired: [
      'Aadhaar Card of farmer',
      'Caste & Income Certificate (issued by Tahsildar with RD-number)',
      'Bhoomi RTC (Pahani) showing dry land ownership',
      'Small/Marginal Farmer Certificate',
      'FRUITS ID Card'
    ],
    application_method: 'Karnataka Seva Sindhu Portal (sevasindhu.karnataka.gov.in)',
    applicationUrl: 'https://sevasindhu.karnataka.gov.in',
    official_application_url: 'https://sevasindhu.karnataka.gov.in',
    official_source_url: 'https://adcl.karnataka.gov.in',
    officialSourceUrl: 'https://adcl.karnataka.gov.in',
    status: 'verified',
    sourceStatus: 'verified',
    last_verified: '2026-08-17',
    lastVerifiedDate: '2026-08-17',
    last_updated: '2026-08-17',
    targetCrops: ['All Crops', 'Ragi', 'Paddy', 'Vegetables', 'Maize', 'Groundnut', 'Pulses'],
    keywords: ['ganga kalyana', 'borewell scheme', 'free borewell', 'karnataka', 'irrigation', 'sc/st subsidy', 'obc irrigation'],
    helplineNumber: '080-22261789',
    applicationProcess: {
      mode: 'online',
      portalName: 'Karnataka Seva Sindhu Portal',
      officialLink: 'https://sevasindhu.karnataka.gov.in',
      steps: [
        'Apply online on sevasindhu.karnataka.gov.in during the annual notification window.',
        'Select the appropriate Corporation (Dr. B.R. Ambedkar, D. Devaraj Urs, or KMDC).',
        'Upload Caste/Income certificate and Bhoomi RTC.',
        'Taluk committee selects beneficiaries followed by government-funded hydrogeologist survey, drilling, and electrification.'
      ]
    },
    financialAssistanceDetails: {
      amountOrRate: '100% Free Grant up to ₹3,50,000 per individual borewell',
      mode: 'Full turnkey execution by State Development Corporation'
    }
  },

  // 15. Karnataka Micro Irrigation Top-Up Scheme (Karnataka State)
  {
    scheme_id: 'ka-micro-irrigation',
    id: 'ka-micro-irrigation',
    name: 'Karnataka Micro Irrigation Subsidy Scheme (Top-up to PMKSY)',
    schemeName: 'Karnataka Micro Irrigation Subsidy Scheme (Top-up to PMKSY)',
    officialShortName: 'Karnataka Micro Irrigation',
    short_description: 'Up to 90% subsidy for SC/ST and 45%-90% for small/marginal farmers installing Drip and Sprinkler systems in Karnataka.',
    full_description: 'Karnataka State provides a generous state top-up subsidy over Central PMKSY, giving up to 90% subsidy for SC/ST farmers and up to 45% - 90% subsidy for general small/marginal farmers installing Drip and Sprinkler irrigation systems for horticulture and agriculture crops.',
    purpose: 'Enables high water efficiency and round-the-year horticulture crop cultivation across Karnataka.',
    jurisdiction: 'state',
    level: 'state',
    states: ['Karnataka'],
    statesCovered: ['Karnataka'],
    department: 'Department of Horticulture & Agriculture, Government of Karnataka',
    category: 'Irrigation',
    categories: ['Irrigation', 'Equipment'],
    benefits: '90% subsidy for SC/ST farmers (up to 5 acres); 45% to 90% subsidy for small and marginal general farmers on drip and sprinkler sets. Farmer pays only remaining 10% share.',
    eligibility: [
      'Farmers holding agricultural/horticultural land in Karnataka with functional borewell or water source.',
      'Must possess FRUITS ID and Bhoomi RTC.'
    ],
    eligibilityCriteria: [
      'Farmers holding agricultural/horticultural land in Karnataka with functional borewell or water source.',
      'Must possess FRUITS ID and Bhoomi RTC.'
    ],
    documents: [
      'FRUITS ID (FID)',
      'Aadhaar Card of farmer',
      'Bhoomi RTC (Pahani)',
      'Water Source & Power Certificate',
      'Caste Certificate (for 90% SC/ST subsidy)'
    ],
    documentsRequired: [
      'FRUITS ID (FID)',
      'Aadhaar Card of farmer',
      'Bhoomi RTC (Pahani)',
      'Water Source & Power Certificate',
      'Caste Certificate (for 90% SC/ST subsidy)'
    ],
    application_method: 'Karnataka Horticulture Portal & Senior Assistant Director of Horticulture (SADH)',
    applicationUrl: 'https://horticulturedir.karnataka.gov.in',
    official_application_url: 'https://horticulturedir.karnataka.gov.in',
    official_source_url: 'https://horticulturedir.karnataka.gov.in',
    officialSourceUrl: 'https://horticulturedir.karnataka.gov.in',
    status: 'verified',
    sourceStatus: 'verified',
    last_verified: '2026-08-16',
    lastVerifiedDate: '2026-08-16',
    last_updated: '2026-08-16',
    targetCrops: ['Arecanut', 'Coconut', 'Vegetables', 'Fruits', 'Tomato', 'Sugarcane', 'Chilli', 'Flowers'],
    keywords: ['micro irrigation', 'karnataka drip', 'sprinkler subsidy', 'karnataka', 'irrigation', 'equipment', 'horticulture'],
    helplineNumber: '080-26571925',
    applicationProcess: {
      mode: 'both',
      portalName: 'Karnataka Horticulture Portal',
      officialLink: 'https://horticulturedir.karnataka.gov.in',
      steps: [
        'Apply online or visit your taluk SADH (Horticulture) office.',
        'Submit FRUITS ID and survey plot details.',
        'Field survey by empanelled micro-irrigation engineers.',
        'Farmer deposits 10% share; equipment installed and inspected.'
      ]
    },
    financialAssistanceDetails: {
      amountOrRate: 'Up to 90% Subsidy (Farmer pays only 10%)',
      mode: 'Direct vendor payment'
    }
  },

  // 16. Krishi Yantra Dhare (Karnataka State)
  {
    scheme_id: 'krishi-yantra-dhare-ka',
    id: 'krishi-yantra-dhare-ka',
    name: 'Krishi Yantra Dhare (Custom Hiring and Service Centres - CHSC)',
    schemeName: 'Krishi Yantra Dhare (Custom Hiring and Service Centres - CHSC)',
    officialShortName: 'Krishi Yantra Dhare',
    short_description: 'Subsidized farm machinery rental (tractors, power tillers, harvesters, rotavators) at 30% to 50% below market rates.',
    full_description: 'Krishi Yantra Dhare establishes hobli-level farm machinery service centres throughout Karnataka. Small and marginal farmers can hire modern tractors, tillers, paddy transplanters, laser levelers, and combine harvesters at officially fixed, highly subsidized rental rates.',
    purpose: 'Makes high-cost farm machinery accessible to small and marginal farmers without heavy capital investment.',
    jurisdiction: 'state',
    level: 'state',
    states: ['Karnataka'],
    statesCovered: ['Karnataka'],
    department: 'Department of Agriculture, Government of Karnataka',
    category: 'Equipment',
    categories: ['Equipment'],
    benefits: 'Machinery rental charges are 30% to 50% lower than open market rates. Available on hourly booking basis through local Raitha Samparka Kendras.',
    eligibility: [
      'All farmers cultivating land in Karnataka. Small and marginal farmers receive priority booking.'
    ],
    eligibilityCriteria: [
      'All farmers cultivating land in Karnataka. Small and marginal farmers receive priority booking.'
    ],
    documents: [
      'FRUITS ID or Aadhaar Card',
      'Bhoomi RTC (Pahani) for booking verification'
    ],
    documentsRequired: [
      'FRUITS ID or Aadhaar Card',
      'Bhoomi RTC (Pahani) for booking verification'
    ],
    application_method: 'Raitha Samparka Kendra / Hobli CHSC Centre',
    applicationUrl: 'https://raitamitra.karnataka.gov.in',
    official_application_url: 'https://raitamitra.karnataka.gov.in',
    official_source_url: 'https://raitamitra.karnataka.gov.in',
    officialSourceUrl: 'https://raitamitra.karnataka.gov.in',
    status: 'verified',
    sourceStatus: 'verified',
    last_verified: '2026-08-15',
    lastVerifiedDate: '2026-08-15',
    last_updated: '2026-08-15',
    targetCrops: ['All Crops', 'Paddy', 'Wheat', 'Sugarcane', 'Cotton', 'Maize'],
    keywords: ['krishi yantra dhare', 'custom hiring', 'tractor rental', 'equipment', 'karnataka', 'machinery hire', 'chsc'],
    helplineNumber: '1800-425-3553 / 080-22212804',
    applicationProcess: {
      mode: 'offline',
      portalName: 'Raitha Samparka Kendra / Local CHSC Centre',
      officialLink: 'https://raitamitra.karnataka.gov.in',
      steps: [
        'Visit your nearest hobli Krishi Yantra Dhare centre or Raitha Samparka Kendra.',
        'Choose desired equipment and required hours/days.',
        'Book the machine at the officially regulated subsidized rate.'
      ]
    },
    financialAssistanceDetails: {
      amountOrRate: '30% - 50% Rental Subsidy vs Market Rates',
      mode: 'Discounted hourly rental service'
    }
  },

  // 17. Karnataka Raitha Vidya Nidhi (Karnataka State)
  {
    scheme_id: 'raitha-vidya-nidhi-ka',
    id: 'raitha-vidya-nidhi-ka',
    name: 'Karnataka Raitha Vidya Nidhi (Scholarship for Farmer Children)',
    schemeName: 'Karnataka Raitha Vidya Nidhi (Scholarship for Farmer Children)',
    officialShortName: 'Raitha Vidya Nidhi',
    short_description: 'Annual scholarship of ₹2,000 to ₹11,000 credited via DBT to children of Karnataka farmers pursuing higher education.',
    full_description: 'Raitha Vidya Nidhi is an education scholarship scheme by the Government of Karnataka for children of farmers. Provides annual financial assistance ranging from ₹2,000 for high school/PUC up to ₹11,000 for post-graduation and professional courses (MBBS, BE, Agri BSc) deposited directly via DBT.',
    purpose: 'Encourages higher education among children of farming households in Karnataka and relieves educational financial pressure.',
    jurisdiction: 'state',
    level: 'state',
    states: ['Karnataka'],
    statesCovered: ['Karnataka'],
    department: 'Department of Agriculture, Government of Karnataka',
    category: 'Financial Support',
    categories: ['Financial Support', 'Other'],
    benefits: 'Annual scholarship of ₹2,000 to ₹11,000 credited directly into the student’s Aadhaar-seeded bank account via Karnataka State Scholarship Portal (SSP).',
    eligibility: [
      'Children of farmers registered with a valid FRUITS ID in Karnataka.',
      'Student must be enrolled in PUC, ITI, Diploma, Degree, PG, or Professional courses in Karnataka.'
    ],
    eligibilityCriteria: [
      'Children of farmers registered with a valid FRUITS ID in Karnataka.',
      'Student must be enrolled in PUC, ITI, Diploma, Degree, PG, or Professional courses in Karnataka.'
    ],
    documents: [
      'Parent’s FRUITS ID (FID)',
      'Student Aadhaar Card',
      'College Admission Fee Receipt / Bonafide Certificate',
      'Student Aadhaar-seeded Bank Passbook'
    ],
    documentsRequired: [
      'Parent’s FRUITS ID (FID)',
      'Student Aadhaar Card',
      'College Admission Fee Receipt / Bonafide Certificate',
      'Student Aadhaar-seeded Bank Passbook'
    ],
    application_method: 'Karnataka State Scholarship Portal (ssp.postmatric.karnataka.gov.in)',
    applicationUrl: 'https://ssp.postmatric.karnataka.gov.in',
    official_application_url: 'https://ssp.postmatric.karnataka.gov.in',
    official_source_url: 'https://fruits.karnataka.gov.in',
    officialSourceUrl: 'https://fruits.karnataka.gov.in',
    status: 'verified',
    sourceStatus: 'verified',
    last_verified: '2026-08-19',
    lastVerifiedDate: '2026-08-19',
    last_updated: '2026-08-19',
    targetCrops: ['All Crops'],
    keywords: ['raitha vidya nidhi', 'scholarship', 'farmer children', 'karnataka', 'financial support', 'fruits id', 'ssp portal', 'other'],
    helplineNumber: '1902 / 080-22212804',
    applicationProcess: {
      mode: 'online',
      portalName: 'Karnataka State Scholarship Portal (SSP)',
      officialLink: 'https://ssp.postmatric.karnataka.gov.in',
      steps: [
        'Apply on ssp.postmatric.karnataka.gov.in using student Aadhaar and parent FRUITS ID.',
        'Enter college registration number.',
        'Application is verified electronically through e-Attestation and disbursed via DBT.'
      ]
    },
    financialAssistanceDetails: {
      amountOrRate: '₹2,000 to ₹11,000 / year',
      mode: 'DBT directly into student’s bank account'
    }
  },

  // 18. Pashu Bhagya Scheme (Karnataka State)
  {
    scheme_id: 'pashu-bhagya-ka',
    id: 'pashu-bhagya-ka',
    name: 'Pashu Bhagya Scheme (Livestock & Dairy Farming Assistance)',
    schemeName: 'Pashu Bhagya Scheme (Livestock & Dairy Farming Assistance)',
    officialShortName: 'Pashu Bhagya',
    short_description: 'Subsidized institutional bank loans with 33% to 50% capital subsidy for cow/buffalo dairy, sheep, goat, and pig rearing.',
    full_description: 'Pashu Bhagya provides subsidized credit through commercial and cooperative banks for dairy cattle (cows, buffaloes), sheep, goat, and piggery rearing. Beneficiaries receive a 33% capital subsidy (General) or 50% capital subsidy (SC/ST), alongside interest subsidy for prompt repayment.',
    purpose: 'Provides year-round secondary income and drought resilience to farmers through livestock farming.',
    jurisdiction: 'state',
    level: 'state',
    states: ['Karnataka'],
    statesCovered: ['Karnataka'],
    department: 'Department of Animal Husbandry and Veterinary Services, Government of Karnataka',
    category: 'Credit',
    categories: ['Credit', 'Financial Support'],
    benefits: '33% subsidy for General category and 50% subsidy for SC/ST on bank loans up to ₹1,20,000 for cattle/dairy units and sheep/goat rearing. Short-term loans up to ₹50,000 provided at 0% interest.',
    eligibility: [
      'Small and marginal farmers, agricultural laborers in Karnataka.',
      'Preference given to women and SC/ST farmers.'
    ],
    eligibilityCriteria: [
      'Small and marginal farmers, agricultural laborers in Karnataka.',
      'Preference given to women and SC/ST farmers.'
    ],
    documents: [
      'Aadhaar Card of farmer',
      'FRUITS ID or RTC copy / Landless certificate',
      'Caste Certificate (for 50% SC/ST subsidy)',
      'Bank Passbook copy with IFSC'
    ],
    documentsRequired: [
      'Aadhaar Card of farmer',
      'FRUITS ID or RTC copy / Landless certificate',
      'Caste Certificate (for 50% SC/ST subsidy)',
      'Bank Passbook copy with IFSC'
    ],
    application_method: 'Veterinary Hospital / AHVS Taluk Office',
    applicationUrl: 'https://ahvs.karnataka.gov.in',
    official_application_url: 'https://ahvs.karnataka.gov.in',
    official_source_url: 'https://ahvs.karnataka.gov.in',
    officialSourceUrl: 'https://ahvs.karnataka.gov.in',
    status: 'verified',
    sourceStatus: 'verified',
    last_verified: '2026-08-15',
    lastVerifiedDate: '2026-08-15',
    last_updated: '2026-08-15',
    targetCrops: ['Fodder', 'All Crops'],
    keywords: ['pashu bhagya', 'dairy subsidy', 'cow loan', 'livestock', 'credit', 'financial support', 'karnataka', 'animal husbandry'],
    helplineNumber: '080-22864981',
    applicationProcess: {
      mode: 'offline',
      portalName: 'Department of Animal Husbandry & Veterinary Services',
      officialLink: 'https://ahvs.karnataka.gov.in',
      steps: [
        'Visit your local government Veterinary Dispensary / Hospital in Karnataka.',
        'Submit the Pashu Bhagya application with Aadhaar and bank details.',
        'Taluk committee approves proposal and forwards it to the financing bank branch.',
        'Bank releases loan with upfront subsidy credited by the department.'
      ]
    },
    financialAssistanceDetails: {
      amountOrRate: '33% to 50% Capital Subsidy + 0% Interest on Short-term Loans',
      mode: 'Bank loan subsidy credit'
    }
  },

  // 19. Bhoochethana Micronutrient Support (Karnataka State)
  {
    scheme_id: 'bhoochethana-ka',
    id: 'bhoochethana-ka',
    name: 'Bhoochethana Soil Enrichment & Micronutrient Support Scheme',
    schemeName: 'Bhoochethana Soil Enrichment & Micronutrient Support Scheme',
    officialShortName: 'Bhoochethana Scheme',
    short_description: '50% subsidy on essential soil micronutrients (Gypsum, Zinc Sulphate, Borax) distributed via Raitha Samparka Kendras.',
    full_description: 'Bhoochethana is an acclaimed joint initiative of the Karnataka Department of Agriculture and ICRISAT that addresses widespread zinc, boron, and sulfur soil deficiencies across rainfed lands in Karnataka. Provides 50% subsidy on high-grade soil amendments and micronutrients.',
    purpose: 'Boosts dryland crop productivity by 20% to 35% by correcting micro-nutrient and secondary nutrient soil deficiencies.',
    jurisdiction: 'state',
    level: 'state',
    states: ['Karnataka'],
    statesCovered: ['Karnataka'],
    department: 'Department of Agriculture, Government of Karnataka',
    category: 'Seeds/Input',
    categories: ['Seeds/Input'],
    benefits: '50% direct subsidy on Gypsum, Zinc Sulphate, and Borax purchased through Raitha Samparka Kendras in Karnataka. Enhances crop root depth and drought resilience.',
    eligibility: [
      'Farmers cultivating land in Karnataka with active FRUITS ID or Bhoomi RTC.'
    ],
    eligibilityCriteria: [
      'Farmers cultivating land in Karnataka with active FRUITS ID or Bhoomi RTC.'
    ],
    documents: [
      'FRUITS ID or Aadhaar Card',
      'Bhoomi RTC (Pahani)'
    ],
    documentsRequired: [
      'FRUITS ID or Aadhaar Card',
      'Bhoomi RTC (Pahani)'
    ],
    application_method: 'Raitha Samparka Kendra (RSK) Counter',
    applicationUrl: 'https://raitamitra.karnataka.gov.in',
    official_application_url: 'https://raitamitra.karnataka.gov.in',
    official_source_url: 'https://raitamitra.karnataka.gov.in',
    officialSourceUrl: 'https://raitamitra.karnataka.gov.in',
    status: 'verified',
    sourceStatus: 'verified',
    last_verified: '2026-08-16',
    lastVerifiedDate: '2026-08-16',
    last_updated: '2026-08-16',
    targetCrops: ['Ragi', 'Groundnut', 'Maize', 'Paddy', 'Pulses', 'Sunflower', 'Cotton'],
    keywords: ['bhoochethana', 'micronutrient subsidy', 'zinc sulphate', 'gypsum', 'seeds/input', 'karnataka', 'soil fertility'],
    helplineNumber: '1800-425-3553',
    applicationProcess: {
      mode: 'offline',
      portalName: 'Raitha Samparka Kendra (RSK)',
      officialLink: 'https://raitamitra.karnataka.gov.in',
      steps: [
        'Visit your village Raitha Samparka Kendra (RSK) with your FRUITS ID or RTC.',
        'Select required micronutrients based on your Soil Health Card advisory.',
        'Purchase inputs at 50% subsidized price directly at the RSK counter.'
      ]
    },
    financialAssistanceDetails: {
      amountOrRate: '50% Direct Counter Subsidy on Micronutrients',
      mode: 'Subsidized point-of-sale input delivery'
    }
  },

  // 20. Namo Shetkari (Maharashtra State)
  {
    scheme_id: 'namo-shetkari-mh',
    id: 'namo-shetkari-mh',
    name: 'Namo Shetkari Mahasanman Nidhi Yojana (NSMNY)',
    schemeName: 'Namo Shetkari Mahasanman Nidhi Yojana (NSMNY)',
    officialShortName: 'Namo Shetkari',
    short_description: 'Supplementary direct cash assistance of ₹6,000 per year paid via DBT to verified farmers in Maharashtra.',
    full_description: 'Namo Shetkari Mahasanman Nidhi Yojana provides an additional ₹6,000 per year to farmers in Maharashtra over and above the central PM-KISAN benefit (total ₹12,000 per year) transferred in three tranches via DBT.',
    purpose: 'Provides supplemental direct income support to farming households in Maharashtra.',
    jurisdiction: 'state',
    level: 'state',
    states: ['Maharashtra'],
    statesCovered: ['Maharashtra'],
    department: 'Department of Agriculture, Government of Maharashtra',
    category: 'Financial Support',
    categories: ['Financial Support'],
    benefits: '₹6,000 per year in three installments of ₹2,000 directly deposited into Aadhaar-linked bank accounts.',
    eligibility: [
      'All landholding farmers in Maharashtra verified as PM-KISAN beneficiaries.'
    ],
    eligibilityCriteria: [
      'All landholding farmers in Maharashtra verified as PM-KISAN beneficiaries.'
    ],
    documents: [
      'Aadhaar Card',
      'Maharashtra 7/12 & 8-A land extract',
      'PM-KISAN Registration ID',
      'Aadhaar-seeded Bank Passbook'
    ],
    documentsRequired: [
      'Aadhaar Card',
      'Maharashtra 7/12 & 8-A land extract',
      'PM-KISAN Registration ID',
      'Aadhaar-seeded Bank Passbook'
    ],
    application_method: 'MahaDBT Portal (mahadbt.maharashtra.gov.in)',
    applicationUrl: 'https://mahadbt.maharashtra.gov.in',
    official_application_url: 'https://mahadbt.maharashtra.gov.in',
    official_source_url: 'https://krishi.maharashtra.gov.in',
    officialSourceUrl: 'https://krishi.maharashtra.gov.in',
    status: 'verified',
    sourceStatus: 'verified',
    last_verified: '2026-08-19',
    lastVerifiedDate: '2026-08-19',
    last_updated: '2026-08-19',
    targetCrops: ['All Crops', 'Cotton', 'Soybean', 'Sugarcane', 'Onion'],
    keywords: ['namo shetkari', 'maharashtra', 'financial support', 'pm-kisan topup', 'dbt'],
    helplineNumber: '020-25537554',
    applicationProcess: {
      mode: 'online',
      portalName: 'MahaDBT Portal',
      officialLink: 'https://mahadbt.maharashtra.gov.in',
      steps: [
        'Automatic enrollment for verified PM-KISAN landholders on MahaDBT.',
        'Check status and bank seeding on mahadbt.maharashtra.gov.in.'
      ]
    },
    financialAssistanceDetails: {
      amountOrRate: '₹6,000 / year',
      mode: 'DBT directly into bank account'
    }
  },

  // 21. YSR Rythu Bharosa (Andhra Pradesh State)
  {
    scheme_id: 'rythu-bharosa-ap',
    id: 'rythu-bharosa-ap',
    name: 'YSR Rythu Bharosa - PM KISAN (Andhra Pradesh)',
    schemeName: 'YSR Rythu Bharosa - PM KISAN (Andhra Pradesh)',
    officialShortName: 'YSR Rythu Bharosa',
    short_description: '₹13,500 per year per farmer family, crucially extending benefits to landless tenant farmers (CCRC).',
    full_description: 'YSR Rythu Bharosa provides ₹13,500 per annum to farming families in Andhra Pradesh (₹7,500 State + ₹6,000 PM-KISAN), notably extending coverage to landless SC/ST/BC/Minority tenant farmers holding CCRC cards.',
    purpose: 'Provides input and livelihood support to landowning and tenant farmers across Andhra Pradesh.',
    jurisdiction: 'state',
    level: 'state',
    states: ['Andhra Pradesh'],
    statesCovered: ['Andhra Pradesh'],
    department: 'Department of Agriculture, Government of Andhra Pradesh',
    category: 'Financial Support',
    categories: ['Financial Support'],
    benefits: '₹13,500 per year in three seasonal installments. Full state assistance given to landless tenant farmers with CCRC cards.',
    eligibility: [
      'All landowning farmer families and certified landless tenant farmers (SC/ST/BC/Minority) holding CCRC cards in Andhra Pradesh.'
    ],
    eligibilityCriteria: [
      'All landowning farmer families and certified landless tenant farmers (SC/ST/BC/Minority) holding CCRC cards in Andhra Pradesh.'
    ],
    documents: [
      'Aadhaar Card',
      'Pattadar Passbook or CCRC Agreement Card (tenant)',
      'Aadhaar-seeded Bank Passbook'
    ],
    documentsRequired: [
      'Aadhaar Card',
      'Pattadar Passbook or CCRC Agreement Card (tenant)',
      'Aadhaar-seeded Bank Passbook'
    ],
    application_method: 'Rythu Bharosa Kendra (RBK) at Village Secretariat',
    applicationUrl: 'https://ysrrythubharosa.ap.gov.in',
    official_application_url: 'https://ysrrythubharosa.ap.gov.in',
    official_source_url: 'https://ysrrythubharosa.ap.gov.in',
    officialSourceUrl: 'https://ysrrythubharosa.ap.gov.in',
    status: 'verified',
    sourceStatus: 'verified',
    last_verified: '2026-08-16',
    lastVerifiedDate: '2026-08-16',
    last_updated: '2026-08-16',
    targetCrops: ['All Crops', 'Paddy', 'Chilli', 'Cotton', 'Groundnut'],
    keywords: ['rythu bharosa', 'andhra pradesh', 'financial support', 'tenant farmers', 'ccrc'],
    helplineNumber: '1902',
    applicationProcess: {
      mode: 'offline',
      portalName: 'Rythu Bharosa Kendra',
      officialLink: 'https://ysrrythubharosa.ap.gov.in',
      steps: [
        'Visit your local Village Secretariat (Rythu Bharosa Kendra).',
        'Verify land records or register CCRC agreement with landowner consent.',
        'Funds disbursed in 3 seasonal tranches via DBT.'
      ]
    },
    financialAssistanceDetails: {
      amountOrRate: '₹13,500 / year',
      mode: 'DBT via AP State Portal'
    }
  },

  // 22. Mukhyamantri Kisan Kalyan Yojana (Madhya Pradesh State)
  {
    scheme_id: 'kisan-kalyan-mp',
    id: 'kisan-kalyan-mp',
    name: 'Mukhyamantri Kisan Kalyan Yojana (Madhya Pradesh)',
    schemeName: 'Mukhyamantri Kisan Kalyan Yojana (Madhya Pradesh)',
    officialShortName: 'CM Kisan Kalyan',
    short_description: 'Supplementary direct cash assistance of ₹6,000/year to all PM-KISAN registered farmers in MP.',
    full_description: 'Provides supplementary direct cash assistance of ₹6,000 per year in three installments of ₹2,000 to all eligible PM-KISAN beneficiary farmers in Madhya Pradesh.',
    purpose: 'Supplements farm income and offsets input costs for MP farmers.',
    jurisdiction: 'state',
    level: 'state',
    states: ['Madhya Pradesh'],
    statesCovered: ['Madhya Pradesh'],
    department: 'Farmer Welfare & Agriculture Development Department, Government of Madhya Pradesh',
    category: 'Financial Support',
    categories: ['Financial Support'],
    benefits: '₹6,000 per year via DBT in 3 installments of ₹2,000.',
    eligibility: [
      'All landholding farmers in Madhya Pradesh verified on PM-KISAN and MP SAARA portal.'
    ],
    eligibilityCriteria: [
      'All landholding farmers in Madhya Pradesh verified on PM-KISAN and MP SAARA portal.'
    ],
    documents: [
      'Aadhaar Card',
      'Khasra/Khatauni copy from MP Bhulekh',
      'Samagra ID (9 digits)',
      'Bank Passbook'
    ],
    documentsRequired: [
      'Aadhaar Card',
      'Khasra/Khatauni copy from MP Bhulekh',
      'Samagra ID (9 digits)',
      'Bank Passbook'
    ],
    application_method: 'MP SAARA Portal (saara.mp.gov.in)',
    applicationUrl: 'https://saara.mp.gov.in',
    official_application_url: 'https://saara.mp.gov.in',
    official_source_url: 'https://mpkrishi.mp.gov.in',
    officialSourceUrl: 'https://mpkrishi.mp.gov.in',
    status: 'verified',
    sourceStatus: 'verified',
    last_verified: '2026-08-14',
    lastVerifiedDate: '2026-08-14',
    last_updated: '2026-08-14',
    targetCrops: ['All Crops', 'Soybean', 'Wheat', 'Gram', 'Mustard'],
    keywords: ['kisan kalyan', 'madhya pradesh', 'financial support', 'saara', 'dbt'],
    helplineNumber: '0755-2551528',
    applicationProcess: {
      mode: 'online',
      portalName: 'MP SAARA Portal',
      officialLink: 'https://saara.mp.gov.in',
      steps: [
        'Automatic integration for PM-KISAN farmers on saara.mp.gov.in.',
        'Local Patwari verifies land record.',
        'DBT released in 3 annual installments.'
      ]
    },
    financialAssistanceDetails: {
      amountOrRate: '₹6,000 / year',
      mode: 'DBT via state treasury'
    }
  },

  // 23. UP Beej Anudan (Uttar Pradesh State)
  {
    scheme_id: 'up-beej-anudan',
    id: 'up-beej-anudan',
    name: 'Uttar Pradesh Certified Seed Subsidy & DBT Krishi Portal (Beej Anudan)',
    schemeName: 'Uttar Pradesh Certified Seed Subsidy & DBT Krishi Portal (Beej Anudan)',
    officialShortName: 'UP Beej Anudan',
    short_description: 'Up to 50% direct subsidy on certified high-yielding seeds purchased from government seed stores in UP.',
    full_description: 'Provides 40% to 50% direct subsidy on certified high-yielding seeds of Wheat, Paddy, Mustard, Pulses, and Millets purchased through authorized government distribution godowns in Uttar Pradesh.',
    purpose: 'Promotes certified seed replacement rates to improve crop productivity in Uttar Pradesh.',
    jurisdiction: 'state',
    level: 'state',
    states: ['Uttar Pradesh'],
    statesCovered: ['Uttar Pradesh'],
    department: 'Department of Agriculture, Government of Uttar Pradesh',
    category: 'Seeds/Input',
    categories: ['Seeds/Input'],
    benefits: '40% to 50% cash subsidy on certified seeds credited directly via DBT within 15-30 days of purchase.',
    eligibility: [
      'All resident farmers of Uttar Pradesh registered on upagriculture.com with a valid Kisan Panjikaran ID.'
    ],
    eligibilityCriteria: [
      'All resident farmers of Uttar Pradesh registered on upagriculture.com with a valid Kisan Panjikaran ID.'
    ],
    documents: [
      'UP Kisan Panjikaran Number',
      'Aadhaar Card',
      'Land Khatauni (Khasra)',
      'Government Seed Store Cash Receipt'
    ],
    documentsRequired: [
      'UP Kisan Panjikaran Number',
      'Aadhaar Card',
      'Land Khatauni (Khasra)',
      'Government Seed Store Cash Receipt'
    ],
    application_method: 'UP Agriculture Portal (upagriculture.com) & Block Seed Store',
    applicationUrl: 'http://upagriculture.com',
    official_application_url: 'http://upagriculture.com',
    official_source_url: 'http://upagriculture.com',
    officialSourceUrl: 'http://upagriculture.com',
    status: 'verified',
    sourceStatus: 'verified',
    last_verified: '2026-08-15',
    lastVerifiedDate: '2026-08-15',
    last_updated: '2026-08-15',
    targetCrops: ['Wheat', 'Paddy', 'Mustard', 'Gram', 'Pulses', 'Maize'],
    keywords: ['up beej anudan', 'uttar pradesh', 'seed subsidy', 'seeds/input', 'certified seeds'],
    helplineNumber: '1800-180-1551',
    applicationProcess: {
      mode: 'both',
      portalName: 'UP Agriculture Portal',
      officialLink: 'http://upagriculture.com',
      steps: [
        'Register on upagriculture.com to obtain Kisan Panjikaran number.',
        'Purchase certified seeds from Block Agriculture Store.',
        'Subsidy is credited directly via DBT into farmer bank account.'
      ]
    },
    financialAssistanceDetails: {
      amountOrRate: '40% - 50% Subsidy on certified seeds',
      mode: 'Direct Benefit Transfer'
    }
  },

  // 24. Krishak Bandhu (West Bengal State)
  {
    scheme_id: 'krishak-bandhu-wb',
    id: 'krishak-bandhu-wb',
    name: 'Krishak Bandhu (Natun) Scheme & Farmer Death Benefit',
    schemeName: 'Krishak Bandhu (Natun) Scheme & Farmer Death Benefit',
    officialShortName: 'Krishak Bandhu',
    short_description: '₹10,000 per year agricultural assistance to landholders and recorded sharecroppers (Bhagchasis), plus ₹2 lakh life insurance.',
    full_description: 'Krishak Bandhu provides assured agricultural financial assistance of ₹10,000 per year (for 1+ acre land) paid in two equal installments to farmers and recorded sharecroppers in West Bengal, along with ₹2,00,000 one-time farmer life insurance death benefit.',
    purpose: 'Provides direct income support and social security to farming families and sharecroppers in West Bengal.',
    jurisdiction: 'state',
    level: 'state',
    states: ['West Bengal'],
    statesCovered: ['West Bengal'],
    department: 'Department of Agriculture, Government of West Bengal',
    category: 'Financial Support',
    categories: ['Financial Support', 'Other'],
    benefits: '₹10,000/year (minimum ₹4,000 for sub-1 acre holdings) in two seasonal installments + ₹2,00,000 life insurance death benefit for farmers aged 18-60 years.',
    eligibility: [
      'All landowning farmers and recorded sharecroppers (Bhagchasis) in West Bengal.'
    ],
    eligibilityCriteria: [
      'All landowning farmers and recorded sharecroppers (Bhagchasis) in West Bengal.'
    ],
    documents: [
      'Aadhaar / Voter ID (EPIC)',
      'RoR (Porcha) from Banglarbhumi or Bhagchasi Certificate',
      'Bank Passbook copy with IFSC',
      'Active mobile number'
    ],
    documentsRequired: [
      'Aadhaar / Voter ID (EPIC)',
      'RoR (Porcha) from Banglarbhumi or Bhagchasi Certificate',
      'Bank Passbook copy with IFSC',
      'Active mobile number'
    ],
    application_method: 'Assistant Director of Agriculture (ADA) Office & Duare Sarkar Camps',
    applicationUrl: 'https://krishakbandhu.wb.gov.in',
    official_application_url: 'https://krishakbandhu.wb.gov.in',
    official_source_url: 'https://krishakbandhu.wb.gov.in',
    officialSourceUrl: 'https://krishakbandhu.wb.gov.in',
    status: 'verified',
    sourceStatus: 'verified',
    last_verified: '2026-08-16',
    lastVerifiedDate: '2026-08-16',
    last_updated: '2026-08-16',
    targetCrops: ['All Crops', 'Paddy', 'Jute', 'Potato', 'Vegetables'],
    keywords: ['krishak bandhu', 'west bengal', 'financial support', 'bhagchasi', 'sharecropper', 'death benefit'],
    helplineNumber: '033-22143526',
    applicationProcess: {
      mode: 'offline',
      portalName: 'Krishak Bandhu Portal / ADA Office',
      officialLink: 'https://krishakbandhu.wb.gov.in',
      steps: [
        'Visit ADA office or Duare Sarkar camp with RoR Porcha.',
        'Submit application form and receive unique KB-ID.',
        'Benefits credited directly via DBT in Kharif and Rabi seasons.'
      ]
    },
    financialAssistanceDetails: {
      amountOrRate: '₹10,000 / year + ₹2 Lakh Life Cover',
      mode: 'DBT via state treasury'
    }
  }
];
