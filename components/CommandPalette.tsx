'use client';

import React, { useState, useEffect, useRef } from 'react';
import { LocationInfo, TempUnit } from '../lib/types';
import { POPULAR_CITIES } from '../lib/mockCities';
import { searchCities } from '../lib/weatherService';
import { SearchIcon, MapPinIcon, LayersIcon, ScaleIcon, Volume2Icon, VolumeXIcon, RefreshIcon } from './WeatherIcons';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectCity: (city: LocationInfo) => void;
  onOpenRadar: () => void;
  onOpenCompare: () => void;
  onToggleTempUnit: () => void;
  tempUnit: TempUnit;
  onToggleAudio: () => void;
  isAudioPlaying: boolean;
  onRefresh: () => void;
  recentCities: LocationInfo[];
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onSelectCity,
  onOpenRadar,
  onOpenCompare,
  onToggleTempUnit,
  tempUnit,
  onToggleAudio,
  isAudioPlaying,
  onRefresh,
  recentCities,
}) => {
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<LocationInfo[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
      setSearchResults([]);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!query.trim() || query.length < 2) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      const res = await searchCities(query);
      setSearchResults(res);
      setIsSearching(false);
    }, 200);

    return () => clearTimeout(timer);
  }, [query]);

  // Global shortcut Cmd+K or Ctrl+K or /
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else {
          // Open triggered by parent or toggler
        }
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 p-4 bg-black/80 backdrop-blur-xl animate-in fade-in duration-200">
      <div
        className="w-full max-w-2xl bg-slate-950/95 border border-white/20 rounded-3xl shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="p-4 border-b border-white/10 flex items-center gap-3">
          <SearchIcon className="w-5 h-5 text-cyan-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a city name, airport code, or command..."
            className="w-full bg-transparent text-slate-100 placeholder-slate-400 text-base outline-none font-medium"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="text-xs text-slate-400 hover:text-white px-2 py-1 bg-slate-900 rounded-lg"
            >
              Clear
            </button>
          )}
          <span className="text-[10px] font-mono text-slate-400 px-2 py-1 rounded bg-slate-900 border border-white/10">
            ESC
          </span>
        </div>

        {/* Results / Command Actions */}
        <div className="max-h-96 overflow-y-auto p-3 space-y-4">
          {/* Live Search Results */}
          {isSearching ? (
            <div className="py-8 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
              <RefreshIcon className="w-4 h-4 animate-spin text-cyan-400" />
              <span>Querying global satellite meteorological index...</span>
            </div>
          ) : searchResults.length > 0 ? (
            <div>
              <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                Found Locations
              </div>
              <div className="space-y-1 mt-1">
                {searchResults.map((city, idx) => (
                  <button
                    key={`${city.latitude}-${city.longitude}-${idx}`}
                    onClick={() => {
                      onSelectCity(city);
                      onClose();
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl hover:bg-cyan-500/15 text-left flex items-center justify-between text-slate-200 hover:text-white transition group"
                  >
                    <div className="flex items-center gap-3">
                      <MapPinIcon className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition" />
                      <div>
                        <p className="font-semibold text-sm text-white">{city.name}</p>
                        <p className="text-xs text-slate-400">
                          {[city.region, city.country].filter(Boolean).join(', ')}
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] font-mono text-slate-400">
                      {city.latitude.toFixed(2)}°, {city.longitude.toFixed(2)}°
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {/* Quick System Actions */}
          {!query && (
            <div>
              <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Quick Navigation & Tools
              </div>
              <div className="grid grid-cols-2 gap-1.5 mt-1">
                <button
                  onClick={() => {
                    onOpenRadar();
                    onClose();
                  }}
                  className="px-3 py-2.5 rounded-xl bg-slate-900/60 hover:bg-cyan-950/40 border border-white/5 hover:border-cyan-500/30 text-left flex items-center gap-2.5 transition text-xs font-semibold text-slate-200"
                >
                  <LayersIcon className="w-4 h-4 text-cyan-400" />
                  <span>Open Radar Doppler</span>
                </button>

                <button
                  onClick={() => {
                    onOpenCompare();
                    onClose();
                  }}
                  className="px-3 py-2.5 rounded-xl bg-slate-900/60 hover:bg-purple-950/40 border border-white/5 hover:border-purple-500/30 text-left flex items-center gap-2.5 transition text-xs font-semibold text-slate-200"
                >
                  <ScaleIcon className="w-4 h-4 text-purple-400" />
                  <span>Compare Cities Matrix</span>
                </button>

                <button
                  onClick={() => {
                    onToggleTempUnit();
                    onClose();
                  }}
                  className="px-3 py-2.5 rounded-xl bg-slate-900/60 hover:bg-white/10 border border-white/5 text-left flex items-center gap-2.5 transition text-xs font-semibold text-slate-200"
                >
                  <span className="font-mono text-cyan-300 font-bold">°{tempUnit === 'C' ? 'F' : 'C'}</span>
                  <span>Switch Unit to °{tempUnit === 'C' ? 'Fahrenheit' : 'Celsius'}</span>
                </button>

                <button
                  onClick={() => {
                    onToggleAudio();
                    onClose();
                  }}
                  className="px-3 py-2.5 rounded-xl bg-slate-900/60 hover:bg-emerald-950/40 border border-white/5 hover:border-emerald-500/30 text-left flex items-center gap-2.5 transition text-xs font-semibold text-slate-200"
                >
                  {isAudioPlaying ? (
                    <VolumeXIcon className="w-4 h-4 text-slate-400" />
                  ) : (
                    <Volume2Icon className="w-4 h-4 text-emerald-400" />
                  )}
                  <span>{isAudioPlaying ? 'Mute Ambience' : 'Play Rain Ambience'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Featured & Recent Stations */}
          {!query && (
            <div>
              <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Popular Weather Hubs
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 mt-1">
                {(recentCities.length > 0 ? recentCities : POPULAR_CITIES).slice(0, 6).map((city) => (
                  <button
                    key={`${city.latitude}-${city.name}`}
                    onClick={() => {
                      onSelectCity(city);
                      onClose();
                    }}
                    className="px-3 py-2 rounded-xl bg-slate-900/40 hover:bg-white/5 border border-white/5 text-left flex items-center justify-between transition text-xs"
                  >
                    <span className="font-medium text-white">{city.name}</span>
                    <span className="text-[10px] text-slate-400 font-mono">{city.countryCode || 'IN'}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer info bar */}
        <div className="px-4 py-2.5 bg-slate-900/80 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-400">
          <span>Navigate with <b>↑</b> <b>↓</b> keys, select with <b>Enter</b></span>
          <span className="font-mono text-cyan-400">NexusWeather Pro Engine</span>
        </div>
      </div>
    </div>
  );
};
