export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface FarmAnalysisRequest {
  farmId?: string;
  userId?: string;
  polygon?: GeoPoint[];
  center?: GeoPoint;
  radiusMeters?: number;
  cropType?: string;
  farmName?: string;
  language?: string;
  dateRangeDays?: number;
  plantingDate?: string;
  growthStage?: string;
}

export interface StressZone {
  id: string;
  name: string;
  bounds: [number, number][];
  avgNdvi: number;
  areaPercent: number;
  status: 'Critical Stress' | 'Moderate Stress';
  advisory: string;
}

export interface SpatialChangeZone {
  id: string;
  category: 'Improved' | 'Stable' | 'Declined' | 'Insufficient Data';
  previousNdvi: number;
  currentNdvi: number;
  ndviDifference: number;
  approxLocation: string;
  bounds: [number, number][];
  statusNote: string;
}

export interface HistoricalObservation {
  id: string;
  observationDate: string;
  formattedDate: string;
  tileId: string;
  platform: string;
  sceneCloudCover: number;
  dataQuality: 'GOOD' | 'LIMITED' | 'UNAVAILABLE';
  qualityReason?: string;
  meanNDVI: number;
  minNDVI: number;
  maxNDVI: number;
  validCoveragePercent: number;
  stressAreaPercentage: number;
  meanNDMI: number;
  minNDMI: number;
  maxNDMI: number;
  moistureCondition: 'Lower moisture indicator' | 'Moderate moisture indicator' | 'Higher moisture indicator';
  weatherAroundObservation?: {
    sevenDayRainfallMm: number;
    avgTempC: number;
    condition: string;
  };
}

export interface ObservationComparison {
  observationA: HistoricalObservation;
  observationB: HistoricalObservation;
  ndviDifference: number;
  percentageChange: number;
  stressAreaDifference: number;
  validCoverageDifference: number;
  ndmiDifference: number;
  summary: string;
  possibleCauses: string[];
  changeZones: SpatialChangeZone[];
  changeOverlay: {
    dataUrl: string;
    bounds: [[number, number], [number, number]];
    width: number;
    height: number;
  } | null;
}

export interface FarmAlert {
  id: string;
  type: 'VEGETATION STRESS' | 'MOISTURE CHANGE' | 'RAPID CHANGE' | 'DATA QUALITY WARNING';
  title: string;
  message: string;
  dateDetected: string;
  formattedDate: string;
  affectedPercentage: number;
  confidence: 'Low' | 'Medium' | 'High';
  confidenceReason: string;
  previousObservationDate?: string;
  currentObservationDate?: string;
  recommendedInspection: string;
}

export interface WeatherCorrelationPoint {
  date: string;
  formattedDate: string;
  ndvi?: number;
  ndmi?: number;
  hasSatelliteObservation: boolean;
  rainfallMm: number;
  maxTempC: number;
  minTempC: number;
  weatherCode: number;
  condition: string;
  correlationObservation?: string;
}

export interface MonitoringScore {
  score: number; // 0-100
  rating: 'Optimal' | 'Stable' | 'Moderate Attention' | 'Action Recommended';
  breakdown: {
    vegetationVigor: number; // out of 40
    moistureRetention: number; // out of 30
    spatialStability: number; // out of 20
    weatherResilience: number; // out of 10
  };
  disclaimer: string;
}

