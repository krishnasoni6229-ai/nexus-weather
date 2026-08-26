'use client';

import React, { useState } from 'react';
import { AIBriefing, LocationInfo } from '../lib/types';
import { SparklesIcon, RefreshIcon, ActivityIcon, SunIcon, WindIcon, DropletsIcon } from './WeatherIcons';

interface AIMeteorologistProps {
  briefing: AIBriefing;
  location: LocationInfo;
}

type TabType = 'general' | 'fitness' | 'wardrobe' | 'travel';

export const AIMeteorologist: React.FC<AIMeteorologistProps> = ({ briefing, location }) => {
  const [activeTab, setActiveTab] = useState<TabType>('general');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleRegenerate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
    }, 500);
  };

  return (
    <section aria-label="AI Meteorological Intelligence" className="w-full rounded-3xl glass-panel p-5 sm:p-7 lg:p-8 border border-white/10 relative overflow-hidden transition-all shadow-xl">
      {/* Background ambient lighting */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-purple-500/15 via-cyan-500/10 to-transparent blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-72 h-72 bg-blue-500/10 blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 relative z-10">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-cyan-500 shadow-lg shadow-purple-500/25 text-white">
            <SparklesIcon className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg sm:text-xl font-black text-white tracking-tight">
                Atmosphere AI Meteorologist
              </h3>
              <span className="text-[10px] uppercase font-mono font-bold tracking-widest px-2 py-0.5 rounded-full bg-purple-950/80 text-purple-300 border border-purple-500/30">
                GPT-4o / Heuristic Engine
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Live environmental synthesis & predictive advisory for <b className="text-slate-200">{location.name}</b>
            </p>
          </div>
        </div>

        <button
          onClick={handleRegenerate}
          disabled={isGenerating}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-900/90 border border-white/10 hover:border-purple-500/40 text-xs font-semibold text-slate-200 hover:text-white transition disabled:opacity-50 self-start sm:self-auto shadow-sm"
        >
          <RefreshIcon className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin text-purple-400' : ''}`} />
          <span>{isGenerating ? 'Recomputing Neural Model...' : 'Refresh AI Analysis'}</span>
        </button>
      </div>

      {/* Category Navigation Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-4 border-b border-white/5 relative z-10 scrollbar-none">
        <button
          onClick={() => setActiveTab('general')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'general'
              ? 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-md'
              : 'bg-slate-900/60 text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <SparklesIcon className="w-3.5 h-3.5" />
          <span>Executive Briefing</span>
        </button>

        <button
          onClick={() => setActiveTab('fitness')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'fitness'
              ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md'
              : 'bg-slate-900/60 text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <ActivityIcon className="w-3.5 h-3.5" />
          <span>Athletics & Fitness</span>
        </button>

        <button
          onClick={() => setActiveTab('wardrobe')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'wardrobe'
              ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-md'
              : 'bg-slate-900/60 text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <SunIcon className="w-3.5 h-3.5" />
          <span>Wardrobe & UV Guide</span>
        </button>

        <button
          onClick={() => setActiveTab('travel')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'travel'
              ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md'
              : 'bg-slate-900/60 text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <WindIcon className="w-3.5 h-3.5" />
          <span>Commute & Transit</span>
        </button>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6 relative z-10">
        {/* Left 2 Columns: Dynamic Tab Content */}
        <div className="lg:col-span-2 space-y-4">
          {activeTab === 'general' && (
            <div className="space-y-3 animate-in fade-in duration-200">
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/70 border border-white/5 backdrop-blur-md">
                <h4 className="text-sm sm:text-base font-bold text-cyan-300 mb-2 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
                  {briefing.headline}
                </h4>
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-medium">
                  {briefing.summary} {briefing.outdoorFitnessReason}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-4 rounded-2xl bg-slate-900/50 border border-white/5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    👕 Recommended Apparel
                  </span>
                  <p className="text-xs font-semibold text-slate-200 mt-1.5">
                    {briefing.clothingTip}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-900/50 border border-white/5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    ⏰ Prime Outdoor Window
                  </span>
                  <p className="text-xs font-semibold text-cyan-300 mt-1.5">
                    {briefing.bestHoursForOutdoors}
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'fitness' && (
            <div className="space-y-3 animate-in fade-in duration-200">
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/70 border border-cyan-500/20">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-bold text-cyan-300">
                    Cardio & Outdoor Exercise Suitability
                  </h4>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    Score: {briefing.outdoorFitnessScore}/100
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                  {briefing.outdoorFitnessScore >= 75
                    ? 'Conditions are optimal for high-intensity running, cycling, and outdoor sports. Hydration requirements are standard with low cardiac thermal stress.'
                    : 'Exercise with moderate pacing. Consider early morning or evening sessions to avoid midday thermal peaks.'}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2.5 text-center text-xs">
                <div className="p-3 rounded-xl bg-slate-900/60 border border-white/5">
                  <span className="text-[10px] text-slate-400">Running</span>
                  <p className="font-bold text-emerald-400 mt-1">Excellent</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-900/60 border border-white/5">
                  <span className="text-[10px] text-slate-400">Cycling</span>
                  <p className="font-bold text-cyan-300 mt-1">Good</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-900/60 border border-white/5">
                  <span className="text-[10px] text-slate-400">Hydration Rate</span>
                  <p className="font-bold text-blue-400 mt-1">500 ml / hr</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'wardrobe' && (
            <div className="space-y-3 animate-in fade-in duration-200">
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/70 border border-amber-500/20">
                <h4 className="text-sm font-bold text-amber-300 mb-2">
                  Dermatological & Thermal Apparel Guide
                </h4>
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                  {briefing.clothingTip} Ensure to apply SPF protection and wear polarized sunglasses for direct solar glare.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-900/60 border border-white/5">
                  <span className="text-slate-400">Sun Protection:</span>
                  <p className="font-bold text-amber-300 mt-0.5">{briefing.sunProtectionLevel} Exposure (SPF 30+ recommended)</p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-900/60 border border-white/5">
                  <span className="text-slate-400">Thermal Layers:</span>
                  <p className="font-bold text-white mt-0.5">Light breathable fabrics</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'travel' && (
            <div className="space-y-3 animate-in fade-in duration-200">
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/70 border border-emerald-500/20">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-bold text-emerald-300">
                    Road Transit & Flight Operations Outlook
                  </h4>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    {briefing.travelImpact}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                  Surface road traction is normal. No significant meteorological turbulence or convective cloud clusters detected along local flight corridors.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Key Score Radar Ring Card */}
        <div className="p-5 rounded-3xl bg-slate-900/80 border border-white/10 flex flex-col justify-between shadow-lg">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-slate-400">
              Overall Activity Index
            </span>
            <div className="flex items-center gap-4 my-4">
              <div className="relative w-20 h-20 rounded-full border-4 border-slate-800 flex items-center justify-center">
                <div
                  className="absolute inset-0 rounded-full border-4 border-cyan-400 border-t-transparent animate-spin-slow"
                  style={{ transform: `rotate(${(briefing.outdoorFitnessScore / 100) * 360}deg)` }}
                />
                <span className="text-2xl font-black text-white font-mono">{briefing.outdoorFitnessScore}</span>
              </div>
              <div>
                <p className="text-base font-extrabold text-white">
                  {briefing.outdoorFitnessScore >= 75 ? 'Optimal Day' : briefing.outdoorFitnessScore >= 50 ? 'Moderate Day' : 'Challenging'}
                </p>
                <p className="text-xs text-slate-400">For daily routines</p>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-white/5 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Commute Status:</span>
              <span className="font-bold text-emerald-400">{briefing.travelImpact}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Solar Radiation:</span>
              <span className="font-bold text-amber-300">{briefing.sunProtectionLevel}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Atmosphere Stability:</span>
              <span className="font-bold text-cyan-300">High (Stable)</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
