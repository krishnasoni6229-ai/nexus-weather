'use client';

import React, { useState, useEffect } from 'react';
import { LocationInfo, CompleteWeatherData, TempUnit } from '../lib/types';
import { POPULAR_CITIES } from '../lib/mockCities';
import { fetchCompleteWeather } from '../lib/weatherService';
import { formatTemp, getWeatherConditionMeta } from '../lib/weatherUtils';
import { ScaleIcon, DynamicWeatherIcon, RefreshIcon, DropletsIcon, WindIcon, ActivityIcon, SunIcon } from './WeatherIcons';

interface CityComparisonProps {
  isOpen: boolean;
  onClose: () => void;
  baseCityData: CompleteWeatherData;
  tempUnit: TempUnit;
}

export const CityComparison: React.FC<CityComparisonProps> = ({
  isOpen,
  onClose,
  baseCityData,
  tempUnit,
}) => {
  const [selectedTargetCity, setSelectedTargetCity] = useState<LocationInfo>(() => {
    return POPULAR_CITIES.find((c) => c.name !== baseCityData.location.name) || POPULAR_CITIES[1];
  });
  const [targetData, setTargetData] = useState<CompleteWeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let isMounted = true;

    async function loadData() {
      setIsLoading(true);
      // Instant cache hit will resolve in 0ms
      const data = await fetchCompleteWeather(selectedTargetCity);
      if (isMounted) {
        setTargetData(data);
        setIsLoading(false);
      }
    }
    loadData();

    return () => {
      isMounted = false;
    };
  }, [isOpen, selectedTargetCity]);

  if (!isOpen) return null;

  const cityA = baseCityData;
  const cityB = targetData;

  const tempDiff = cityB ? Math.round(cityB.current.temperature - cityA.current.temperature) : 0;
  const humidityDiff = cityB ? Math.round(cityB.current.humidity - cityA.current.humidity) : 0;
  const windDiff = cityB ? Math.round(cityB.current.windSpeed - cityA.current.windSpeed) : 0;
  const aqiBetter = cityB ? (cityA.airQuality.aqi < cityB.airQuality.aqi ? cityA.location.name : cityB.location.name) : null;

  const comparisonPresets = [
    { nameA: 'Tokyo', nameB: 'New York' },
    { nameA: 'London', nameB: 'Paris' },
    { nameA: 'Sydney', nameB: 'San Francisco' },
    { nameA: 'Dubai', nameB: 'Reykjavik' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="w-full max-w-4xl bg-slate-950/95 border border-white/15 rounded-3xl overflow-hidden shadow-2xl flex flex-col my-auto max-h-[92vh]">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <ScaleIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                Comparative Meteorological Matrix
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-purple-950 text-purple-300 border border-purple-500/30">
                  Instant Telemetry Diff
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Direct side-by-side environmental and atmospheric differential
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

        {/* Quick Presets & City Selection Bar */}
        <div className="p-3.5 sm:p-4 bg-slate-900/60 border-b border-white/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-slate-400 mr-1">Quick Presets:</span>
            {comparisonPresets.map((preset, i) => (
              <button
                key={i}
                onClick={() => {
                  const found = POPULAR_CITIES.find((c) => c.name === preset.nameB);
                  if (found) setSelectedTargetCity(found);
                }}
                className="px-2.5 py-1 text-[11px] font-medium rounded-lg bg-slate-800/80 hover:bg-purple-950/60 hover:text-purple-300 border border-white/5 transition text-slate-300"
              >
                {preset.nameA} vs {preset.nameB}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span className="text-xs text-slate-400 shrink-0">Compare with:</span>
            <select
              value={selectedTargetCity.name}
              onChange={(e) => {
                const found = POPULAR_CITIES.find((c) => c.name === e.target.value);
                if (found) setSelectedTargetCity(found);
              }}
              className="bg-slate-900 border border-purple-500/30 rounded-xl px-3 py-1.5 text-xs text-white outline-none focus:ring-1 focus:ring-purple-400 font-semibold w-full sm:w-auto"
            >
              {POPULAR_CITIES.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name} ({c.country})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Differential Highlights Banner */}
        {cityB && !isLoading && (
          <div className="px-4 py-2.5 bg-gradient-to-r from-cyan-950/40 via-purple-950/40 to-slate-950 border-b border-white/5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-bold text-white">Delta:</span>
              <span
                className={`px-2 py-0.5 rounded-full font-bold text-[11px] ${
                  tempDiff > 0
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    : tempDiff < 0
                    ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                    : 'bg-slate-800 text-slate-300'
                }`}
              >
                {tempDiff > 0
                  ? `▲ ${cityB.location.name} is ${tempDiff}°C warmer`
                  : tempDiff < 0
                  ? `▼ ${cityB.location.name} is ${Math.abs(tempDiff)}°C cooler`
                  : 'Identical Temperature'}
              </span>
            </div>

            <div className="flex items-center gap-3 text-[11px] text-slate-300">
              <span>🌿 Cleaner Air: <b className="text-emerald-400">{aqiBetter}</b></span>
              <span>💨 Wind Delta: <b>{Math.abs(windDiff)} km/h</b></span>
            </div>
          </div>
        )}

        {/* Main Side-by-Side Comparison Cards */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-6">
          {isLoading && !cityB ? (
            <div className="py-16 text-center text-slate-400 flex flex-col items-center justify-center gap-3">
              <RefreshIcon className="w-8 h-8 animate-spin text-purple-400" />
              <p className="text-sm font-semibold text-slate-200">
                Synchronizing live station telemetry for {selectedTargetCity.name}...
              </p>
            </div>
          ) : cityB ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              {/* Station A (Current Base) */}
              <div className="p-5 rounded-3xl bg-slate-900/70 border border-cyan-500/30 flex flex-col justify-between relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-cyan-950 text-cyan-300 border border-cyan-500/30">
                      Station A (Current)
                    </span>
                    <span className="text-xs text-slate-400 font-mono">
                      {cityA.location.latitude.toFixed(1)}°, {cityA.location.longitude.toFixed(1)}°
                    </span>
                  </div>

                  <h4 className="text-2xl sm:text-3xl font-black text-white">{cityA.location.name}</h4>
                  <p className="text-xs text-slate-400">{cityA.location.country}</p>

                  <div className="my-5 flex items-center justify-between">
                    <div>
                      <div className="text-4xl sm:text-5xl font-black text-white">
                        {formatTemp(cityA.current.temperature, tempUnit)}
                      </div>
                      <p className="text-xs font-semibold text-cyan-300 mt-1">
                        {cityA.current.weatherCondition} • Feels {formatTemp(cityA.current.feelsLike, tempUnit)}
                      </p>
                    </div>
                    <DynamicWeatherIcon
                      icon={getWeatherConditionMeta(cityA.current.weatherCode, cityA.current.isDay).icon}
                      className="w-14 h-14"
                    />
                  </div>
                </div>

                <div className="space-y-2.5 text-xs border-t border-white/5 pt-4">
                  <div className="flex items-center justify-between py-1 border-b border-white/5">
                    <span className="text-slate-400 flex items-center gap-1.5">
                      <DropletsIcon className="w-3.5 h-3.5 text-blue-400" /> Humidity
                    </span>
                    <span className="font-bold text-white">{cityA.current.humidity}%</span>
                  </div>

                  <div className="flex items-center justify-between py-1 border-b border-white/5">
                    <span className="text-slate-400 flex items-center gap-1.5">
                      <WindIcon className="w-3.5 h-3.5 text-cyan-400" /> Wind Velocity
                    </span>
                    <span className="font-bold text-white">{cityA.current.windSpeed} km/h</span>
                  </div>

                  <div className="flex items-center justify-between py-1 border-b border-white/5">
                    <span className="text-slate-400 flex items-center gap-1.5">
                      <ActivityIcon className="w-3.5 h-3.5 text-emerald-400" /> Air Quality (AQI)
                    </span>
                    <span className="font-bold text-emerald-400">{cityA.airQuality.aqi} ({cityA.airQuality.status})</span>
                  </div>

                  <div className="flex items-center justify-between py-1">
                    <span className="text-slate-400 flex items-center gap-1.5">
                      <SunIcon className="w-3.5 h-3.5 text-amber-400" /> Peak UV Exposure
                    </span>
                    <span className="font-bold text-amber-300">{cityA.current.uvIndex} / 11</span>
                  </div>
                </div>
              </div>

              {/* Station B (Comparison Target) */}
              <div className="p-5 rounded-3xl bg-slate-900/70 border border-purple-500/30 flex flex-col justify-between relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl pointer-events-none" />

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-purple-950 text-purple-300 border border-purple-500/30">
                      Station B (Target)
                    </span>
                    <span className="text-xs text-slate-400 font-mono">
                      {cityB.location.latitude.toFixed(1)}°, {cityB.location.longitude.toFixed(1)}°
                    </span>
                  </div>

                  <h4 className="text-2xl sm:text-3xl font-black text-white">{cityB.location.name}</h4>
                  <p className="text-xs text-slate-400">{cityB.location.country}</p>

                  <div className="my-5 flex items-center justify-between">
                    <div>
                      <div className="text-4xl sm:text-5xl font-black text-white">
                        {formatTemp(cityB.current.temperature, tempUnit)}
                      </div>
                      <p className="text-xs font-semibold text-purple-300 mt-1">
                        {cityB.current.weatherCondition} • Feels {formatTemp(cityB.current.feelsLike, tempUnit)}
                      </p>
                    </div>
                    <DynamicWeatherIcon
                      icon={getWeatherConditionMeta(cityB.current.weatherCode, cityB.current.isDay).icon}
                      className="w-14 h-14"
                    />
                  </div>
                </div>

                <div className="space-y-2.5 text-xs border-t border-white/5 pt-4">
                  <div className="flex items-center justify-between py-1 border-b border-white/5">
                    <span className="text-slate-400 flex items-center gap-1.5">
                      <DropletsIcon className="w-3.5 h-3.5 text-blue-400" /> Humidity
                    </span>
                    <span className="font-bold text-white">{cityB.current.humidity}%</span>
                  </div>

                  <div className="flex items-center justify-between py-1 border-b border-white/5">
                    <span className="text-slate-400 flex items-center gap-1.5">
                      <WindIcon className="w-3.5 h-3.5 text-cyan-400" /> Wind Velocity
                    </span>
                    <span className="font-bold text-white">{cityB.current.windSpeed} km/h</span>
                  </div>

                  <div className="flex items-center justify-between py-1 border-b border-white/5">
                    <span className="text-slate-400 flex items-center gap-1.5">
                      <ActivityIcon className="w-3.5 h-3.5 text-emerald-400" /> Air Quality (AQI)
                    </span>
                    <span className="font-bold text-emerald-400">{cityB.airQuality.aqi} ({cityB.airQuality.status})</span>
                  </div>

                  <div className="flex items-center justify-between py-1">
                    <span className="text-slate-400 flex items-center gap-1.5">
                      <SunIcon className="w-3.5 h-3.5 text-amber-400" /> Peak UV Exposure
                    </span>
                    <span className="font-bold text-amber-300">{cityB.current.uvIndex} / 11</span>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