export interface SatelliteAnalysisResult {
  success: boolean;
  farmName: string;
  center: GeoPoint;
  polygon: GeoPoint[];
  farmArea: {
    hectares: number;
    acres: number;
    squareMeters: number;
  };
  observationDate: string;
  formattedDate: string;
  dataSource: string;
  platform: string;
  tileId?: string;
  sceneCloudCover: number;
  dataQuality: 'GOOD' | 'LIMITED' | 'UNAVAILABLE';
  qualityReason?: string;
  meanNDVI: number;
  minNDVI: number;
  maxNDVI: number;
  validCoveragePercent: number;
  vegetationCondition: 'Very Low' | 'Low' | 'Moderate' | 'Healthy' | 'Very Healthy';
  conditionSummary: string;
  healthDistribution: {
    veryLow: number;
    low: number;
    moderate: number;
    healthy: number;
    veryHealthy: number;
  };
  stressAreaPercentage: number;
  stressZones: StressZone[];
  // Phase 2 NDMI additions
  meanNDMI: number;
  minNDMI: number;
  maxNDMI: number;
  moistureCondition: 'Lower moisture indicator' | 'Moderate moisture indicator' | 'Higher moisture indicator';
  moistureSummary: string;
  cropTypeIfKnown?: string;
  aiAgronomicInsight?: string;
  ndviOverlay: {
    dataUrl: string;
    bounds: [[number, number], [number, number]];
    width: number;
    height: number;
    resolutionMeters: number;
  } | null;
  ndmiOverlay: {
    dataUrl: string;
    bounds: [[number, number], [number, number]];
    width: number;
    height: number;
    resolutionMeters: number;
  } | null;
  monitoringScore?: MonitoringScore;
  timestamp: string;
}

export interface FarmHistoryRequest {
  farmId?: string;
  userId?: string;
  polygon?: GeoPoint[];
  center?: GeoPoint;
  radiusMeters?: number;
  cropType?: string;
  farmName?: string;
  language?: string;
  periodDays?: number; // 30, 60, 90, 180, 365
  plantingDate?: string;
  growthStage?: string;
}

export interface FarmHistoryResult {
  success: boolean;
  farmName: string;
  center: GeoPoint;
  polygon: GeoPoint[];
  periodDays: number;
  observations: HistoricalObservation[];
  comparison: ObservationComparison | null;
  alerts: FarmAlert[];
  weatherTimeline?: WeatherCorrelationPoint[];
  weatherCorrelation?: WeatherCorrelationPoint[];
  weatherInsights?: string[];
  vegetationTrend?: 'Improving' | 'Stable' | 'Declining' | 'Insufficient Data';
  moistureTrend?: 'Moisture Improving' | 'Moisture Stable' | 'Moisture Declining' | 'Insufficient Data';
  monitoringScore?: MonitoringScore;
  aiAgronomicSynthesis?: string;
  satelliteApiStatus?: 'CONNECTED' | 'DISCONNECTED';
  diagnostics?: {
    phase1Satellite: 'WORKING' | 'ERROR';
    historicalRetrieval: 'WORKING' | 'ERROR';
    ndviHistory: 'WORKING' | 'ERROR';
    ndmi: 'WORKING' | 'ERROR';
    weatherIntegration: 'WORKING' | 'ERROR';
    changeDetection: 'WORKING' | 'ERROR';
    stressDetection: 'WORKING' | 'ERROR';
    alerts: 'WORKING' | 'ERROR';
    database: 'WORKING' | 'ERROR';
    translation: 'WORKING' | 'ERROR';
    voice: 'WORKING' | 'ERROR';
    map: 'WORKING' | 'ERROR';
    satelliteApi: 'CONNECTED' | 'DISCONNECTED';
  };
  cropContext?: {
    cropType?: string;
    plantingDate?: string;
    growthStage?: string;
    interpretationGuidance: string;
  };
  monitoringEnabled?: boolean;
  timestamp?: string;
}

export type HistoricalAnalysisResult = FarmHistoryResult;

// ==========================================
// PHASE 3 PREDICTIVE FARM INTELLIGENCE TYPES
// ==========================================

export interface FarmBaseline {
  meanNdvi: number;
  medianNdvi: number;
  ndviRange: [number, number];
  meanNdmi: number;
  ndmiRange: [number, number];
  typicalStressPercent: number;
  observationCount: number;
  status: 'ESTABLISHED' | 'BUILDING';
  summaryNote: string;
}

