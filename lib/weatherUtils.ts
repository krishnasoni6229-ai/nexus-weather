export interface WeatherMeta {
  label: string;
  icon: string;
  bgGradient: string;
  glowColor: string;
  theme: 'clear-day' | 'clear-night' | 'cloudy' | 'rain' | 'thunderstorm' | 'snow' | 'fog';
}

export function getWeatherConditionMeta(code: number, isDay: boolean = true): WeatherMeta {
  switch (code) {
    case 0:
      return isDay
        ? {
            label: 'Clear Sky',
            icon: 'Sun',
            bgGradient: 'from-amber-500/20 via-sky-600/20 to-slate-950',
            glowColor: 'rgba(245, 158, 11, 0.25)',
            theme: 'clear-day',
          }
        : {
            label: 'Clear Night',
            icon: 'Moon',
            bgGradient: 'from-indigo-950 via-slate-900 to-slate-950',
            glowColor: 'rgba(99, 102, 241, 0.2)',
            theme: 'clear-night',
          };
    case 1:
    case 2:
      return isDay
        ? {
            label: 'Partly Cloudy',
            icon: 'CloudSun',
            bgGradient: 'from-sky-500/20 via-blue-900/20 to-slate-950',
            glowColor: 'rgba(56, 189, 248, 0.2)',
            theme: 'clear-day',
          }
        : {
            label: 'Partly Cloudy',
            icon: 'CloudMoon',
            bgGradient: 'from-indigo-900/30 via-slate-900 to-slate-950',
            glowColor: 'rgba(129, 140, 248, 0.15)',
            theme: 'clear-night',
          };
    case 3:
      return {
        label: 'Overcast',
        icon: 'Cloud',
        bgGradient: 'from-slate-700/20 via-zinc-800/30 to-slate-950',
        glowColor: 'rgba(148, 163, 184, 0.15)',
        theme: 'cloudy',
      };
    case 45:
    case 48:
      return {
        label: 'Fog / Mist',
        icon: 'CloudFog',
        bgGradient: 'from-emerald-950/20 via-slate-800/30 to-slate-950',
        glowColor: 'rgba(16, 185, 129, 0.15)',
        theme: 'fog',
      };
    case 51:
    case 53:
    case 55:
      return {
        label: 'Drizzle',
        icon: 'CloudDrizzle',
        bgGradient: 'from-cyan-900/25 via-blue-950/30 to-slate-950',
        glowColor: 'rgba(6, 182, 212, 0.2)',
        theme: 'rain',
      };
    case 61:
    case 63:
    case 65:
      return {
        label: 'Rain',
        icon: 'CloudRain',
        bgGradient: 'from-blue-900/30 via-slate-900 to-slate-950',
        glowColor: 'rgba(59, 130, 246, 0.25)',
        theme: 'rain',
      };
    case 71:
    case 73:
    case 75:
    case 77:
      return {
        label: 'Snow',
        icon: 'CloudSnow',
        bgGradient: 'from-sky-900/30 via-slate-900 to-slate-950',
        glowColor: 'rgba(224, 242, 254, 0.25)',
        theme: 'snow',
      };
    case 80:
    case 81:
    case 82:
      return {
        label: 'Heavy Rain Showers',
        icon: 'CloudRainWind',
        bgGradient: 'from-indigo-900/30 via-slate-950 to-slate-950',
        glowColor: 'rgba(99, 102, 241, 0.3)',
        theme: 'rain',
      };
    case 95:
    case 96:
    case 99:
      return {
        label: 'Severe Thunderstorm',
        icon: 'CloudLightning',
        bgGradient: 'from-purple-950/40 via-violet-900/20 to-slate-950',
        glowColor: 'rgba(168, 85, 247, 0.35)',
        theme: 'thunderstorm',
      };
    default:
      return {
        label: 'Clear',
        icon: 'Sun',
        bgGradient: 'from-sky-600/20 via-blue-900/20 to-slate-950',
        glowColor: 'rgba(56, 189, 248, 0.2)',
        theme: 'clear-day',
      };
  }
}

export function cToF(c: number): number {
  return Math.round((c * 9) / 5 + 32);
}

export function kmhToMph(kmh: number): number {
  return Math.round(kmh * 0.621371);
}

export function formatTemp(celsius: number, unit: 'C' | 'F'): string {
  if (unit === 'F') {
    return `${cToF(celsius)}°F`;
  }
  return `${Math.round(celsius)}°C`;
}

export function formatSpeed(kmh: number, unit: 'kmh' | 'mph'): string {
  if (unit === 'mph') {
    return `${kmhToMph(kmh)} mph`;
  }
  return `${Math.round(kmh)} km/h`;
}

export function getWindDirection(deg: number): string {
  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round(deg / 22.5) % 16;
  return directions[index];
}

export function getAQIInfo(aqi: number) {
  if (aqi <= 50) {
    return { status: 'Good', color: '#10B981', advice: 'Air quality is ideal for outdoor activities.' };
  } else if (aqi <= 100) {
    return { status: 'Moderate', color: '#FBBF24', advice: 'Air quality is acceptable; sensitive individuals should monitor symptoms.' };
  } else if (aqi <= 150) {
    return { status: 'Unhealthy for Sensitive Groups', color: '#F97316', advice: 'Sensitive groups should reduce prolonged outdoor exertion.' };
  } else if (aqi <= 200) {
    return { status: 'Unhealthy', color: '#EF4444', advice: 'Everyone may begin to experience health effects; limit prolonged outdoor exposure.' };
  } else if (aqi <= 300) {
    return { status: 'Very Unhealthy', color: '#8B5CF6', advice: 'Health alert: risk of health effects is increased for everyone.' };
  } else {
    return { status: 'Hazardous', color: '#701A75', advice: 'Emergency health warning: serious risk of respiratory illness.' };
  }
}

export function getUVInfo(uv: number) {
  if (uv < 3) return { label: 'Low', color: '#10B981', advice: 'No protection needed. Safe to stay outside.' };
  if (uv < 6) return { label: 'Moderate', color: '#FBBF24', advice: 'Wear sunglasses & SPF 30+ if outside.' };
  if (uv < 8) return { label: 'High', color: '#F97316', advice: 'Protection essential. Seek shade during midday.' };
  if (uv < 11) return { label: 'Very High', color: '#EF4444', advice: 'Extra protection required. Avoid direct sun 11am-4pm.' };
  return { label: 'Extreme', color: '#8B5CF6', advice: 'Take all precautions. Unprotected skin can burn in minutes.' };
}
