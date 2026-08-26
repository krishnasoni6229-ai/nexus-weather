'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { RefreshIcon } from './WeatherIcons';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error caught by NexusWeather ErrorBoundary:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[50vh] flex flex-col items-center justify-center p-6 text-center">
          <div className="p-6 max-w-md w-full rounded-3xl glass-panel border border-red-500/30 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-red-500/20 text-red-400 mx-auto flex items-center justify-center text-xl font-bold">
              ⚠️
            </div>
            <h3 className="text-lg font-bold text-white">Meteorological Stream Interrupted</h3>
            <p className="text-xs text-slate-400">
              An unexpected telemetry rendering anomaly occurred. The system can safely reload from local cache.
            </p>
            <button
              onClick={() => {
                this.setState({ hasError: false, error: null });
                window.location.reload();
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-500 text-white text-xs font-bold shadow-lg shadow-cyan-500/20 hover:bg-cyan-400 transition"
            >
              <RefreshIcon className="w-4 h-4" />
              <span>Restore Safe State</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