export interface FarmAnomaly {
  id: string;
  type: 'NDVI_DEVIATION' | 'NDMI_DEVIATION' | 'SPATIAL_ANOMALY' | 'WEATHER_DEFICIT' | 'HEAT_SPIKE';
  severity: 'LOW' | 'MODERATE' | 'HIGH';
  deviationValue: number;
  description: string;
  detectedDate: string;
  evidenceLabel: string;
}

export interface VegetationForecast {
  outlook: 'Improving' | 'Stable' | 'Declining' | 'Insufficient Data';
  forecastWindowDays: number;
  estimatedNdviRange: [number, number];
  confidence: 'HIGH' | 'MODERATE' | 'LOW' | 'INSUFFICIENT DATA';
  basisExplanation: string;
  slopePerWeek: number;
}

export interface EmergingRisk {
  id: string;
  riskType:
    | 'Vegetation Decline Risk'
    | 'Moisture Stress Risk'
    | 'Low Rainfall Risk'
    | 'Excess Rainfall Risk'
    | 'Heat Stress Risk'
    | 'Rapid Vegetation Change Risk'
    | 'Persistent Stress Risk'
    | 'Abnormal Farm Pattern Risk'
    | 'Potential pest/disease-related stress signal';
  riskLevel: 'LOW' | 'MODERATE' | 'HIGH' | 'INSUFFICIENT DATA';
  confidence: 'High' | 'Medium' | 'Low';
  evidence: string[];
  affectedAreaPercent: number;
  observationWindow: string;
  forecastWindow: string;
  recommendedInspection: string;
  dataQuality: 'GOOD' | 'LIMITED' | 'UNAVAILABLE';
}

export interface InspectionPriorityZone {
  id: string;
  name: string;
  priority: 'Check first' | 'Check soon' | 'Monitor' | 'No current concern detected';
  evidence: string;
  bounds: [number, number][];
  approxLocation: string;
  recommendedInspection: string;
  avgNdvi: number;
  avgNdmi: number;
}

export interface ExplainabilityFactor {
  title: string;
  direction: 'increasing_risk' | 'decreasing_risk' | 'neutral';
  detail: string;
  metricValue?: string;
}

export interface PredictionHistoryRecord {
  id: string;
  createdAt: string;
  overallRisk: string;
  vegetationOutlook: string;
  status: 'Reviewed' | 'Monitoring' | 'Resolved';
  notes: string;
}

export interface PredictiveIntelligenceResult {
  success: boolean;
  farmName: string;
  center: GeoPoint;
  polygon: GeoPoint[];
  modelVersion: string;
  algorithmVersion: string;
  createdAt: string;
  forecastWindow: string;
  inputObservationCount: number;
  dataQuality: 'GOOD' | 'LIMITED' | 'UNAVAILABLE';
  baseline: FarmBaseline;
  vegetationForecast: VegetationForecast;
  moistureRisk: {
    riskLevel: 'LOW' | 'MODERATE' | 'HIGH' | 'INSUFFICIENT DATA';
    outlook: string;
    explanation: string;
    ndmiTrend: string;
  };
  weatherRisk: {
    riskLevel: 'LOW' | 'MODERATE' | 'HIGH' | 'INSUFFICIENT DATA';
    rainfallContext: string;
    temperatureContext: string;
    forecastContext: string;
    next7DaysRainfallMm: number;
    maxForecastTempC: number;
  };
  overallRiskLevel: 'LOW' | 'MODERATE' | 'HIGH' | 'INSUFFICIENT DATA';
  overallRiskScore: number;
  emergingRisks: EmergingRisk[];
  anomalies: FarmAnomaly[];
  inspectionPriorities: InspectionPriorityZone[];
  explainabilityFactors: ExplainabilityFactor[];
  recommendedAction: string;
  nextMonitoringWindow: string;
  aiPredictiveSynthesis?: string;
  relatedSchemes?: {
    scheme_id: string;
    name: string;
    category: string;
    short_description: string;
    official_application_url?: string;
  }[];
  diagnostics?: {
    phase1Satellite: 'WORKING' | 'ERROR';
    phase2Historical: 'WORKING' | 'ERROR';
    baselineEngine: 'WORKING' | 'ERROR';
    anomalyEngine: 'WORKING' | 'ERROR';
    trendEngine: 'WORKING' | 'ERROR';
    riskEngine: 'WORKING' | 'ERROR';
    predictionEngine: 'WORKING' | 'ERROR';
    alertEngine: 'WORKING' | 'ERROR';
    database: 'WORKING' | 'ERROR';
    maps: 'WORKING' | 'ERROR';
    krishiAI: 'WORKING' | 'ERROR';
    translation: 'WORKING' | 'ERROR';
    voice: 'WORKING' | 'ERROR';
  };
}

