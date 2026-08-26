'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { LocationInfo, CompleteWeatherData, TempUnit, SpeedUnit } from '../lib/types';
import { POPULAR_CITIES } from '../lib/mockCities';
import { fetchCompleteWeather, prefetchPopularCities, reverseGeocodeLocation } from '../lib/weatherService';
import { getWeatherConditionMeta } from '../lib/weatherUtils';

import { Header } from '../components/Header';
import { WeatherHero } from '../components/WeatherHero';
import { SevereAlerts } from '../components/SevereAlerts';
import { HourlyForecast } from '../components/HourlyForecast';
import { WeeklyForecast } from '../components/WeeklyForecast';
import { WeatherMetricsGrid } from '../components/WeatherMetricsGrid';
import { AIMeteorologist } from '../components/AIMeteorologist';
import { WeatherRadarModal } from '../components/WeatherRadarModal';
import { CityComparison } from '../components/CityComparison';
import { AudioAmbience } from '../components/AudioAmbience';
import { ToastNotification, ToastMessage } from '../components/ToastNotification';
import { CommandPalette } from '../components/CommandPalette';
import { MobileDock } from '../components/MobileDock';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { Footer } from '../components/Footer';
import { RefreshIcon } from '../components/WeatherIcons';

export default function Home() {
  const [currentLocation, setCurrentLocation] = useState<LocationInfo>(POPULAR_CITIES[0]);
  const [weatherData, setWeatherData] = useState<CompleteWeatherData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [tempUnit, setTempUnit] = useState<TempUnit>('C');
  const [speedUnit, setSpeedUnit] = useState<SpeedUnit>('kmh');
  const [isRadarOpen, setIsRadarOpen] = useState<boolean>(false);
  const [isCompareOpen, setIsCompareOpen] = useState<boolean>(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState<boolean>(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [dynamicHubs, setDynamicHubs] = useState<LocationInfo[]>(POPULAR_CITIES);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback((title: string, message: string, type: ToastMessage['type'] = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
    setToasts((prev) => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Handle selecting location & dynamically adding to Hubs bar
  const handleSelectLocation = useCallback((loc: LocationInfo) => {
    setCurrentLocation(loc);
    setDynamicHubs((prev) => {
      const exists = prev.some((h) => h.name.toLowerCase() === loc.name.toLowerCase());
      const updated = exists ? prev : [loc, ...prev.slice(0, 14)];
      try {
        localStorage.setItem('nexus_weather_hubs', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  }, []);

  // 1. Startup: Load saved preferences & Automatically Detect User Location
  useEffect(() => {
    try {
      const savedFavs = localStorage.getItem('nexus_weather_favorites');
      if (savedFavs) {
        setFavorites(JSON.parse(savedFavs));
      }
      const savedHubs = localStorage.getItem('nexus_weather_hubs');
      if (savedHubs) {
        const parsed: LocationInfo[] = JSON.parse(savedHubs);
        if (parsed.length > 0) {
          setDynamicHubs(parsed);
        }
      }
    } catch (e) {}

    // Pre-cache popular hubs for 0ms lag
    prefetchPopularCities();

    // Automatically detect exact user GPS location on startup
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          try {
            const resolved = await reverseGeocodeLocation(pos.coords.latitude, pos.coords.longitude);
            handleSelectLocation(resolved);
            addToast('Current Location Found', `Synchronized weather for ${resolved.name}, ${resolved.region || resolved.country}.`, 'success');
          } catch (e) {}
        },
        () => {
          // If denied, gracefully continue with default or stored location
        },
        { timeout: 7000, enableHighAccuracy: true, maximumAge: 120000 }
      );
    }
  }, [handleSelectLocation, addToast]);

  const removeHub = (e: React.MouseEvent, cityId: string | number | undefined, cityName: string) => {
    e.stopPropagation();
    setDynamicHubs((prev) => {
      const updated = prev.filter((h) => h.name !== cityName);
      try {
        localStorage.setItem('nexus_weather_hubs', JSON.stringify(updated));
      } catch (e) {}
      return updated.length > 0 ? updated : POPULAR_CITIES;
    });
    addToast('Hub Removed', `Removed ${cityName} from your active hubs bar.`, 'info');
  };

  const toggleFavorite = (cityName: string) => {
    setFavorites((prev) => {
      const updated = prev.includes(cityName) ? prev.filter((c) => c !== cityName) : [...prev, cityName];
      try {
        localStorage.setItem('nexus_weather_favorites', JSON.stringify(updated));
      } catch (e) {}
      if (updated.includes(cityName)) {
        addToast('Saved Station', `${cityName} pinned to favorites.`, 'success');
      } else {
        addToast('Removed Station', `${cityName} removed from favorites.`, 'info');
      }
      return updated;
    });
  };

  const shareSnapshot = () => {
    if (!weatherData) return;
    const text = `🌤️ ${weatherData.location.name}: ${weatherData.current.temperature}°C, ${weatherData.current.weatherCondition}. Air Quality: ${weatherData.airQuality.status}. Tracked live via NexusWeather.`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      addToast('Snapshot Copied', 'Weather telemetry copied to clipboard!', 'success');
    }
  };

  const loadWeather = useCallback(async (loc: LocationInfo, isManualRefresh: boolean = false) => {
    setIsLoading(true);
    try {
      const data = await fetchCompleteWeather(loc, isManualRefresh);
      setWeatherData(data);
      if (isManualRefresh) {
        addToast('Data Refreshed', `Synchronized latest sensor readings for ${loc.name}.`, 'success');
      }
    } catch (err) {
      addToast('Connection Notice', 'Utilized cached satellite data for uninterrupted viewing.', 'warning');
    } finally {
      setIsLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadWeather(currentLocation);
  }, [currentLocation, loadWeather]);

  // Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === 'c' || e.key === 'C') {
        setTempUnit((prev) => (prev === 'C' ? 'F' : 'C'));
        addToast('Unit Switched', `Displaying in °${tempUnit === 'C' ? 'F' : 'C'}`, 'info');
      } else if (e.key === 'r' || e.key === 'R') {
        loadWeather(currentLocation, true);
      } else if (e.key === 'm' || e.key === 'M') {
        setIsRadarOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentLocation, loadWeather, tempUnit, addToast]);

  const handleMobileLocate = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          try {
            const resolved = await reverseGeocodeLocation(pos.coords.latitude, pos.coords.longitude);
            handleSelectLocation(resolved);
            addToast('GPS Locked', `Located ${resolved.name}.`, 'success');
          } catch (e) {}
        },
        () => {
          addToast('Location Error', 'Unable to retrieve GPS coordinates.', 'warning');
        },
        { enableHighAccuracy: true, timeout: 6000 }
      );
    }
  };

  const conditionMeta = weatherData
    ? getWeatherConditionMeta(weatherData.current.weatherCode, weatherData.current.isDay)
    : { bgGradient: 'from-slate-950 via-slate-900 to-slate-950', theme: 'clear-day' };

  return (
    <ErrorBoundary>
      <div
        className={`min-h-screen flex flex-col bg-gradient-to-b ${conditionMeta.bgGradient} text-slate-100 selection:bg-cyan-500 selection:text-white transition-colors duration-1000 relative overflow-x-hidden pb-20 md:pb-0`}
      >
        {/* Background Particle Effects for Rain */}
        {conditionMeta.theme === 'rain' && (
          <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
            {Array.from({ length: 25 }).map((_, i) => (
              <div
                key={i}
                className="rain-particle w-[1px] h-10"
                style={{
                  left: `${(i * 4) % 100}%`,
                  top: `${(i * 7) % 50}%`,
                  animationDelay: `${(i * 0.15) % 1.5}s`,
                  animationDuration: `${0.8 + (i % 5) * 0.1}s`,
                }}
              />
            ))}
          </div>
        )}

        {/* Header */}
        <Header
          currentLocation={currentLocation}
          onSelectLocation={handleSelectLocation}
          tempUnit={tempUnit}
          onToggleTempUnit={() => setTempUnit((prev) => (prev === 'C' ? 'F' : 'C'))}
          onRefresh={() => loadWeather(currentLocation, true)}
          isLoading={isLoading}
          onOpenRadar={() => setIsRadarOpen(true)}
          onOpenCompare={() => setIsCompareOpen(true)}
          isAudioPlaying={isAudioPlaying}
          onToggleAudio={() => setIsAudioPlaying((prev) => !prev)}
          onShowToast={addToast}
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        />

        {/* Dynamic Global Hubs Pill Bar */}
        <div className="w-full max-w-7xl mx-auto px-4 lg:px-8 pt-4 pb-2 z-10">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 shrink-0 mr-1 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
              Live Hubs:
            </span>
            {dynamicHubs.map((city) => {
              const isFav = favorites.includes(city.name);
              const isActive = currentLocation.name === city.name;
              return (
                <button
                  key={`${city.id || city.name}-${city.latitude}`}
                  onClick={() => setCurrentLocation(city)}
                  className={`group px-3 py-1 rounded-full text-xs font-semibold shrink-0 transition-all border flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-cyan-500 text-white border-cyan-400 shadow-md shadow-cyan-500/20'
                      : 'bg-slate-900/60 text-slate-300 border-white/5 hover:border-white/20 hover:text-white'
                  }`}
                >
                  {isFav && <span className="text-amber-400 text-[10px]">★</span>}
                  <span>{city.name}</span>
                  {dynamicHubs.length > 2 && (
                    <span
                      onClick={(e) => removeHub(e, city.id, city.name)}
                      className="opacity-0 group-hover:opacity-100 hover:text-red-400 transition ml-0.5 text-[10px]"
                      title="Remove Hub"
                    >
                      ✕
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Content Area */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 lg:px-8 py-4 space-y-6 z-10">
          {isLoading && !weatherData ? (
            <div className="w-full py-40 flex flex-col items-center justify-center gap-4 text-center">
              <div className="relative">
                <RefreshIcon className="w-12 h-12 text-cyan-400 animate-spin" />
                <span className="absolute inset-0 rounded-full bg-cyan-400/20 blur-xl animate-pulse" />
              </div>
              <p className="text-base font-bold text-white tracking-wide">
                Connecting to Global Meteorological Satellites...
              </p>
              <p className="text-xs text-slate-400">
                Gathering atmospheric radar, air telemetry and weather vector fields
              </p>
            </div>
          ) : weatherData ? (
            <>
              {/* Severe Weather Alert Ticker */}
              <SevereAlerts alerts={weatherData.alerts} />

              {/* Weather Hero Card with Favorites & Share */}
              <WeatherHero
                data={weatherData}
                tempUnit={tempUnit}
                speedUnit={speedUnit}
                isFavorite={favorites.includes(weatherData.location.name)}
                onToggleFavorite={() => toggleFavorite(weatherData.location.name)}
                onShareSnapshot={shareSnapshot}
              />

              {/* AI Meteorologist Briefing Card */}
              <AIMeteorologist briefing={weatherData.aiBriefing} location={weatherData.location} />

              {/* 24-Hour Trajectory Curve & Forecast */}
              <HourlyForecast hourly={weatherData.hourly} tempUnit={tempUnit} />

              {/* Environmental Bento Metrics */}
              <WeatherMetricsGrid data={weatherData} speedUnit={speedUnit} />

              {/* 8-Day Extended Forecast with interactive day inspector */}
              <WeeklyForecast daily={weatherData.daily} tempUnit={tempUnit} />
            </>
          ) : null}
        </main>

        {/* Interactive Modals */}
        {weatherData && (
          <>
            <WeatherRadarModal
              isOpen={isRadarOpen}
              onClose={() => setIsRadarOpen(false)}
              location={weatherData.location}
            />
            <CityComparison
              isOpen={isCompareOpen}
              onClose={() => setIsCompareOpen(false)}
              baseCityData={weatherData}
              tempUnit={tempUnit}
            />
          </>
        )}

        {/* Mobile Floating Bottom Action Dock */}
        <MobileDock
          onOpenRadar={() => setIsRadarOpen(true)}
          onOpenCompare={() => setIsCompareOpen(true)}
          tempUnit={tempUnit}
          onToggleTempUnit={() => setTempUnit((prev) => (prev === 'C' ? 'F' : 'C'))}
          isAudioPlaying={isAudioPlaying}
          onToggleAudio={() => setIsAudioPlaying((prev) => !prev)}
          onRefresh={() => loadWeather(currentLocation, true)}
          isLoading={isLoading}
          onLocate={handleMobileLocate}
        />

        {/* Ambient Audio Synthesizer */}
        <AudioAmbience
          isPlaying={isAudioPlaying}
          weatherCondition={weatherData?.current.weatherCondition || 'Clear'}
        />

        {/* Global Command Palette (⌘K) */}
        <CommandPalette
          isOpen={isCommandPaletteOpen}
          onClose={() => setIsCommandPaletteOpen(false)}
          onSelectCity={handleSelectLocation}
          onOpenRadar={() => setIsRadarOpen(true)}
          onOpenCompare={() => setIsCompareOpen(true)}
          onToggleTempUnit={() => setTempUnit((prev) => (prev === 'C' ? 'F' : 'C'))}
          tempUnit={tempUnit}
          onToggleAudio={() => setIsAudioPlaying((prev) => !prev)}
          isAudioPlaying={isAudioPlaying}
          onRefresh={() => loadWeather(currentLocation, true)}
          recentCities={dynamicHubs}
        />

        {/* Toast Notifications System */}
        <ToastNotification toasts={toasts} onDismiss={dismissToast} />

        {/* Footer */}
        <Footer />
      </div>
    </ErrorBoundary>
  );
}
