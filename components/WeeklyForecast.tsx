'use client';

import React, { useState } from 'react';
import { DailyForecastItem, TempUnit } from '../lib/types';
import { formatTemp, getWeatherConditionMeta } from '../lib/weatherUtils';
import { DynamicWeatherIcon, DropletsIcon, MoonIcon, SunIcon, WindIcon } from './WeatherIcons';

interface WeeklyForecastProps {
  daily: DailyForecastItem[];
  tempUnit: TempUnit;
}

export const WeeklyForecast: React.FC<WeeklyForecastProps> = ({ daily, tempUnit }) => {
  const [selectedDayIndex, setSelectedDayIndex] = useState<number | null>(0);

  if (!daily || daily.length === 0) return null;

  const allMins = daily.map((d) => d.minTemp);
  const allMaxs = daily.map((d) => d.maxTemp);
  const globalMin = Math.min(...allMins);
  const globalMax = Math.max(...allMaxs);
  const totalRange = Math.max(1, globalMax - globalMin);

  const activeDay = selectedDayIndex !== null ? daily[selectedDayIndex] : null;

  return (
    <div className="w-full rounded-3xl glass-panel p-5 sm:p-6 border border-white/10">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-blue-400"></div>
          <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
            8-Day Meteorological Outlook
          </h3>
        </div>
        <span className="text-xs text-slate-400 hidden sm:inline">Click any day to inspect details</span>
      </div>

      <div className="space-y-2.5">
        {daily.map((day, idx) => {
          const meta = getWeatherConditionMeta(day.weatherCode, true);
          const isSelected = selectedDayIndex === idx;

          const leftPercent = ((day.minTemp - globalMin) / totalRange) * 100;
          const widthPercent = Math.max(12, ((day.maxTemp - day.minTemp) / totalRange) * 100);

          return (
            <button
              key={`${day.date}-${idx}`}
              onClick={() => setSelectedDayIndex(isSelected ? null : idx)}
              className={`w-full text-left flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-2xl border transition-all ${
                isSelected
                  ? 'bg-slate-800/90 border-cyan-500/50 shadow-lg shadow-cyan-500/10 ring-1 ring-cyan-500/30'
                  : 'bg-slate-900/40 border-white/5 hover:border-white/20 hover:bg-slate-800/40'
              }`}
            >
              {/* Day & Condition */}
              <div className="flex items-center gap-3 w-full sm:w-48">
                <span className={`text-sm font-bold w-16 ${isSelected ? 'text-cyan-400' : 'text-slate-200'}`}>
                  {day.dayOfWeek}
                </span>

                <div className="flex items-center gap-2">
                  <DynamicWeatherIcon icon={meta.icon} className="w-5 h-5" />
                  <span className="text-xs font-medium text-slate-300 truncate max-w-[100px]">
                    {meta.label}
                  </span>
                </div>
              </div>

              {/* Precipitation chance */}
              <div className="flex items-center gap-1.5 w-24 my-1 sm:my-0">
                {day.precipProb > 0 ? (
                  <span className="flex items-center gap-1 text-xs font-semibold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-full">
                    <DropletsIcon className="w-3 h-3" />
                    {day.precipProb}%
                  </span>
                ) : (
                  <span className="text-xs text-slate-400 font-mono">0% rain</span>
                )}
              </div>

              {/* Temperature Bar */}
              <div className="flex-1 flex items-center gap-3 my-1.5 sm:my-0 w-full sm:w-auto">
                <span className="text-xs font-medium text-slate-400 w-9 text-right font-mono">
                  {formatTemp(day.minTemp, tempUnit)}
                </span>

                <div className="flex-1 h-2 bg-slate-950/80 rounded-full relative overflow-hidden">
                  <div
                    className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-blue-500 via-cyan-400 to-amber-400"
                    style={{
                      left: `${leftPercent}%`,
                      width: `${widthPercent}%`,
                    }}
                  />
                </div>

                <span className="text-xs font-bold text-white w-9 font-mono">
                  {formatTemp(day.maxTemp, tempUnit)}
                </span>
              </div>

              {/* Astronomical preview */}
              <div className="hidden lg:flex items-center gap-3 pl-4 border-l border-white/5 text-[11px] text-slate-400">
                <span className="flex items-center gap-1">
                  <SunIcon className="w-3.5 h-3.5 text-amber-400" />
                  {day.sunrise}
                </span>
                <span className="flex items-center gap-1">
                  <MoonIcon className="w-3.5 h-3.5 text-indigo-300" />
                  {day.moonPhase.split(' ')[0]}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Expanded Day Inspector Panel */}
      {activeDay && (
        <div className="mt-4 p-4 rounded-2xl bg-slate-900/90 border border-cyan-500/30 animate-in fade-in slide-in-from-top-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
            <h4 className="text-sm font-bold text-cyan-300 flex items-center gap-2">
              <span>📅 Detailed Ephemeris for {activeDay.dayOfWeek} ({activeDay.date})</span>
            </h4>
            <span className="text-xs text-slate-400">{activeDay.weatherCondition}</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-950/60 border border-white/5">
              <span className="text-slate-400">Thermal Envelope</span>
              <p className="font-bold text-white mt-1">
                {formatTemp(activeDay.minTemp, tempUnit)} → {formatTemp(activeDay.maxTemp, tempUnit)}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-slate-950/60 border border-white/5">
              <span className="text-slate-400">Solar Daylight</span>
              <p className="font-bold text-amber-300 mt-1">
                {activeDay.sunrise} – {activeDay.sunset}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-slate-950/60 border border-white/5">
              <span className="text-slate-400">Max Wind Gusts</span>
              <p className="font-bold text-cyan-300 mt-1">
                {activeDay.windSpeedMax} km/h
              </p>
            </div>
            <div className="p-3 rounded-xl bg-slate-950/60 border border-white/5">
              <span className="text-slate-400">Lunar Illumination</span>
              <p className="font-bold text-indigo-300 mt-1">
                {activeDay.moonPhase} ({activeDay.moonIllumination}%)
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