export interface FarmPredictiveRequest {
  farmId?: string;
  userId?: string;
  polygon?: GeoPoint[];
  center?: GeoPoint;
  radiusMeters?: number;
  cropType?: string;
  farmName?: string;
  language?: string;
  plantingDate?: string;
  growthStage?: string;
}

export interface AskPredictiveAiRequest {
  question: string;
  language?: string;
  predictiveData: Partial<PredictiveIntelligenceResult>;
}

export interface LocationSearchResult {
  display_name: string;
  lat: string;
  lon: string;
  type?: string;
}

// 1. Call server-side Copernicus Sentinel-2 processing pipeline (Phase 1 + NDMI)
export async function analyzeFarm(
  request: FarmAnalysisRequest,
  signal?: AbortSignal
): Promise<SatelliteAnalysisResult> {
  const response = await fetch('/api/satellite/analyze', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
    signal,
  });

  if (!response.ok) {
    let errMsg = 'Satellite service authentication or processing error.';
    try {
      const errJson = await response.json();
      if (errJson.message) errMsg = errJson.message;
    } catch {
      // fallback
    }
    throw new Error(errMsg);
  }

  return response.json();
}

// 2. Call server-side Historical Farm Monitoring pipeline (Phase 2)
export async function fetchFarmHistory(
  request: FarmHistoryRequest,
  signal?: AbortSignal
): Promise<FarmHistoryResult> {
  const response = await fetch('/api/satellite/history', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
    signal,
  });

  if (!response.ok) {
    let errMsg = 'Unable to retrieve historical satellite observations.';
    try {
      const errJson = await response.json();
      if (errJson.message) errMsg = errJson.message;
    } catch {
      // fallback
    }
    throw new Error(errMsg);
  }

  return response.json();
}

export const getFarmHistory = fetchFarmHistory;

// 3. Call server-side Phase 3 Predictive Farm Intelligence pipeline
export async function fetchPredictiveIntelligence(
  request: FarmPredictiveRequest,
  signal?: AbortSignal
): Promise<PredictiveIntelligenceResult> {
  const response = await fetch('/api/satellite/predictive', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
    signal,
  });

  if (!response.ok) {
    let errMsg = 'Unable to generate predictive farm intelligence.';
    try {
      const errJson = await response.json();
      if (errJson.message) errMsg = errJson.message;
    } catch {
      // fallback
    }
    throw new Error(errMsg);
  }

  return response.json();
}

// 4. Ask Krishi AI Predictive Q&A
export async function askPredictiveAi(
  request: AskPredictiveAiRequest,
  signal?: AbortSignal
): Promise<{ answer: string; suggestedQuestions: string[] }> {
  const response = await fetch('/api/satellite/predictive/ask', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
    signal,
  });

  if (!response.ok) {
    let errMsg = 'Unable to process predictive question.';
    try {
      const errJson = await response.json();
      if (errJson.message) errMsg = errJson.message;
    } catch {
      // fallback
    }
    throw new Error(errMsg);
  }

  return response.json();
}

