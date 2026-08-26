export interface CurrentWeather {
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  windDirection: number;
  windGusts: number;
  uvIndex: number;
  precipitation: number;
  weatherCode: number;
  weatherCondition: string;
  isDay: boolean;
  pressure: number;
  visibility: number;
  dewPoint: number;
  cloudCover: number;
}

export interface HourlyForecastItem {
  time: string;
  hour: string;
  temp: number;
  feelsLike: number;
  precipProb: number;
  weatherCode: number;
  windSpeed: number;
  humidity: number;
  uvIndex: number;
}

export interface DailyForecastItem {
  date: string;
  dayOfWeek: string;
  maxTemp: number;
  minTemp: number;
  weatherCode: number;
  weatherCondition: string;
  precipProb: number;
  uvIndex: number;
  windSpeedMax: number;
  sunrise: string;
  sunset: string;
  moonPhase: string;
  moonIllumination: number;
}

export interface AirQualityData {
  aqi: number;
  status: 'Good' | 'Moderate' | 'Unhealthy for Sensitive Groups' | 'Unhealthy' | 'Very Unhealthy' | 'Hazardous';
  color: string;
  pm25: number;
  pm10: number;
  no2: number;
  o3: number;
  co: number;
  so2: number;
  healthAdvice: string;
}

export interface WeatherAlert {
  id: string;
  severity: 'advisory' | 'warning' | 'severe' | 'watch';
  title: string;
  event: string;
  headline: string;
  description: string;
  effective: string;
  expires: string;
}

export interface AIBriefing {
  headline: string;
  summary: string;
  clothingTip: string;
  outdoorFitnessScore: number; // 0 - 100
  outdoorFitnessReason: string;
  travelImpact: 'Optimal' | 'Minor Delays' | 'Severe Weather Risk';
  bestHoursForOutdoors: string;
  sunProtectionLevel: 'None' | 'Moderate' | 'High' | 'Extreme';
}

export interface LocationInfo {
  id?: number | string;
  name: string;
  region?: string;
  country: string;
  countryCode?: string;
  latitude: number;
  longitude: number;
  timezone: string;
  localTime?: string;
  elevation?: number;
}

export interface CompleteWeatherData {
  location: LocationInfo;
  current: CurrentWeather;
  hourly: HourlyForecastItem[];
  daily: DailyForecastItem[];
  airQuality: AirQualityData;
  alerts: WeatherAlert[];
  aiBriefing: AIBriefing;
  lastUpdated: string;
}

export type TempUnit = 'C' | 'F';
export type SpeedUnit = 'kmh' | 'mph';
export type RadarLayer = 'precipitation' | 'temperature' | 'wind' | 'clouds';
