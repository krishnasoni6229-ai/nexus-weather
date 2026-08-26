'use client';

import React from 'react';
import { CompleteWeatherData, TempUnit, SpeedUnit } from '../lib/types';
import { formatTemp, formatSpeed, getWeatherConditionMeta } from '../lib/weatherUtils';
import { DynamicWeatherIcon, WindIcon, DropletsIcon, ActivityIcon, SparklesIcon } from './WeatherIcons';

interface WeatherHeroProps {
  data: CompleteWeatherData;
  tempUnit: TempUnit;
  speedUnit: SpeedUnit;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onShareSnapshot: () => void;
}

export const WeatherHero: React.FC<WeatherHeroProps> = ({
  data,
  tempUnit,
  speedUnit,
  isFavorite,
  onToggleFavorite,
  onShareSnapshot,
}) => {
  const { current, daily, location, airQuality, aiBriefing, lastUpdated } = data;
  const conditionMeta = getWeatherConditionMeta(current.weatherCode, current.isDay);
  const todayForecast = daily[0] || { maxTemp: current.temperature + 3, minTemp: current.temperature - 4 };

  return (
    <section className="relative w-full rounded-3xl overflow-hidden glass-panel p-5 sm:p-8 lg:p-10 border border-white/10 transition-all">
      {/* Ambient glowing backdrop */}
      <div
        className="absolute -top-24 -right-24 w-96 h-96 rounded-full blur-3xl pointer-events-none opacity-40 animate-glow-pulse"
        style={{ background: conditionMeta.glowColor }}
      />
      <div className="absolute -bottom-20 -left-20 w-80 h-80 rounded-full blur-3xl pointer-events-none opacity-25 bg-blue-500/20" />

      <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
        {/* Left Side: Location, Condition, Main Temp */}
        <div className="flex-1 space-y-4">
          {/* Top pill tags */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-white border border-white/15 backdrop-blur-md">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              {current.isDay ? 'Daytime Station' : 'Nighttime Station'}
            </span>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-slate-800/80 text-slate-300 border border-white/5">
              Updated {lastUpdated}
            </span>

            {/* Favorite Button */}
            <button
              onClick={onToggleFavorite}
              className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold transition border ${
                isFavorite
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  : 'bg-slate-800/60 text-slate-400 border-white/5 hover:text-white'
              }`}
              title="Bookmark City to Favorites"
            >
              {isFavorite ? '★ Saved to Hubs' : '☆ Save Station'}
            </button>

            {/* Share Snapshot */}
            <button
              onClick={onShareSnapshot}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-slate-800/60 text-slate-300 border border-white/5 hover:bg-slate-700 transition"
              title="Copy Weather Summary"
            >
              📋 Share Snapshot
            </button>
          </div>

          {/* Location Title */}
          <div>
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white flex items-center gap-3">
              {location.name}
              {location.countryCode && (
                <span className="text-base sm:text-lg font-mono font-medium px-2.5 py-0.5 rounded-xl bg-white/10 text-slate-300 border border-white/10">
                  {location.countryCode}
                </span>
              )}
            </h2>
            <p className="text-sm sm:text-base text-slate-400 mt-1">
              {[location.region, location.country].filter(Boolean).join(' • ')}
            </p>
          </div>

          {/* Large Temperature Display */}
          <div className="flex items-baseline gap-4 pt-2">
            <span className="text-6xl sm:text-8xl font-extrabold tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-white via-slate-100 to-slate-400">
              {formatTemp(current.temperature, tempUnit)}
            </span>
            <div className="flex flex-col text-slate-300 text-sm sm:text-base">
              <span className="font-semibold text-white">
                Feels like {formatTemp(current.feelsLike, tempUnit)}
              </span>
              <span className="text-slate-400 text-xs sm:text-sm font-mono">
                H: {formatTemp(todayForecast.maxTemp, tempUnit)} • L: {formatTemp(todayForecast.minTemp, tempUnit)}
              </span>
            </div>
          </div>

          {/* Condition Badge */}
          <div className="inline-flex items-center gap-3 px-4 py-2 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
            <DynamicWeatherIcon icon={conditionMeta.icon} className="w-7 h-7" />
            <span className="text-base sm:text-lg font-semibold text-white">
              {conditionMeta.label}
            </span>
          </div>
        </div>

        {/* Right Side: Quick Atmospheric Gauges Card */}
        <div className="w-full lg:w-96 flex flex-col gap-3">
          {/* AI Synopsis Card */}
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 backdrop-blur-md">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-400 mb-1.5">
              <SparklesIcon className="w-4 h-4" />
              AI Meteorological Briefing
            </div>
            <p className="text-xs text-slate-200 leading-relaxed font-medium">
              {aiBriefing.summary}
            </p>
            <div className="mt-2.5 pt-2.5 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-400">
              <span>🏃 Outdoor Score: <b className="text-emerald-400">{aiBriefing.outdoorFitnessScore}/100</b></span>
              <span>👕 {aiBriefing.clothingTip.slice(0, 24)}...</span>
            </div>
          </div>

          {/* Metric Quad Grid */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-3 rounded-2xl bg-slate-900/60 border border-white/5 flex items-center gap-3">
              <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
                <DropletsIcon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] text-slate-400 font-medium">Humidity</p>
                <p className="text-sm font-bold text-white">{current.humidity}%</p>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-slate-900/60 border border-white/5 flex items-center gap-3">
              <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400">
                <WindIcon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] text-slate-400 font-medium">Wind Flow</p>
                <p className="text-sm font-bold text-white">{formatSpeed(current.windSpeed, speedUnit)}</p>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-slate-900/60 border border-white/5 flex items-center gap-3">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
                <ActivityIcon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] text-slate-400 font-medium">Air Quality</p>
                <p className="text-sm font-bold text-emerald-400">{airQuality.status}</p>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-slate-900/60 border border-white/5 flex items-center gap-3">
              <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
                <DynamicWeatherIcon icon="Sun" className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] text-slate-400 font-medium">UV Index</p>
                <p className="text-sm font-bold text-white">{current.uvIndex} <span className="text-[10px] text-slate-400 font-normal">/ 11</span></p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
