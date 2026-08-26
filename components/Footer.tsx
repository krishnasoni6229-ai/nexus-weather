'use client';

import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full mt-16 border-t border-white/10 py-8 px-4 sm:px-8 bg-slate-950/80 text-xs text-slate-400">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400"></div>
          <span className="font-bold text-white">NexusWeather Intelligence Platform</span>
          <span className="text-slate-400">• High Performance Meteorological Studio</span>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-[11px]">
          <span>
            Data Source:{' '}
            <a
              href="https://open-meteo.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan-400 hover:underline font-semibold"
            >
              Open-Meteo Free API (Zero Keys)
            </a>
          </span>
          <span className="text-slate-700">|</span>
          <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 font-mono text-slate-300">
            Next.js 16 • React 19 • Tailwind v4
          </span>
        </div>
      </div>
    </footer>
  );
};
