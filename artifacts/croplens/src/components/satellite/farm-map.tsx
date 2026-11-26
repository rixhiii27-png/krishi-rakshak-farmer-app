import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import {
  Layers,
  MapPin,
  Pencil,
  Trash2,
  Maximize2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Eye,
  Sliders,
  AlertTriangle,
  Droplets,
  Activity,
} from 'lucide-react';
import {
  GeoPoint,
  SatelliteAnalysisResult,
  calculateClientPolygonArea,
  SpatialChangeZone,
} from '@/lib/satellite-client';

interface FarmMapProps {
  center: GeoPoint;
  polygon: GeoPoint[];
  radiusMeters: number;
  mode: 'point' | 'polygon';
  onLocationSelect: (pt: GeoPoint) => void;
  onPolygonChange: (poly: GeoPoint[]) => void;
  analysisResult: SatelliteAnalysisResult | null;
  onPointClick?: (pt: GeoPoint, ndviVal?: number) => void;
  activeLayerType?: 'ndvi' | 'moisture' | 'change';
  changeOverlayUrl?: string | null;
  changeOverlayBounds?: [[number, number], [number, number]] | null;
}

export const FarmMap: React.FC<FarmMapProps> = ({
  center,
  polygon,
  radiusMeters,
  mode,
  onLocationSelect,
  onPolygonChange,
  analysisResult,
  onPointClick,
  activeLayerType = 'ndvi',
  changeOverlayUrl,
  changeOverlayBounds,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  // Layers
  const baseSatelliteRef = useRef<L.TileLayer | null>(null);
  const baseStreetRef = useRef<L.TileLayer | null>(null);
  const farmLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const activeRasterOverlayRef = useRef<L.ImageOverlay | null>(null);
  const stressLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const markersGroupRef = useRef<L.LayerGroup | null>(null);

  const [activeBase, setActiveBase] = useState<'satellite' | 'street'>('satellite');
  const [overlayOpacity, setOverlayOpacity] = useState<number>(0.85);
  const [showStressAreas, setShowStressAreas] = useState<boolean>(true);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [activeTooltip, setActiveTooltip] = useState<{
    x: number;
    y: number;
    val?: number;
    label?: string;
    lat: number;
    lng: number;
  } | null>(null);

  // 1. Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [center.lat, center.lng],
      zoom: 15,
      zoomControl: false,
      attributionControl: false,
    });

    // High-resolution Satellite Imagery (Esri World Imagery)
    const satLayer = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      {
        maxZoom: 19,
        attribution: 'Esri, Maxar, Earthstar Geographics',
      }
    ).addTo(map);
    baseSatelliteRef.current = satLayer;

    // Standard Street Map (OpenStreetMap)
    const streetLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: 'OpenStreetMap contributors',
    });
    baseStreetRef.current = streetLayer;

    // Layer groups
    const farmGroup = L.layerGroup().addTo(map);
    farmLayerGroupRef.current = farmGroup;

    const stressGroup = L.layerGroup().addTo(map);
    stressLayerGroupRef.current = stressGroup;

    const markersGroup = L.layerGroup().addTo(map);
    markersGroupRef.current = markersGroup;

    mapInstanceRef.current = map;

    // Map click handler
    map.on('click', (e: L.LeafletMouseEvent) => {
      const clickedPt: GeoPoint = { lat: e.latlng.lat, lng: e.latlng.lng };

      if (isDrawing) {
        onPolygonChange([...polygon, clickedPt]);
      } else {
        onLocationSelect(clickedPt);
      }

      if (analysisResult?.meanNDVI) {
        setActiveTooltip({
          x: e.containerPoint.x,
          y: e.containerPoint.y,
          lat: clickedPt.lat,
          lng: clickedPt.lng,
          val: activeLayerType === 'moisture' ? (analysisResult.meanNDMI ?? 0.15) : analysisResult.meanNDVI,
          label: activeLayerType === 'moisture' ? 'NDMI Moisture' : 'NDVI Canopy Vigor',
        });
      }
    });

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // 2. Base layer toggle
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (activeBase === 'satellite') {
      if (baseStreetRef.current && map.hasLayer(baseStreetRef.current)) {
        map.removeLayer(baseStreetRef.current);
      }
      if (baseSatelliteRef.current && !map.hasLayer(baseSatelliteRef.current)) {
        map.addLayer(baseSatelliteRef.current);
      }
    } else {
      if (baseSatelliteRef.current && map.hasLayer(baseSatelliteRef.current)) {
        map.removeLayer(baseSatelliteRef.current);
      }
      if (baseStreetRef.current && !map.hasLayer(baseStreetRef.current)) {
        map.addLayer(baseStreetRef.current);
      }
    }
  }, [activeBase]);

  // 3. Render Farm Boundary & Markers
  useEffect(() => {
    const map = mapInstanceRef.current;
    const farmGroup = farmLayerGroupRef.current;
    const markersGroup = markersGroupRef.current;
    if (!map || !farmGroup || !markersGroup) return;

    farmGroup.clearLayers();
    markersGroup.clearLayers();

    if (mode === 'polygon' && polygon.length >= 2) {
      const latlngs = polygon.map((p) => [p.lat, p.lng] as [number, number]);

      const polyLayer = L.polygon(latlngs, {
        color: '#10b981',
        weight: 3,
        opacity: 0.9,
        fillColor: '#10b981',
        fillOpacity: analysisResult ? 0.05 : 0.25,
        dashArray: isDrawing ? '6, 6' : undefined,
      }).addTo(farmGroup);

      polygon.forEach((pt, idx) => {
        const marker = L.circleMarker([pt.lat, pt.lng], {
          radius: isDrawing ? 6 : 5,
          color: '#ffffff',
          weight: 2,
          fillColor: '#059669',
          fillOpacity: 1,
        }).addTo(markersGroup);

        marker.bindTooltip(`Point ${idx + 1}`, {
          permanent: false,
          direction: 'top',
          className: 'text-xs font-semibold px-2 py-0.5 rounded shadow',
        });
      });

      if (!isDrawing && polygon.length >= 3) {
        const area = calculateClientPolygonArea(polygon);
        polyLayer.bindPopup(
          `<div class="p-1 text-xs">
            <strong class="text-emerald-700 block mb-1">🌾 Farm Boundary</strong>
            <span>Area: <strong>${area.hectares} ha</strong> (${area.acres} acres)</span>
          </div>`
        );
      }
    } else if (mode === 'point' || polygon.length === 0) {
      L.circle([center.lat, center.lng], {
        radius: radiusMeters,
        color: '#10b981',
        weight: 2.5,
        opacity: 0.9,
        fillColor: '#10b981',
        fillOpacity: analysisResult ? 0.05 : 0.2,
      }).addTo(farmGroup);

      const pinIcon = L.divIcon({
        className: 'custom-farm-pin',
        html: `<div style="
          width: 28px;
          height: 28px;
          background: #10b981;
          border: 3px solid #ffffff;
          border-radius: 50%;
          box-shadow: 0 4px 10px rgba(0,0,0,0.35);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #ffffff;
          font-size: 13px;
        ">📍</div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 28],
      });

      L.marker([center.lat, center.lng], { icon: pinIcon }).addTo(markersGroup);
    }
  }, [center, polygon, radiusMeters, mode, isDrawing, analysisResult]);

  // 4. Render Raster Overlay (NDVI or Change Map)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (activeRasterOverlayRef.current) {
      map.removeLayer(activeRasterOverlayRef.current);
      activeRasterOverlayRef.current = null;
    }

    let targetDataUrl: string | null = null;
    let targetBounds: [[number, number], [number, number]] | null = null;

    if (activeLayerType === 'change' && changeOverlayUrl && changeOverlayBounds) {
      targetDataUrl = changeOverlayUrl;
      targetBounds = changeOverlayBounds;
    } else if (analysisResult?.ndviOverlay?.dataUrl) {
      targetDataUrl = analysisResult.ndviOverlay.dataUrl;
      targetBounds = analysisResult.ndviOverlay.bounds;
    }

    if (targetDataUrl && targetBounds) {
      const overlayBounds = L.latLngBounds(targetBounds[0], targetBounds[1]);

      const overlay = L.imageOverlay(targetDataUrl, overlayBounds, {
        opacity: overlayOpacity,
        interactive: true,
      }).addTo(map);

      overlay.on('click', (e: L.LeafletMouseEvent) => {
        if (onPointClick) {
          onPointClick({ lat: e.latlng.lat, lng: e.latlng.lng }, analysisResult?.meanNDVI);
        }
      });

      activeRasterOverlayRef.current = overlay;
      map.fitBounds(overlayBounds, { padding: [40, 40], maxZoom: 17 });
    }
  }, [analysisResult, activeLayerType, changeOverlayUrl, changeOverlayBounds]);

  // 5. Update Opacity dynamically
  useEffect(() => {
    if (activeRasterOverlayRef.current) {
      activeRasterOverlayRef.current.setOpacity(overlayOpacity);
    }
  }, [overlayOpacity]);

  // 6. Render Detected Stress Zones
  useEffect(() => {
    const map = mapInstanceRef.current;
    const stressGroup = stressLayerGroupRef.current;
    if (!map || !stressGroup) return;

    stressGroup.clearLayers();

    if (showStressAreas && analysisResult?.stressZones && analysisResult.stressZones.length > 0) {
      analysisResult.stressZones.forEach((zone) => {
        const polygonCoords = zone.bounds.map((b) => [b[0], b[1]] as [number, number]);
        const stressPoly = L.polygon(polygonCoords, {
          color: '#ef4444',
          weight: 2.5,
          dashArray: '5, 5',
          fillColor: '#f87171',
          fillOpacity: 0.35,
        }).addTo(stressGroup);

        stressPoly.bindPopup(`
          <div class="p-1 text-xs">
            <strong class="text-rose-600 block font-bold mb-0.5">⚠️ ${zone.name}</strong>
            <div class="text-[11px] text-slate-700 mb-1">
              Estimated mean NDVI: <strong>${zone.avgNdvi.toFixed(2)}</strong> (${zone.areaPercent}% of field)
            </div>
            <div class="text-[10px] text-slate-500 italic">
              ${zone.advisory}
            </div>
          </div>
        `);
      });
    }
  }, [showStressAreas, analysisResult]);

  // Center on current farm center when center prop updates
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (map && !analysisResult) {
      map.setView([center.lat, center.lng], 15);
    }
  }, [center]);

  return (
    <div className="relative w-full rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-md bg-slate-900">
      {/* MAP CONTAINER */}
      <div ref={mapContainerRef} className="w-full h-[420px] sm:h-[480px] z-0" />

      {/* TOP-LEFT: LAYER & DRAWING CONTROLS */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-2">
        {/* Base Layer Switch */}
        <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-2xl p-1 shadow-lg border border-slate-200/80 dark:border-slate-700/80 flex items-center gap-1">
          <button
            type="button"
            onClick={() => setActiveBase('satellite')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
              activeBase === 'satellite'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Satellite
          </button>
          <button
            type="button"
            onClick={() => setActiveBase('street')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
              activeBase === 'street'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Street
          </button>
        </div>

        {/* Polygon Drawing Controls */}
        {mode === 'polygon' && (
          <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-2xl p-2 shadow-lg border border-slate-200/80 dark:border-slate-700/80 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsDrawing(!isDrawing)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
                isDrawing
                  ? 'bg-amber-500 text-slate-950 font-black animate-pulse'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200'
              }`}
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>{isDrawing ? 'Tap map to add points' : 'Start Drawing'}</span>
            </button>

            {polygon.length > 0 && (
              <button
                type="button"
                onClick={() => onPolygonChange([])}
                className="p-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-700 dark:text-rose-300 transition-colors"
                title="Clear Boundary"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* TOP-RIGHT: NDVI / STRESS / OPACITY CONTROLS (when analysis result exists) */}
      {analysisResult && (
        <div className="absolute top-3 right-3 z-10 flex flex-col items-end gap-2">
          {/* Stress Zone Toggle */}
          <button
            type="button"
            onClick={() => setShowStressAreas(!showStressAreas)}
            className={`px-3 py-1.5 rounded-2xl text-xs font-bold shadow-lg backdrop-blur-md border flex items-center gap-1.5 transition-colors ${
              showStressAreas
                ? 'bg-rose-500/90 text-white border-rose-400'
                : 'bg-white/90 dark:bg-slate-900/90 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>{showStressAreas ? 'Stress Zones: ON' : 'Stress Zones: OFF'}</span>
          </button>

          {/* Opacity Slider */}
          <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-2xl p-2.5 shadow-lg border border-slate-200/80 dark:border-slate-700/80 flex items-center gap-2">
            <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
              Overlay Opacity:
            </span>
            <input
              type="range"
              min="0.1"
              max="1.0"
              step="0.05"
              value={overlayOpacity}
              onChange={(e) => setOverlayOpacity(parseFloat(e.target.value))}
              className="w-20 sm:w-24 accent-emerald-500 cursor-pointer"
            />
          </div>
        </div>
      )}

      {/* BOTTOM-LEFT: NDVI COLOR LEGEND */}
      {analysisResult && (
        <div className="absolute bottom-3 left-3 z-10 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-2xl p-3 shadow-lg border border-slate-200/80 dark:border-slate-700/80 max-w-[280px]">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5 flex items-center justify-between">
            <span>{activeLayerType === 'moisture' ? 'NDMI Moisture Scale' : 'NDVI Vegetation Health'}</span>
            <span className="text-[10px] text-slate-400">Sentinel-2 BOA</span>
          </div>

          {/* Gradient bar */}
          <div className="h-2.5 rounded-full w-full bg-gradient-to-r from-rose-500 via-amber-400 via-lime-400 via-emerald-500 to-green-800 shadow-inner" />

          {/* Legend Labels */}
          <div className="flex justify-between text-[10px] font-bold text-slate-600 dark:text-slate-400 mt-1">
            <span>&lt; 0.20 (Low)</span>
            <span>0.35 (Mod)</span>
            <span>&gt; 0.70 (Dense)</span>
          </div>
        </div>
      )}

      {/* CLICK TOOLTIP OVERLAY */}
      {activeTooltip && (
        <div
          className="absolute z-20 pointer-events-none bg-slate-900 text-white px-3 py-1.5 rounded-xl shadow-xl border border-emerald-500/40 text-xs font-bold transform -translate-x-1/2 -translate-y-full mb-2"
          style={{ left: `${activeTooltip.x}px`, top: `${activeTooltip.y}px` }}
        >
          <div className="text-emerald-400">{activeTooltip.label || 'Value'}: {activeTooltip.val?.toFixed(2)}</div>
          <div className="text-[10px] text-slate-400">
            {activeTooltip.lat.toFixed(4)}, {activeTooltip.lng.toFixed(4)}
          </div>
        </div>
      )}
    </div>
  );
};
