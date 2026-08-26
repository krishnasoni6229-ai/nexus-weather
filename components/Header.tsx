'use client';

import React, { useState, useEffect, useRef } from 'react';
import { LocationInfo, TempUnit } from '../lib/types';
import { POPULAR_CITIES } from '../lib/mockCities';
import { searchCities, reverseGeocodeLocation } from '../lib/weatherService';
import { SearchIcon, MapPinIcon, RefreshIcon, LayersIcon, ScaleIcon, Volume2Icon, VolumeXIcon } from './WeatherIcons';

interface HeaderProps {
  currentLocation: LocationInfo;
  onSelectLocation: (loc: LocationInfo) => void;
  tempUnit: TempUnit;
  onToggleTempUnit: () => void;
  onRefresh: () => void;
  isLoading: boolean;
  onOpenRadar: () => void;
  onOpenCompare: () => void;
  isAudioPlaying: boolean;
  onToggleAudio: () => void;
  onShowToast?: (title: string, message: string, type: 'info' | 'warning' | 'error' | 'success') => void;
  onOpenCommandPalette?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentLocation,
  onSelectLocation,
  tempUnit,
  onToggleTempUnit,
  onRefresh,
  isLoading,
  onOpenRadar,
  onOpenCompare,
  isAudioPlaying,
  onToggleAudio,
  onShowToast,
  onOpenCommandPalette,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<LocationInfo[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!searchQuery.trim() || searchQuery.length < 2) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      const results = await searchCities(searchQuery);
      setSearchResults(results);
      setIsSearching(false);
      setIsDropdownOpen(true);
    }, 250);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectCity = (loc: LocationInfo) => {
    onSelectLocation(loc);
    setSearchQuery('');
    setIsDropdownOpen(false);
  };

  const handleUseCurrentLocation = async () => {
    setIsLocating(true);

    if (!navigator.geolocation) {
      fallbackToIPLocation('Geolocation not supported on this device');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const resolved = await reverseGeocodeLocation(pos.coords.latitude, pos.coords.longitude);
          setIsLocating(false);
          onSelectLocation(resolved);
          if (onShowToast) {
            onShowToast('Location Detected', `Locked onto ${resolved.name}, ${resolved.region || resolved.country}.`, 'success');
          }
        } catch (e) {
          setIsLocating(false);
          onSelectLocation({
            id: 'current-gps',
            name: 'Local Station',
            region: 'GPS Coordinates',
            country: 'India',
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata',
          });
        }
      },
      async (err) => {
        // Fallback to IP-based location gracefully
        await fallbackToIPLocation(
          err.code === 1 ? 'Browser location access was denied' : 'GPS position currently unavailable'
        );
      },
      { timeout: 8000, enableHighAccuracy: true, maximumAge: 0 }
    );
  };

  const fallbackToIPLocation = async (reason: string) => {
    try {
      const res = await fetch('https://ipapi.co/json/').catch(() => null);
      if (res && res.ok) {
        const data = await res.json();
        if (data.city && data.latitude && data.longitude) {
          onSelectLocation({
            id: `ip-${data.city}`,
            name: data.city,
            region: data.region || '',
            country: data.country_name || '',
            countryCode: data.country_code || '',
            latitude: data.latitude,
            longitude: data.longitude,
            timezone: data.timezone || 'UTC',
          });
          setIsLocating(false);
          if (onShowToast) {
            onShowToast('IP Location Found', `Loaded approximate location for ${data.city} (${reason}).`, 'info');
          }
          return;
        }
      }
    } catch (e) {}

    setIsLocating(false);
    if (onShowToast) {
      onShowToast(
        'Location Access Denied',
        'Please allow location permission in your browser or select a city from the list.',
        'warning'
      );
    }
  };

  return (
    <header className="w-full z-40 sticky top-0 bg-slate-950/70 backdrop-blur-xl border-b border-white/10 px-4 lg:px-8 py-3.5 transition-all">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Brand & Live Telemetry Badge */}
        <div className="flex items-center justify-between w-full md:w-auto">
          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 shadow-lg shadow-cyan-500/20 text-white font-bold text-lg">
              <span className="tracking-tighter">NX</span>
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-lg text-white tracking-tight">
                  Nexus<span className="text-cyan-400">Weather</span>
                </h1>
                <span className="px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase bg-cyan-950/80 text-cyan-300 border border-cyan-500/30 rounded-full">
                  v2.4 Live
                </span>
              </div>
              <p className="text-xs text-slate-400 flex items-center gap-1">
                <MapPinIcon className="w-3.5 h-3.5 text-cyan-400 inline" />
                <span className="font-medium text-slate-200">{currentLocation.name}</span>
                {currentLocation.country && <span>, {currentLocation.country}</span>}
              </p>
            </div>
          </div>

          {/* Mobile controls */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={onToggleTempUnit}
              className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-800 border border-white/10 text-white"
            >
              °{tempUnit}
            </button>
            <button
              onClick={onRefresh}
              className="p-1.5 rounded-lg bg-slate-800 border border-white/10 text-slate-300"
              title="Refresh"
            >
              <RefreshIcon className={`w-4 h-4 ${isLoading ? 'animate-spin text-cyan-400' : ''}`} />
            </button>
          </div>
        </div>

        {/* Global Search with Autocomplete */}
        <div ref={searchRef} className="relative w-full md:max-w-md">
          <div className="relative flex items-center">
            <SearchIcon className="absolute left-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setIsDropdownOpen(true)}
              placeholder="Search 50,000+ global cities or airports..."
              className="w-full bg-slate-900/90 border border-white/10 focus:border-cyan-500/60 focus:ring-2 focus:ring-cyan-500/20 text-sm text-slate-100 placeholder-slate-400 pl-10 pr-24 py-2 rounded-xl transition outline-none"
            />
            <div className="absolute right-2 flex items-center gap-1">
              <button
                type="button"
                onClick={handleUseCurrentLocation}
                disabled={isLocating}
                className="p-1.5 text-xs text-slate-400 hover:text-cyan-400 hover:bg-slate-800 rounded-lg transition disabled:opacity-50"
                title="Detect GPS / Local Station"
              >
                <MapPinIcon className={`w-4 h-4 ${isLocating ? 'animate-bounce text-cyan-400' : ''}`} />
              </button>
              {onOpenCommandPalette && (
                <button
                  type="button"
                  onClick={onOpenCommandPalette}
                  className="text-[10px] bg-slate-800 hover:bg-slate-700 hover:text-cyan-300 px-1.5 py-0.5 rounded text-slate-300 border border-white/10 font-mono transition"
                  title="Open Spotlight Command Palette (⌘K)"
                >
                  ⌘K
                </button>
              )}
            </div>
          </div>

          {/* Autocomplete Dropdown */}
          {isDropdownOpen && (
            <div className="absolute left-0 right-0 top-full mt-2 bg-slate-900/95 backdrop-blur-2xl border border-white/15 rounded-xl shadow-2xl overflow-hidden z-50 max-h-80 overflow-y-auto">
              {isSearching ? (
                <div className="px-4 py-4 text-xs text-slate-400 flex items-center gap-2">
                  <RefreshIcon className="w-3.5 h-3.5 animate-spin text-cyan-400" />
                  Scanning meteorological radar database...
                </div>
              ) : searchResults.length > 0 ? (
                <div className="py-1">
                  <div className="px-3 py-1.5 text-[11px] font-semibold uppercase text-slate-400 tracking-wider">
                    Search Results
                  </div>
                  {searchResults.map((city, idx) => (
                    <button
                      key={`${city.latitude}-${city.longitude}-${idx}`}
                      onClick={() => handleSelectCity(city)}
                      className="w-full px-3.5 py-2.5 text-left flex items-center justify-between hover:bg-cyan-500/10 hover:text-cyan-300 transition text-sm text-slate-200 border-b border-white/5 last:border-0"
                    >
                      <div className="flex items-center gap-2.5">
                        <MapPinIcon className="w-4 h-4 text-cyan-400 shrink-0" />
                        <div>
                          <p className="font-medium text-white">{city.name}</p>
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
              ) : searchQuery.length >= 2 ? (
                <div className="px-4 py-4 text-xs text-slate-400 text-center">
                  No direct meteorological station match. Try searching city name.
                </div>
              ) : (
                <div className="p-2">
                  <div className="px-2 py-1.5 text-[11px] font-semibold uppercase text-slate-400 tracking-wider">
                    Featured Global Hubs
                  </div>
                  <div className="grid grid-cols-2 gap-1 mt-1">
                    {POPULAR_CITIES.slice(0, 6).map((city) => (
                      <button
                        key={city.id}
                        onClick={() => handleSelectCity(city)}
                        className="px-2.5 py-2 text-left rounded-lg hover:bg-white/5 transition flex items-center gap-2 text-xs text-slate-300"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
                        <span className="font-medium text-white">{city.name}</span>
                        <span className="text-[10px] text-slate-400 ml-auto">{city.countryCode}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Action Controls & Utilities */}
        <div className="hidden md:flex items-center gap-2.5">
          {/* Radar Map Toggle */}
          <button
            onClick={onOpenRadar}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-white/10 hover:border-cyan-500/40 hover:bg-cyan-950/30 text-xs font-medium text-slate-200 transition"
          >
            <LayersIcon className="w-4 h-4 text-cyan-400" />
            <span>Radar Map</span>
          </button>

          {/* City Compare Toggle */}
          <button
            onClick={onOpenCompare}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-white/10 hover:border-purple-500/40 hover:bg-purple-950/30 text-xs font-medium text-slate-200 transition"
          >
            <ScaleIcon className="w-4 h-4 text-purple-400" />
            <span>Compare</span>
          </button>

          {/* Soundscape Ambience Audio */}
          <button
            onClick={onToggleAudio}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition ${
              isAudioPlaying
                ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-300'
                : 'bg-slate-900/90 border-white/10 text-slate-300 hover:text-white'
            }`}
            title="Toggle Weather Ambience Soundscape"
          >
            {isAudioPlaying ? (
              <>
                <Volume2Icon className="w-4 h-4 text-emerald-400" />
                <span>Sound: On</span>
              </>
            ) : (
              <>
                <VolumeXIcon className="w-4 h-4 text-slate-400" />
                <span>Ambience</span>
              </>
            )}
          </button>

          {/* Unit Switcher */}
          <div className="flex items-center bg-slate-900 border border-white/10 rounded-xl p-0.5">
            <button
              onClick={() => tempUnit !== 'C' && onToggleTempUnit()}
              className={`px-2.5 py-1 text-xs font-bold rounded-lg transition ${
                tempUnit === 'C'
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              °C
            </button>
            <button
              onClick={() => tempUnit !== 'F' && onToggleTempUnit()}
              className={`px-2.5 py-1 text-xs font-bold rounded-lg transition ${
                tempUnit === 'F'
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              °F
            </button>
          </div>

          {/* Refresh Button */}
          <button
            onClick={onRefresh}
            disabled={isLoading}
            className="p-2 rounded-xl bg-slate-900/90 border border-white/10 hover:border-white/20 text-slate-300 hover:text-white transition disabled:opacity-50"
            title="Refresh Live Sensor Data"
          >
            <RefreshIcon className={`w-4 h-4 ${isLoading ? 'animate-spin text-cyan-400' : ''}`} />
          </button>
        </div>
      </div>
    </header>
  );
};
