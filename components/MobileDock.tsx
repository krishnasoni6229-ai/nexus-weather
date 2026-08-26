'use client';

import React from 'react';
import { TempUnit } from '../lib/types';
import { LayersIcon, ScaleIcon, Volume2Icon, VolumeXIcon, RefreshIcon, MapPinIcon } from './WeatherIcons';

interface MobileDockProps {
  onOpenRadar: () => void;
  onOpenCompare: () => void;
  tempUnit: TempUnit;
  onToggleTempUnit: () => void;
  isAudioPlaying: boolean;
  onToggleAudio: () => void;
  onRefresh: () => void;
  isLoading: boolean;
  onLocate: () => void;
}

export const MobileDock: React.FC<MobileDockProps> = ({
  onOpenRadar,
  onOpenCompare,
  tempUnit,
  onToggleTempUnit,
  isAudioPlaying,
  onToggleAudio,
  onRefresh,
  isLoading,
  onLocate,
}) => {
  return (
    <nav aria-label="Mobile Controls" className="md:hidden fixed bottom-4 left-4 right-4 z-40">
      <div className="bg-slate-950/85 backdrop-blur-2xl border border-white/15 rounded-2xl shadow-2xl p-2 flex items-center justify-around gap-1 text-slate-300">
        {/* Radar Map */}
        <button
          onClick={onOpenRadar}
          className="flex flex-col items-center justify-center p-2 rounded-xl hover:bg-cyan-500/10 active:scale-95 transition text-[10px] font-medium"
        >
          <LayersIcon className="w-5 h-5 text-cyan-400 mb-0.5" />
          <span>Radar</span>
        </button>

        {/* Compare */}
        <button
          onClick={onOpenCompare}
          className="flex flex-col items-center justify-center p-2 rounded-xl hover:bg-purple-500/10 active:scale-95 transition text-[10px] font-medium"
        >
          <ScaleIcon className="w-5 h-5 text-purple-400 mb-0.5" />
          <span>Compare</span>
        </button>

        {/* GPS Quick Locate */}
        <button
          onClick={onLocate}
          className="flex flex-col items-center justify-center p-2 rounded-xl hover:bg-emerald-500/10 active:scale-95 transition text-[10px] font-medium text-emerald-400"
        >
          <MapPinIcon className="w-5 h-5 mb-0.5" />
          <span>Locate</span>
        </button>

        {/* Sound Ambience */}
        <button
          onClick={onToggleAudio}
          className={`flex flex-col items-center justify-center p-2 rounded-xl active:scale-95 transition text-[10px] font-medium ${
            isAudioPlaying ? 'text-emerald-300' : 'text-slate-400'
          }`}
        >
          {isAudioPlaying ? (
            <Volume2Icon className="w-5 h-5 text-emerald-400 mb-0.5" />
          ) : (
            <VolumeXIcon className="w-5 h-5 mb-0.5" />
          )}
          <span>Audio</span>
        </button>

        {/* Unit Toggle */}
        <button
          onClick={onToggleTempUnit}
          className="flex flex-col items-center justify-center p-2 rounded-xl hover:bg-white/10 active:scale-95 transition text-[10px] font-bold text-white"
        >
          <span className="text-sm font-mono text-cyan-300">°{tempUnit}</span>
          <span className="text-[9px] text-slate-400">Unit</span>
        </button>

        {/* Refresh */}
        <button
          onClick={onRefresh}
          disabled={isLoading}
          className="flex flex-col items-center justify-center p-2 rounded-xl hover:bg-white/10 active:scale-95 transition text-[10px] font-medium text-slate-300 disabled:opacity-50"
        >
          <RefreshIcon className={`w-5 h-5 mb-0.5 ${isLoading ? 'animate-spin text-cyan-400' : ''}`} />
          <span>Sync</span>
        </button>
      </div>
    </nav>
  );
};