// 5. Toggle Continuous Farm Monitoring (Phase 2)
export async function toggleFarmMonitoring(
  farmId: string,
  enabled: boolean
): Promise<{ success: boolean; monitoringEnabled: boolean; message: string }> {
  try {
    const res = await fetch('/api/satellite/monitoring/toggle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ farmId, enabled }),
    });
    return await res.json();
  } catch (err: any) {
    return { success: false, monitoringEnabled: enabled, message: err.message };
  }
}

// 6. Health & Diagnostics check for satellite provider
export async function checkSatelliteHealth(): Promise<{
  status: string;
  service: string;
  version: string;
  indices: string[];
}> {
  try {
    const res = await fetch('/api/satellite/health');
    return await res.json();
  } catch {
    return {
      status: 'unavailable',
      service: 'Copernicus Sentinel-2',
      version: '1.0.0',
      indices: ['NDVI'],
    };
  }
}

// 7. Indian village / district / location search via Nominatim
export async function searchFarmLocations(query: string): Promise<LocationSearchResult[]> {
  if (!query || query.trim().length < 2) return [];

  try {
    const trimmed = query.trim();
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
      trimmed
    )}&format=json&countrycodes=in&limit=6&addressdetails=1`;

    const res = await fetch(url, {
      headers: {
        'Accept-Language': 'en,hi',
      },
    });

    if (!res.ok) return [];
    return await res.json();
  } catch (err) {
    console.warn('[Satellite Client] Search error:', err);
    return [];
  }
}

// 8. Calculate polygon area in square meters on client
export function calculateClientPolygonArea(polygon: GeoPoint[]): { hectares: number; acres: number } {
  if (polygon.length < 3) return { hectares: 0, acres: 0 };
  const earthRadius = 6378137;
  let area = 0;

  for (let i = 0; i < polygon.length; i++) {
    const j = (i + 1) % polygon.length;
    const p1 = polygon[i];
    const p2 = polygon[j];
    const lat1 = (p1.lat * Math.PI) / 180;
    const lat2 = (p2.lat * Math.PI) / 180;
    const dLng = ((p2.lng - p1.lng) * Math.PI) / 180;
    area += dLng * (2 + Math.sin(lat1) + Math.sin(lat2));
  }

  area = Math.abs((area * earthRadius * earthRadius) / 2);
  return {
    hectares: Number((area / 10000).toFixed(2)),
    acres: Number((area / 4046.86).toFixed(2)),
  };
}

// 9. Create Inspection Tracker Task
export async function createInspectionTrackerTask(taskData: {
  farmName: string;
  zoneName: string;
  taskDescription: string;
  priority: string;
  coordinates?: { lat: number; lng: number };
}): Promise<{ success: boolean; taskId: string; message: string }> {
  const res = await fetch('/api/satellite/inspections/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(taskData),
  });
  if (!res.ok) {
    throw new Error('Failed to create inspection task');
  }
  return res.json();
}

// 10. Share Satellite Report with Expert Network
export async function shareSatelliteReportWithExpert(shareData: {
  farmName: string;
  observationDate: string;
  ndviMean: number;
  ndmiMean: number;
  riskLevel: string;
  notes?: string;
}): Promise<{ success: boolean; shareId: string; message: string }> {
  const res = await fetch('/api/satellite/reports/share', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(shareData),
  });
  if (!res.ok) {
    throw new Error('Failed to share report with expert network');
  }
  return res.json();
}

// 11. Fetch 17-Point Live System Diagnostics
export async function fetchSatelliteDiagnostics(): Promise<{
  success: boolean;
  diagnostics: Array<{ name: string; status: string; note: string }>;
}> {
  const res = await fetch('/api/satellite/diagnostics');
  if (!res.ok) {
    throw new Error('Failed to fetch diagnostics');
  }
  return res.json();
}

