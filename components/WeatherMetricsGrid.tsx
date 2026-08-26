'use client';

import React from 'react';
import { CompleteWeatherData, SpeedUnit } from '../lib/types';
import { formatSpeed, getUVInfo, getWindDirection } from '../lib/weatherUtils';
import {
  CompassIcon,
  GaugeIcon,
  EyeIcon,
  SunIcon,
  MoonIcon,
  ActivityIcon,
  WindIcon,
} from './WeatherIcons';

interface WeatherMetricsGridProps {
  data: CompleteWeatherData;
  speedUnit: SpeedUnit;
}

export const WeatherMetricsGrid: React.FC<WeatherMetricsGridProps> = ({ data, speedUnit }) => {
  const { current, airQuality, daily } = data;
  const today = daily[0] || { sunrise: '06:00', sunset: '19:30', moonPhase: 'Waxing Gibbous', moonIllumination: 75 };
  const uvInfo = getUVInfo(current.uvIndex);
  const windDir = getWindDirection(current.windDirection);

  // Approximate daylight progress percentage based on current hour
  const now = new Date();
  const currentHourDecimal = now.getHours() + now.getMinutes() / 60;
  const daylightProgress = Math.min(100, Math.max(0, ((currentHourDecimal - 6) / 14) * 100));

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 w-full">
      {/* Card 1: Air Quality Index Breakdown */}
      <div className="rounded-3xl glass-panel p-5 border border-white/10 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ActivityIcon className="w-4 h-4 text-emerald-400" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Air Quality Index</h4>
          </div>
          <span
            className="px-2.5 py-0.5 rounded-full text-xs font-bold"
            style={{ backgroundColor: `${airQuality.color}20`, color: airQuality.color }}
          >
            {airQuality.status}
          </span>
        </div>

        <div className="my-4 flex items-baseline gap-3">
          <span className="text-4xl font-extrabold text-white">{airQuality.aqi}</span>
          <span className="text-xs text-slate-400 font-medium">US AQI Standard</span>
        </div>

        {/* Pollutants mini bars */}
        <div className="grid grid-cols-4 gap-2 pt-2 border-t border-white/5 text-[11px]">
          <div className="bg-slate-900/60 p-2 rounded-xl border border-white/5">
            <p className="text-slate-400">PM2.5</p>
            <p className="font-bold text-slate-200">{airQuality.pm25} µg</p>
          </div>
          <div className="bg-slate-900/60 p-2 rounded-xl border border-white/5">
            <p className="text-slate-400">PM10</p>
            <p className="font-bold text-slate-200">{airQuality.pm10} µg</p>
          </div>
          <div className="bg-slate-900/60 p-2 rounded-xl border border-white/5">
            <p className="text-slate-400">NO₂</p>
            <p className="font-bold text-slate-200">{airQuality.no2}</p>
          </div>
          <div className="bg-slate-900/60 p-2 rounded-xl border border-white/5">
            <p className="text-slate-400">O₃</p>
            <p className="font-bold text-slate-200">{airQuality.o3}</p>
          </div>
        </div>

        <p className="text-[11px] text-slate-400 mt-3 italic">
          {airQuality.healthAdvice}
        </p>
      </div>

      {/* Card 2: UV Index & Solar Exposure */}
      <div className="rounded-3xl glass-panel p-5 border border-white/10 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <SunIcon className="w-4 h-4 text-amber-400" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">UV Index & Radiation</h4>
          </div>
          <span
            className="px-2.5 py-0.5 rounded-full text-xs font-bold"
            style={{ backgroundColor: `${uvInfo.color}20`, color: uvInfo.color }}
          >
            {uvInfo.label}
          </span>
        </div>

        <div className="my-4 flex items-baseline gap-2">
          <span className="text-4xl font-extrabold text-white">{current.uvIndex}</span>
          <span className="text-xs text-slate-400">of 11 (Peak index)</span>
        </div>

        {/* UV Progress Bar */}
        <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden my-1">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-amber-400 to-purple-500"
            style={{ width: `${Math.min(100, (current.uvIndex / 11) * 100)}%` }}
          />
        </div>

        <p className="text-xs text-slate-300 mt-3 font-medium">
          {uvInfo.advice}
        </p>
      </div>

      {/* Card 3: Wind Telemetry & Compass */}
      <div className="rounded-3xl glass-panel p-5 border border-white/10 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CompassIcon className="w-4 h-4 text-cyan-400" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Wind Dynamics</h4>
          </div>
          <span className="text-xs font-mono text-cyan-400 font-semibold">{windDir} ({current.windDirection}°)</span>
        </div>

        <div className="my-3 flex items-center justify-between">
          <div>
            <div className="text-3xl font-extrabold text-white">
              {formatSpeed(current.windSpeed, speedUnit)}
            </div>
            <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
              <WindIcon className="w-3.5 h-3.5 text-slate-400" />
              Gusts up to {formatSpeed(current.windGusts, speedUnit)}
            </p>
          </div>

          {/* Rotating Compass Graphic */}
          <div className="relative w-16 h-16 rounded-full border border-white/15 flex items-center justify-center bg-slate-900/60">
            <span className="absolute top-1 text-[8px] font-bold text-slate-400">N</span>
            <span className="absolute right-1 text-[8px] font-bold text-slate-400">E</span>
            <span className="absolute bottom-1 text-[8px] font-bold text-slate-400">S</span>
            <span className="absolute left-1 text-[8px] font-bold text-slate-400">W</span>
            <div
              className="w-8 h-8 flex items-center justify-center transition-transform duration-700 ease-out"
              style={{ transform: `rotate(${current.windDirection}deg)` }}
            >
              <div className="w-1 h-7 bg-gradient-to-t from-cyan-400 to-red-500 rounded-full" />
            </div>
          </div>
        </div>

        <div className="pt-2 border-t border-white/5 text-[11px] text-slate-400 flex items-center justify-between">
          <span>Beaufort Scale: Moderate</span>
          <span>Turbulence: Low</span>
        </div>
      </div>

      {/* Card 4: Atmospheric Pressure */}
      <div className="rounded-3xl glass-panel p-5 border border-white/10 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GaugeIcon className="w-4 h-4 text-indigo-400" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Barometric Pressure</h4>
          </div>
          <span className="text-xs text-indigo-400 font-semibold">1013 hPa Std</span>
        </div>

        <div className="my-4">
          <div className="text-3xl font-extrabold text-white">
            {current.pressure} <span className="text-base font-normal text-slate-400">hPa</span>
          </div>
          <p className="text-xs text-slate-300 mt-1">
            {current.pressure >= 1013 ? 'High pressure system (Stable atmospheric conditions)' : 'Low pressure trough (Unstable, potential precipitation)'}
          </p>
        </div>

        <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-400">
          <span>Relative Dew Point: <b>{current.dewPoint}°C</b></span>
          <span>Cloud Cover: <b>{current.cloudCover}%</b></span>
        </div>
      </div>

      {/* Card 5: Optical Visibility & Atmosphere */}
      <div className="rounded-3xl glass-panel p-5 border border-white/10 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <EyeIcon className="w-4 h-4 text-sky-400" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Optical Visibility</h4>
          </div>
          <span className="text-xs text-emerald-400 font-semibold">Clear Horizon</span>
        </div>

        <div className="my-4">
          <div className="text-3xl font-extrabold text-white">
            {current.visibility} <span className="text-base font-normal text-slate-400">km</span>
          </div>
          <p className="text-xs text-slate-300 mt-1">
            Excellent clarity. No dense haze or fog obstructing visual range.
          </p>
        </div>

        <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-400">
          <span>Aviation Flight Rules: <b>VFR Clear</b></span>
        </div>
      </div>

      {/* Card 6: Solar Arc & Lunar Ephemeris */}
      <div className="rounded-3xl glass-panel p-5 border border-white/10 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <SunIcon className="w-4 h-4 text-amber-400" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Celestial Ephemeris</h4>
          </div>
          <span className="text-xs text-amber-300 font-mono">{today.moonPhase}</span>
        </div>

        {/* Solar Arc Graphic */}
        <div className="my-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-200 mb-1">
            <span className="flex items-center gap-1">
              <SunIcon className="w-3.5 h-3.5 text-amber-400" /> Sunrise {today.sunrise}
            </span>
            <span className="flex items-center gap-1">
              <MoonIcon className="w-3.5 h-3.5 text-indigo-300" /> Sunset {today.sunset}
            </span>
          </div>

          <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden mt-2">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-500 via-orange-400 to-indigo-600"
              style={{ width: `${daylightProgress}%` }}
            />
          </div>
        </div>

        <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-400">
          <span>Lunar Illumination: <b>{today.moonIllumination}%</b></span>
          <span>Daylight Remaining: <b>Active</b></span>
        </div>
      </div>
    </div>
  );
};
