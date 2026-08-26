'use client';

import React, { useState } from 'react';
import { HourlyForecastItem, TempUnit } from '../lib/types';
import { formatTemp, getWeatherConditionMeta } from '../lib/weatherUtils';
import { DynamicWeatherIcon, DropletsIcon, WindIcon } from './WeatherIcons';

interface HourlyForecastProps {
  hourly: HourlyForecastItem[];
  tempUnit: TempUnit;
}

export const HourlyForecast: React.FC<HourlyForecastProps> = ({ hourly, tempUnit }) => {
  const [activeTab, setActiveTab] = useState<'temp' | 'precip' | 'wind'>('temp');

  if (!hourly || hourly.length === 0) return null;

  // Calculate min and max for SVG graph
  const temps = hourly.map((h) => h.temp);
  const minTemp = Math.min(...temps);
  const maxTemp = Math.max(...temps);
  const tempRange = Math.max(1, maxTemp - minTemp);

  // SVG Chart Dimensions
  const svgWidth = hourly.length * 64;
  const svgHeight = 60;
  const paddingY = 12;

  // Generate SVG polyline path
  const points = hourly.map((item, idx) => {
    const x = idx * 64 + 32;
    const normalizedTemp = (item.temp - minTemp) / tempRange;
    const y = svgHeight - paddingY - normalizedTemp * (svgHeight - paddingY * 2);
    return `${x},${y}`;
  });

  const pathData = `M ${points.join(' L ')}`;
  const areaData = `M ${points[0]} L ${points.join(' L ')} L ${hourly.length * 64 - 32},${svgHeight} L 32,${svgHeight} Z`;

  return (
    <div className="w-full rounded-3xl glass-panel p-5 sm:p-6 border border-white/10">
      {/* Header with Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-cyan-400"></div>
          <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
            24-Hour Meteorological Trajectory
          </h3>
        </div>

        <div className="flex items-center bg-slate-900/90 border border-white/10 rounded-xl p-1 self-start sm:self-auto">
          <button
            onClick={() => setActiveTab('temp')}
            className={`px-3 py-1 text-xs font-semibold rounded-lg transition ${
              activeTab === 'temp' ? 'bg-cyan-500 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Temperature
          </button>
          <button
            onClick={() => setActiveTab('precip')}
            className={`px-3 py-1 text-xs font-semibold rounded-lg transition ${
              activeTab === 'precip' ? 'bg-blue-500 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Precipitation
          </button>
          <button
            onClick={() => setActiveTab('wind')}
            className={`px-3 py-1 text-xs font-semibold rounded-lg transition ${
              activeTab === 'wind' ? 'bg-indigo-500 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Wind Speed
          </button>
        </div>
      </div>

      {/* Scrollable Timeline */}
      <div className="overflow-x-auto pb-4 pt-1">
        <div className="min-w-max relative">
          {/* Temperature Sparkline Chart when temp tab is active */}
          {activeTab === 'temp' && (
            <div className="relative h-16 w-full mb-2">
              <svg width={svgWidth} height={svgHeight} className="overflow-visible">
                <defs>
                  <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                <path d={areaData} fill="url(#tempGradient)" />
                <path d={pathData} fill="none" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                {points.map((pt, i) => {
                  const [px, py] = pt.split(',');
                  return (
                    <circle
                      key={i}
                      cx={px}
                      cy={py}
                      r="3.5"
                      fill="#0f172a"
                      stroke="#38bdf8"
                      strokeWidth="2"
                    />
                  );
                })}
              </svg>
            </div>
          )}

          {/* Hourly Column Cards */}
          <div className="flex items-center gap-2">
            {hourly.map((item, idx) => {
              const meta = getWeatherConditionMeta(item.weatherCode, true);
              const isNow = idx === 0;

              return (
                <div
                  key={`${item.time}-${idx}`}
                  className={`w-16 flex flex-col items-center justify-between p-2.5 rounded-2xl border transition-all ${
                    isNow
                      ? 'bg-cyan-500/15 border-cyan-500/40 shadow-lg shadow-cyan-500/10'
                      : 'bg-slate-900/40 border-white/5 hover:border-white/20 hover:bg-slate-800/40'
                  }`}
                >
                  <span className={`text-[11px] font-semibold ${isNow ? 'text-cyan-400' : 'text-slate-400'}`}>
                    {item.hour}
                  </span>

                  <div className="my-2">
                    <DynamicWeatherIcon icon={meta.icon} className="w-6 h-6" />
                  </div>

                  {activeTab === 'temp' && (
                    <span className="text-sm font-bold text-white">
                      {formatTemp(item.temp, tempUnit)}
                    </span>
                  )}

                  {activeTab === 'precip' && (
                    <div className="flex flex-col items-center">
                      <span className="text-xs font-bold text-blue-400">{item.precipProb}%</span>
                      <div className="w-1.5 h-6 bg-slate-800 rounded-full mt-1 overflow-hidden">
                        <div
                          className="bg-blue-400 w-full rounded-full transition-all"
                          style={{ height: `${item.precipProb}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {activeTab === 'wind' && (
                    <div className="flex flex-col items-center gap-0.5">
                      <WindIcon className="w-3.5 h-3.5 text-indigo-400" />
                      <span className="text-[11px] font-bold text-indigo-300">
                        {item.windSpeed}k
                      </span>
                    </div>
                  )}

                  {item.precipProb > 20 && activeTab === 'temp' && (
                    <span className="flex items-center gap-0.5 text-[10px] text-cyan-400 mt-1 font-medium">
                      <DropletsIcon className="w-2.5 h-2.5" />
                      {item.precipProb}%
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
