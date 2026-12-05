import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { CATEGORY_META, NAVOIY_CENTER } from '../data/initialData';

// High-resolution keyless Esri Satellite Imagery + Hybrid Labels (Streets & Places)
const SATELLITE_TILES =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
const HYBRID_ROADS_OVERLAY =
  'https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}';
const HYBRID_PLACES_OVERLAY =
  'https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}';
const OSM_STREET_TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

function buildMarkerHtml(report) {
  const cat = CATEGORY_META[report.category] || CATEGORY_META.water;
  const isResolved = report.status === 'Hal qilindi';
  const isCritical = report.priority === 'Xavfli' && !isResolved;

  const symbol =
    report.category === 'water' ? '💧' : report.category === 'gas' ? '🔥' : '⚡';

  return `
    <div style="position:relative;width:38px;height:38px;display:flex;align-items:center;justify-content:center;">
      <div class="${isCritical ? 'pin-pulse' : ''}" style="
        width:34px;height:34px;border-radius:9999px;
        background:${cat.color};
        border:3px solid ${isResolved ? '#10B981' : '#ffffff'};
        box-shadow:0 4px 14px rgba(0,0,0,0.65);
        display:flex;align-items:center;justify-content:center;
        font-size:15px;position:relative;
      ">
        <span>${symbol}</span>
      </div>
      ${
        isResolved
          ? `<span style="position:absolute;bottom:-1px;right:-1px;width:15px;height:15px;border-radius:9999px;background:#10B981;color:#fff;font-size:10px;font-weight:900;display:flex;align-items:center;justify-content:center;border:1.5px solid #fff;">✓</span>`
          : ''
      }
    </div>
  `;
}

function buildPopupHtml(report) {
  const cat = CATEGORY_META[report.category] || CATEGORY_META.water;
  const isResolved = report.status === 'Hal qilindi';
  const imgSrc = isResolved && report.afterImage ? report.afterImage : report.beforeImage;

  const statusColor = isResolved
    ? '#10B981'
    : report.priority === 'Xavfli'
    ? '#DC2626'
    : '#F59E0B';

  return `
    <div style="font-family:system-ui,-apple-system,sans-serif;">
      <div style="position:relative;height:162px;background:#0f172a;overflow:hidden;">
        <img src="${imgSrc}" alt="${report.title}" style="width:100%;height:100%;object-fit:contain;" />
      </div>
      <div style="padding:12px 13px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:7px;">
          <span style="background:${cat.color};color:#fff;font-size:10px;font-weight:700;padding:2px 8px;border-radius:999px;">
            ${cat.label}
          </span>
          <span style="background:${statusColor};color:#fff;font-size:10px;font-weight:700;padding:2px 8px;border-radius:999px;">
            ${report.status}
          </span>
        </div>
        <div style="font-size:11px;font-weight:700;opacity:0.75;margin-bottom:2px;">
          #${report.id} • ${report.priority} ustuvorlik
        </div>
        <div style="font-size:13px;font-weight:800;line-height:1.35;margin-bottom:6px;">
          ${report.title}
        </div>
        <div style="font-size:11.5px;opacity:0.88;margin-bottom:8px;">
          📍 ${report.district}
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;padding-top:7px;border-top:1px solid rgba(148,163,184,0.25);">
          <span>👥 ${report.confirmations} ta tasdiq</span>
          <span style="font-weight:700;">${report.brigadeName || cat.agencyName}</span>
        </div>
      </div>
    </div>
  `;
}

// Offset markers slightly if multiple reports sit close together at Navoiy city zoom
function spreadOverlappingReports(reports) {
  const placed = [];
  return reports.map((r, idx) => {
    let lat = r.lat;
    let lng = r.lng;
    const neighbors = placed.filter(
      (p) => Math.abs(p.lat - lat) < 0.0022 && Math.abs(p.lng - lng) < 0.0022
    );
    if (neighbors.length > 0) {
      const angle = (neighbors.length * 135 * Math.PI) / 180;
      const radius = 0.0016 * Math.ceil(neighbors.length / 2);
      lat += Math.cos(angle) * radius;
      lng += Math.sin(angle) * radius;
    }
    placed.push({ lat: r.lat, lng: r.lng, idx });
    return { ...r, displayLat: lat, displayLng: lng };
  });
}

