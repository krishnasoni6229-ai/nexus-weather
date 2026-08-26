'use client';

import React, { useState } from 'react';
import { WeatherAlert } from '../lib/types';
import { ShieldAlertIcon } from './WeatherIcons';

interface SevereAlertsProps {
  alerts: WeatherAlert[];
}

export const SevereAlerts: React.FC<SevereAlertsProps> = ({ alerts }) => {
  const [isDismissed, setIsDismissed] = useState(false);

  if (!alerts || alerts.length === 0 || isDismissed) return null;

  const alert = alerts[0];
  const isSevere = alert.severity === 'severe';

  return (
    <div
      className={`w-full rounded-2xl p-4 border transition-all flex items-start justify-between gap-4 ${
        isSevere
          ? 'bg-red-950/40 border-red-500/40 text-red-200'
          : 'bg-amber-950/40 border-amber-500/40 text-amber-200'
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`p-2 rounded-xl shrink-0 ${
            isSevere ? 'bg-red-500/20 text-red-400' : 'bg-amber-500/20 text-amber-400'
          }`}
        >
          <ShieldAlertIcon className="w-5 h-5 animate-pulse" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h4 className="text-sm font-bold text-white uppercase tracking-wide">
              {alert.title}
            </h4>
            <span
              className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                isSevere ? 'bg-red-500/20 text-red-300' : 'bg-amber-500/20 text-amber-300'
              }`}
            >
              {alert.expires}
            </span>
          </div>
          <p className="text-xs mt-1 text-slate-200 leading-relaxed font-medium">
            {alert.headline}. {alert.description}
          </p>
        </div>
      </div>

      <button
        onClick={() => setIsDismissed(true)}
        className="text-xs text-slate-400 hover:text-white transition p-1"
        title="Dismiss Alert"
      >
        ✕
      </button>
    </div>
  );
};
