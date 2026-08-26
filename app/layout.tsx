import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'NexusWeather | Next-Gen Meteorological Intelligence Studio',
  description:
    'Real-time hyper-local weather intelligence, AI meteorologist briefings, 24-hour trajectory curves, air quality indices, and spatial Doppler radar.',
  keywords: [
    'Weather App',
    'Meteorological Intelligence',
    'Open-Meteo',
    'Air Quality Index',
    'Doppler Radar',
    'Next.js 16',
    'Portfolio Project',
  ],
  authors: [{ name: 'NexusFolio Engineer' }],
  viewport: 'width=device-width, initial-scale=1, maximum-scale=5',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased dark">
      <body className="min-h-full flex flex-col bg-slate-950 text-slate-100 font-sans">
        {children}
      </body>
    </html>
  );
}