export default function CityMap({
  reports = [],
  heightClass = 'h-[460px]',
  focusCoords = null,
  onSelectReport = null,
  pickerCoords = null,
  onPickLocation = null,
  center = NAVOIY_CENTER,
  zoom = 14,
  scrollWheelZoom = true
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const baseLayerGroupRef = useRef(null);
  const markersLayerRef = useRef(null);
  const pickerMarkerRef = useRef(null);
  const onPickRef = useRef(onPickLocation);
  const onSelectRef = useRef(onSelectReport);

  // Default to Satellite Hybrid view as requested
  const [mapStyle, setMapStyle] = useState('satellite'); // 'satellite' | 'street'

  onPickRef.current = onPickLocation;
  onSelectRef.current = onSelectReport;

  // Initialize Leaflet map centered on Navoiy city
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center,
      zoom,
      zoomControl: true,
      scrollWheelZoom
    });

    const baseGroup = L.layerGroup().addTo(map);
    const markersLayer = L.layerGroup().addTo(map);

    map.on('click', (e) => {
      if (onPickRef.current) {
        onPickRef.current(e.latlng.lat, e.latlng.lng);
      }
    });

    mapRef.current = map;
    baseLayerGroupRef.current = baseGroup;
    markersLayerRef.current = markersLayer;

    setTimeout(() => {
      map.invalidateSize();
    }, 120);

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Switch between Satellite (Esri World Imagery + Hybrid street/place labels) and Street Map
  useEffect(() => {
    const baseGroup = baseLayerGroupRef.current;
    if (!baseGroup) return;
    baseGroup.clearLayers();

    if (mapStyle === 'satellite') {
      L.tileLayer(SATELLITE_TILES, {
        attribution: 'Tiles &copy; Esri — Sunʼiy yoʻldosh tasviri (Navoiy sh.)',
        maxZoom: 19
      }).addTo(baseGroup);

      L.tileLayer(HYBRID_ROADS_OVERLAY, {
        maxZoom: 19,
        opacity: 0.85
      }).addTo(baseGroup);

      L.tileLayer(HYBRID_PLACES_OVERLAY, {
        maxZoom: 19,
        opacity: 0.95
      }).addTo(baseGroup);
    } else {
      L.tileLayer(OSM_STREET_TILES, {
        attribution: '&copy; OpenStreetMap (Navoiy sh.)',
        maxZoom: 19,
        className: 'street-tiles'
      }).addTo(baseGroup);
    }
  }, [mapStyle]);

  // Render Incident Markers
  useEffect(() => {
    const layer = markersLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    const spread = spreadOverlappingReports(reports);

    spread.forEach((report) => {
      const icon = L.divIcon({
        className: 'custom-gov-pin',
        html: buildMarkerHtml(report),
        iconSize: [38, 38],
        iconAnchor: [19, 19],
        popupAnchor: [0, -19]
      });

      const marker = L.marker([report.displayLat, report.displayLng], { icon });
      marker.bindPopup(buildPopupHtml(report));
      marker.on('click', () => {
        if (onSelectRef.current) onSelectRef.current(report);
      });
      marker.addTo(layer);
    });
  }, [reports]);

  // Render Picker Pin (for Report GPS Selection)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (pickerMarkerRef.current) {
      pickerMarkerRef.current.remove();
      pickerMarkerRef.current = null;
    }

    if (pickerCoords && pickerCoords.lat && pickerCoords.lng) {
      const pinIcon = L.divIcon({
        className: 'picker-gov-pin',
        html: `
          <div style="width:40px;height:40px;display:flex;align-items:center;justify-content:center;">
            <div class="pin-pulse" style="width:32px;height:32px;border-radius:9999px;background:#0EA5E9;border:3px solid #fff;box-shadow:0 6px 16px rgba(2,132,199,0.7);display:flex;align-items:center;justify-content:center;color:#fff;font-size:16px;font-weight:bold;">
              📍
            </div>
          </div>
        `,
        iconSize: [40, 40],
        iconAnchor: [20, 20]
      });

      pickerMarkerRef.current = L.marker([pickerCoords.lat, pickerCoords.lng], {
        icon: pinIcon
      }).addTo(map);
    }
  }, [pickerCoords]);

  // Smooth flyTo when focusing a specific report
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !focusCoords) return;
    map.flyTo([focusCoords.lat, focusCoords.lng], Math.max(map.getZoom(), 15), {
      duration: 0.65
    });
  }, [focusCoords]);

  return (
    <div
      className={`isolate relative z-0 w-full ${heightClass} rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800`}
    >
      <div ref={containerRef} className="w-full h-full" />

      {/* Floating Satellite / Street Switcher + Navoiy Badge */}
      <div className="absolute top-3 right-3 z-[450] flex items-center gap-1.5 bg-slate-900/85 backdrop-blur-md p-1 rounded-xl border border-white/20 shadow-lg text-xs font-bold text-white">
        <span className="hidden sm:inline-block px-2 py-1 text-[11px] text-sky-300 font-extrabold">
          📍 Navoiy sh.
        </span>
        <button
          type="button"
          onClick={() => setMapStyle('satellite')}
          className={`px-2.5 py-1 rounded-lg transition ${
            mapStyle === 'satellite'
              ? 'bg-emerald-500 text-slate-950 font-extrabold'
              : 'text-slate-200 hover:bg-white/10'
          }`}
        >
          🛰️ Sunʼiy yoʻldosh
        </button>
        <button
          type="button"
          onClick={() => setMapStyle('street')}
          className={`px-2.5 py-1 rounded-lg transition ${
            mapStyle === 'street'
              ? 'bg-sky-500 text-slate-950 font-extrabold'
              : 'text-slate-200 hover:bg-white/10'
          }`}
        >
          🗺️ Sxema
        </button>
      </div>
    </div>
  );
}
