'use client';

import React, { useState, useEffect } from 'react';
import { LocationInfo, RadarLayer } from '../lib/types';
import { LayersIcon } from './WeatherIcons';

interface WeatherRadarModalProps {
  isOpen: boolean;
  onClose: () => void;
  location: LocationInfo;
}

export const WeatherRadarModal: React.FC<WeatherRadarModalProps> = ({ isOpen, onClose, location }) => {
  const [activeLayer, setActiveLayer] = useState<RadarLayer>('precipitation');
  const [isPlaying, setIsPlaying] = useState(true);
  const [timelineIndex, setTimelineIndex] = useState(3);
  const [scanRadius, setScanRadius] = useState<number>(150); // 50km, 150km, 300km
  const [inspectedPoint, setInspectedPoint] = useState<{ x: number; y: number; rain: string; temp: string } | null>(null);

  const timelineLabels = ['-45m', '-30m', '-15m', 'Live Now', '+15m', '+30m'];

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setTimelineIndex((prev) => (prev + 1) % timelineLabels.length);
    }, 1400);
    return () => clearInterval(interval);
  }, [isPlaying, timelineLabels.length]);

  if (!isOpen) return null;

  const handleRadarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(e.clientX - rect.left);
    const y = Math.round(e.clientY - rect.top);
    const rainRates = ['0.0 mm/hr (Dry)', '1.2 mm/hr (Light Drizzle)', '4.8 mm/hr (Moderate Rain)', '14.2 mm/hr (Heavy Cell)'];
    const selectedRate = rainRates[(x + y) % rainRates.length];
    const estTemp = `${Math.round(18 + ((x % 30) - 15) * 0.2)}°C`;
    setInspectedPoint({ x, y, rain: selectedRate, temp: estTemp });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="w-full max-w-4xl bg-slate-950/95 border border-white/15 rounded-3xl overflow-hidden shadow-2xl flex flex-col my-auto max-h-[92vh]">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <LayersIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                Spatial Doppler Radar & Satellite Map
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-500/30">
                  {location.name} Station
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Atmospheric radar reflects radio waves off precipitation and cloud structures
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition text-xs font-bold"
          >
            ✕ Close
          </button>
        </div>

        {/* Educational Explainer Banner */}
        <div className="px-4 py-2.5 bg-slate-900/90 border-b border-white/5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
          <div className="flex items-center gap-2">
            <span className="font-bold text-cyan-300">ℹ️ What is Radar:</span>
            <span>Doppler radar tracks real-time rain cells, wind velocity, and thermal fronts within a {scanRadius}km radius.</span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] font-mono text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-500/20">
            Click radar to inspect cell data
          </div>
        </div>

        {/* Layer Controls Bar */}
        <div className="px-4 py-3 bg-slate-900/60 border-b border-white/5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-white/5">
            <button
              onClick={() => setActiveLayer('precipitation')}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition ${
                activeLayer === 'precipitation' ? 'bg-cyan-500 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              🌧️ Rain Doppler
            </button>
            <button
              onClick={() => setActiveLayer('temperature')}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition ${
                activeLayer === 'temperature' ? 'bg-amber-500 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              🌡️ Thermal Heatmap
            </button>
            <button
              onClick={() => setActiveLayer('wind')}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition ${
                activeLayer === 'wind' ? 'bg-indigo-500 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              💨 Wind Vectors
            </button>
            <button
              onClick={() => setActiveLayer('clouds')}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition ${
                activeLayer === 'clouds' ? 'bg-slate-700 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              ☁️ Cloud Density
            </button>
          </div>

          {/* Range Radius Switcher */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">Radius:</span>
            <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-white/5 text-xs font-mono">
              {[50, 150, 300].map((r) => (
                <button
                  key={r}
                  onClick={() => setScanRadius(r)}
                  className={`px-2 py-0.5 rounded-lg transition ${
                    scanRadius === r ? 'bg-cyan-600 text-white font-bold' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {r}km
                </button>
              ))}
            </div>
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="px-3 py-1 text-xs font-bold rounded-xl bg-slate-800 text-slate-200 hover:bg-slate-700 border border-white/10 transition"
            >
              {isPlaying ? '⏸ Pause' : '▶ Play'}
            </button>
          </div>
        </div>

        {/* Radar Viewport Display */}
        <div
          onClick={handleRadarClick}
          className="relative flex-1 min-h-[380px] sm:min-h-[420px] bg-slate-950 overflow-hidden flex items-center justify-center cursor-crosshair select-none"
        >
          {/* Map Grid Background */}
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: `radial-gradient(circle at 1px 1px, rgba(255,255,255,0.2) 1px, transparent 0)`,
              backgroundSize: '24px 24px',
            }}
          />

          {/* Concentric Range Rings */}
          <div className="absolute w-[440px] h-[440px] rounded-full border border-cyan-500/15 pointer-events-none" />
          <div className="absolute w-[300px] h-[300px] rounded-full border border-cyan-500/20 pointer-events-none" />
          <div className="absolute w-[160px] h-[160px] rounded-full border border-cyan-500/25 pointer-events-none" />

          {/* Crosshairs */}
          <div className="absolute w-full h-[1px] bg-cyan-500/15 pointer-events-none" />
          <div className="absolute h-full w-[1px] bg-cyan-500/15 pointer-events-none" />

          {/* Rotating Radar Sweep Line */}
          <div className="absolute w-[440px] h-[440px] pointer-events-none animate-radar-sweep">
            <div className="w-1/2 h-1/2 border-r border-cyan-400/60 bg-gradient-to-l from-cyan-400/25 to-transparent rounded-tl-full" />
          </div>

          {/* Layer Overlay Simulators */}
          {activeLayer === 'precipitation' && (
            <div className="absolute inset-0 pointer-events-none transition-all duration-700">
              <div
                className="absolute top-1/4 left-1/3 w-52 h-52 rounded-full blur-2xl opacity-60 bg-cyan-400/40"
                style={{ transform: `scale(${1 + (timelineIndex % 3) * 0.15})` }}
              />
              <div
                className="absolute top-1/2 right-1/4 w-40 h-40 rounded-full blur-2xl opacity-70 bg-blue-500/40"
                style={{ transform: `scale(${1 + ((timelineIndex + 1) % 3) * 0.15})` }}
              />
              <div
                className="absolute bottom-1/4 left-1/4 w-32 h-32 rounded-full blur-2xl opacity-50 bg-emerald-400/30"
              />
            </div>
          )}

          {activeLayer === 'temperature' && (
            <div className="absolute inset-0 pointer-events-none transition-all duration-700">
              <div className="absolute inset-0 bg-gradient-to-tr from-amber-600/30 via-orange-500/20 to-cyan-600/20 blur-xl opacity-70" />
            </div>
          )}

          {activeLayer === 'wind' && (
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-60">
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-10 text-cyan-300 animate-pulse">
                {Array.from({ length: 24 }).map((_, i) => (
                  <span key={i} className="font-mono text-sm tracking-tighter transform rotate-45">
                    → →
                  </span>
                ))}
              </div>
            </div>
          )}

          {activeLayer === 'clouds' && (
            <div className="absolute inset-0 pointer-events-none bg-slate-300/10 blur-3xl" />
          )}

          {/* Center Station Pin */}
          <div className="relative z-20 flex flex-col items-center pointer-events-none">
            <div className="w-4 h-4 rounded-full bg-cyan-400 border-2 border-white shadow-lg shadow-cyan-400/50 animate-ping absolute" />
            <div className="w-4 h-4 rounded-full bg-cyan-400 border-2 border-white shadow-lg shadow-cyan-400/50 relative" />
            <span className="mt-2 px-2 py-0.5 rounded bg-black/80 text-white font-bold text-xs border border-white/20">
              {location.name} Station
            </span>
          </div>

          {/* Clicked Inspection Popover */}
          {inspectedPoint && (
            <div
              className="absolute z-30 bg-slate-900/95 border border-cyan-400/60 p-2.5 rounded-xl shadow-2xl text-xs pointer-events-none animate-in fade-in zoom-in-95"
              style={{ left: Math.min(inspectedPoint.x, 300), top: Math.min(inspectedPoint.y, 280) }}
            >
              <p className="font-bold text-cyan-300">Point Coordinates</p>
              <p className="text-slate-200 mt-0.5">Rain: <b className="text-white">{inspectedPoint.rain}</b></p>
              <p className="text-slate-200">Temp: <b className="text-white">{inspectedPoint.temp}</b></p>
            </div>
          )}

          {/* Range Annotations */}
          <div className="absolute top-4 right-4 text-[10px] font-mono text-slate-300 bg-black/70 px-2.5 py-1 rounded-lg border border-white/10">
            Scan: {scanRadius} km • Lat: {location.latitude.toFixed(2)}° • Lon: {location.longitude.toFixed(2)}°
          </div>
        </div>

        {/* Timeline Slider */}
        <div className="p-3 sm:p-4 bg-slate-900/80 border-t border-white/10 flex items-center justify-between gap-4">
          <div className="flex-1 flex items-center justify-between gap-1 sm:gap-2">
            {timelineLabels.map((lbl, idx) => (
              <button
                key={lbl}
                onClick={() => {
                  setTimelineIndex(idx);
                  setIsPlaying(false);
                }}
                className={`flex-1 py-1.5 text-center rounded-lg text-xs font-mono transition ${
                  timelineIndex === idx
                    ? 'bg-cyan-500 text-white font-bold shadow'
                    : 'text-slate-400 hover:text-white bg-slate-950/60'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
