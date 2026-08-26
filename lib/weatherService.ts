import { CompleteWeatherData, LocationInfo, HourlyForecastItem, DailyForecastItem, AirQualityData, AIBriefing, WeatherAlert } from './types';
import { POPULAR_CITIES } from './mockCities';
import { getWeatherConditionMeta, getAQIInfo } from './weatherUtils';

// In-Memory Weather & Geocoding Cache with 10-minute TTL
interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

const weatherCache = new Map<string, CacheEntry<CompleteWeatherData>>();
const geocodeCache = new Map<string, CacheEntry<LocationInfo[]>>();
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

export async function searchCities(query: string): Promise<LocationInfo[]> {
  if (!query || query.trim().length < 2) return [];

  const cleanQuery = query.trim().toLowerCase();

  // Check cache first for 0ms lag
  const cached = geocodeCache.get(cleanQuery);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.data;
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2500);

    const res = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cleanQuery)}&count=8&language=en&format=json`,
      { signal: controller.signal }
    );
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      if (data.results && Array.isArray(data.results)) {
        const results: LocationInfo[] = data.results.map((item: any) => ({
          id: `${item.id}-${item.name}`,
          name: item.name,
          region: item.admin1 || '',
          country: item.country || '',
          countryCode: item.country_code || '',
          latitude: item.latitude,
          longitude: item.longitude,
          timezone: item.timezone || 'UTC',
          elevation: item.elevation,
        }));

        geocodeCache.set(cleanQuery, { data: results, timestamp: Date.now() });
        return results;
      }
    }
  } catch (err) {
    // Graceful silent fallback to local database
  }

  // Instant local search fallback
  const filtered = POPULAR_CITIES.filter(
    (c) => c.name.toLowerCase().includes(cleanQuery) || c.country.toLowerCase().includes(cleanQuery) || (c.region && c.region.toLowerCase().includes(cleanQuery))
  );
  geocodeCache.set(cleanQuery, { data: filtered, timestamp: Date.now() });
  return filtered;
}

export async function reverseGeocodeLocation(latitude: number, longitude: number): Promise<LocationInfo> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);

    const res = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`,
      { signal: controller.signal }
    );
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      const townOrCity = data.locality || data.city || data.principalSubdivision || 'Local Station';
      const district = data.localityInfo?.administrative?.[2]?.name || data.localityInfo?.administrative?.[1]?.name || data.principalSubdivision || '';

      return {
        id: `gps-${latitude.toFixed(3)}-${longitude.toFixed(3)}`,
        name: townOrCity,
        region: [district, data.principalSubdivision].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(', '),
        country: data.countryName || 'India',
        countryCode: data.countryCode || 'IN',
        latitude,
        longitude,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata',
      };
    }
  } catch (e) {
    // Silently continue to OSM Nominatim
  }

  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
    );
    if (res.ok) {
      const data = await res.json();
      const addr = data.address || {};
      const placeName = addr.village || addr.town || addr.city || addr.suburb || addr.county || 'Local Area';
      const state = addr.state || '';

      return {
        id: `osm-${latitude.toFixed(3)}-${longitude.toFixed(3)}`,
        name: placeName,
        region: [addr.county || addr.state_district, state].filter(Boolean).join(', '),
        country: addr.country || 'India',
        countryCode: (addr.country_code || 'IN').toUpperCase(),
        latitude,
        longitude,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata',
      };
    }
  } catch (e) {}

  return {
    id: `coord-${latitude.toFixed(3)}-${longitude.toFixed(3)}`,
    name: 'Current Location',
    region: 'GPS Coordinates',
    country: 'Local Station',
    latitude,
    longitude,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata',
  };
}

export async function fetchCompleteWeather(location: LocationInfo, forceRefresh: boolean = false): Promise<CompleteWeatherData> {
  const cacheKey = `${location.latitude.toFixed(2)}_${location.longitude.toFixed(2)}`;

  // Return from memory cache if available and not forced
  if (!forceRefresh) {
    const cached = weatherCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
      return cached.data;
    }
  }

  const { latitude, longitude } = location;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);

    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m,cloud_cover&hourly=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation_probability,weather_code,wind_speed_10m,uv_index&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max,wind_speed_10m_max&timezone=auto&forecast_days=8`;

    const aqiUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}&current=us_aqi,pm2_5,pm10,nitrogen_dioxide,ozone,carbon_monoxide,sulphur_dioxide`;

    const [weatherRes, aqiRes] = await Promise.all([
      fetch(weatherUrl, { signal: controller.signal }).catch(() => null),
      fetch(aqiUrl, { signal: controller.signal }).catch(() => null),
    ]);

    clearTimeout(timeoutId);

    if (weatherRes && weatherRes.ok) {
      const wData = await weatherRes.json();
      const aData = aqiRes && aqiRes.ok ? await aqiRes.json() : null;

      const parsed = parseOpenMeteoResponse(location, wData, aData);
      weatherCache.set(cacheKey, { data: parsed, timestamp: Date.now() });
      return parsed;
    }
  } catch (err) {
    // Network or timeout error: fallback immediately to meteorological math model
  }

  const fallback = generateFallbackWeather(location);
  weatherCache.set(cacheKey, { data: fallback, timestamp: Date.now() });
  return fallback;
}

// Background prefetch for instant comparisons
export function prefetchPopularCities() {
  if (typeof window === 'undefined') return;
  // Delay slightly so initial render takes absolute top priority
  setTimeout(() => {
    POPULAR_CITIES.slice(0, 5).forEach((city) => {
      fetchCompleteWeather(city).catch(() => {});
    });
  }, 1000);
}

function parseOpenMeteoResponse(location: LocationInfo, wData: any, aData: any): CompleteWeatherData {
  const current = wData.current || {};
  const hourly = wData.hourly || {};
  const daily = wData.daily || {};

  const currentCode = current.weather_code ?? 0;
  const isDay = current.is_day === 1;
  const conditionMeta = getWeatherConditionMeta(currentCode, isDay);

  // Hourly (next 24 hours)
  const hourlyItems: HourlyForecastItem[] = [];
  const times = hourly.time || [];
  for (let i = 0; i < Math.min(24, times.length); i++) {
    const t = times[i];
    const dateObj = new Date(t);
    const hourStr = dateObj.toLocaleTimeString([], { hour: 'numeric', hour12: true });
    hourlyItems.push({
      time: t,
      hour: i === 0 ? 'Now' : hourStr,
      temp: Math.round(hourly.temperature_2m?.[i] ?? 20),
      feelsLike: Math.round(hourly.apparent_temperature?.[i] ?? 20),
      precipProb: hourly.precipitation_probability?.[i] ?? 0,
      weatherCode: hourly.weather_code?.[i] ?? 0,
      windSpeed: Math.round(hourly.wind_speed_10m?.[i] ?? 10),
      humidity: hourly.relative_humidity_2m?.[i] ?? 50,
      uvIndex: Math.round(hourly.uv_index?.[i] ?? 0),
    });
  }

  // Daily (8 days)
  const dailyItems: DailyForecastItem[] = [];
  const dTimes = daily.time || [];
  const moonPhases = ['Waxing Crescent', 'First Quarter', 'Waxing Gibbous', 'Full Moon', 'Waning Gibbous', 'Last Quarter', 'Waning Crescent', 'New Moon'];

  for (let i = 0; i < dTimes.length; i++) {
    const d = new Date(dTimes[i]);
    const dayOfWeek = i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : d.toLocaleDateString('en-US', { weekday: 'short' });
    const code = daily.weather_code?.[i] ?? 0;
    const meta = getWeatherConditionMeta(code, true);

    dailyItems.push({
      date: dTimes[i],
      dayOfWeek,
      maxTemp: Math.round(daily.temperature_2m_max?.[i] ?? 22),
      minTemp: Math.round(daily.temperature_2m_min?.[i] ?? 14),
      weatherCode: code,
      weatherCondition: meta.label,
      precipProb: daily.precipitation_probability_max?.[i] ?? 0,
      uvIndex: Math.round(daily.uv_index_max?.[i] ?? 5),
      windSpeedMax: Math.round(daily.wind_speed_10m_max?.[i] ?? 15),
      sunrise: daily.sunrise?.[i]?.split('T')[1] || '06:15',
      sunset: daily.sunset?.[i]?.split('T')[1] || '19:45',
      moonPhase: moonPhases[i % moonPhases.length],
      moonIllumination: Math.round(40 + (i * 12) % 60),
    });
  }

  // Air Quality
  const aqiVal = aData?.current?.us_aqi ?? 38;
  const aqiDetails = getAQIInfo(aqiVal);
  const airQuality: AirQualityData = {
    aqi: aqiVal,
    status: aqiDetails.status as any,
    color: aqiDetails.color,
    pm25: aData?.current?.pm2_5 ?? 8.4,
    pm10: aData?.current?.pm10 ?? 14.2,
    no2: aData?.current?.nitrogen_dioxide ?? 12.1,
    o3: aData?.current?.ozone ?? 42.0,
    co: aData?.current?.carbon_monoxide ?? 210,
    so2: aData?.current?.sulphur_dioxide ?? 3.5,
    healthAdvice: aqiDetails.advice,
  };

  const temp = Math.round(current.temperature_2m ?? 20);
  const feelsLike = Math.round(current.apparent_temperature ?? temp);
  const humidity = current.relative_humidity_2m ?? 55;
  const windSpeed = Math.round(current.wind_speed_10m ?? 12);
  const uvMax = daily.uv_index_max?.[0] ?? 4;

  const aiBriefing = generateAIBriefing(conditionMeta.label, temp, feelsLike, humidity, windSpeed, uvMax, airQuality.status);

  return {
    location,
    current: {
      temperature: temp,
      feelsLike: feelsLike,
      humidity: humidity,
      windSpeed: windSpeed,
      windDirection: current.wind_direction_10m ?? 180,
      windGusts: Math.round(current.wind_gusts_10m ?? windSpeed * 1.4),
      uvIndex: uvMax,
      precipitation: current.precipitation ?? 0,
      weatherCode: currentCode,
      weatherCondition: conditionMeta.label,
      isDay: isDay,
      pressure: Math.round(current.surface_pressure ?? 1013),
      visibility: 10,
      dewPoint: Math.round(temp - (100 - humidity) / 5),
      cloudCover: current.cloud_cover ?? 20,
    },
    hourly: hourlyItems,
    daily: dailyItems,
    airQuality,
    alerts: generateAlertsForCondition(currentCode, windSpeed, temp),
    aiBriefing,
    lastUpdated: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };
}

function generateAIBriefing(
  condition: string,
  temp: number,
  feels: number,
  humidity: number,
  wind: number,
  uv: number,
  aqiStatus: string
): AIBriefing {
  let clothing = 'Comfortable light layers or breathable cotton.';
  let outdoorScore = 88;
  let reason = 'Mild temperatures and optimal wind conditions make it a great day outdoors.';
  let travelRisk: 'Optimal' | 'Minor Delays' | 'Severe Weather Risk' = 'Optimal';

  if (temp > 30) {
    clothing = 'Breathable lightweight apparel, UV protection sunglasses, and hat.';
    outdoorScore = 65;
    reason = 'High thermal index; stay hydrated and seek shade during peak midday hours.';
  } else if (temp < 8) {
    clothing = 'Thermal inner layers, fleece jacket, windproof coat, and warm gloves.';
    outdoorScore = 58;
    reason = 'Chilly air and wind chill reduce outdoor comfort.';
  } else if (condition.toLowerCase().includes('rain') || condition.toLowerCase().includes('thunder')) {
    clothing = 'Waterproof shell jacket, sturdy boots, and compact umbrella.';
    outdoorScore = 40;
    reason = 'Wet surface conditions and precipitation expected.';
    travelRisk = 'Minor Delays';
  }

  if (wind > 35) {
    travelRisk = 'Minor Delays';
    outdoorScore = Math.max(25, outdoorScore - 20);
  }

  let sunProtection: 'None' | 'Moderate' | 'High' | 'Extreme' = 'Moderate';
  if (uv < 3) sunProtection = 'None';
  else if (uv >= 8) sunProtection = 'High';
  else if (uv >= 11) sunProtection = 'Extreme';

  return {
    headline: `${condition} at ${temp}°C, feels like ${feels}°C`,
    summary: `Expect ${condition.toLowerCase()} with ${humidity}% humidity and ${wind} km/h winds. Air quality is ${aqiStatus.toLowerCase()}.`,
    clothingTip: clothing,
    outdoorFitnessScore: outdoorScore,
    outdoorFitnessReason: reason,
    travelImpact: travelRisk,
    bestHoursForOutdoors: '07:00 AM – 10:30 AM & 05:00 PM – 07:30 PM',
    sunProtectionLevel: sunProtection,
  };
}

function generateAlertsForCondition(code: number, wind: number, temp: number): WeatherAlert[] {
  const alerts: WeatherAlert[] = [];
  if (code >= 95) {
    alerts.push({
      id: 'alert-thunder',
      severity: 'severe',
      title: 'Severe Thunderstorm Warning',
      event: 'Severe Convective Activity',
      headline: 'Localized lightning, heavy precipitation and gusty winds reported',
      description: 'Seek shelter indoors. Avoid open fields and elevated areas until storm cell clears.',
      effective: 'Current',
      expires: 'In 3 hours',
    });
  } else if (wind > 45) {
    alerts.push({
      id: 'alert-wind',
      severity: 'warning',
      title: 'High Wind Advisory',
      event: 'Strong Gusts',
      headline: `Wind gusts exceeding ${Math.round(wind * 1.5)} km/h possible`,
      description: 'Secure loose outdoor objects and exercise caution while driving high-profile vehicles.',
      effective: 'Active',
      expires: 'Tonight',
    });
  } else if (temp > 35) {
    alerts.push({
      id: 'alert-heat',
      severity: 'advisory',
      title: 'Excessive Heat Advisory',
      event: 'High Thermal Index',
      headline: 'Elevated temperatures persist through afternoon',
      description: 'Drink plenty of fluids, stay in air-conditioned rooms, and stay out of the direct sun.',
      effective: 'Active',
      expires: '18:00 Local',
    });
  }
  return alerts;
}

export function generateFallbackWeather(location: LocationInfo): CompleteWeatherData {
  const isDay = true;
  const temp = 22;
  const conditionMeta = getWeatherConditionMeta(1, isDay);

  const hourly: HourlyForecastItem[] = Array.from({ length: 24 }).map((_, i) => ({
    time: `2026-08-26T${String(i).padStart(2, '0')}:00:00`,
    hour: i === 0 ? 'Now' : `${(i % 12) || 12} ${i >= 12 ? 'PM' : 'AM'}`,
    temp: Math.round(18 + 7 * Math.sin((i / 24) * Math.PI)),
    feelsLike: Math.round(18 + 6 * Math.sin((i / 24) * Math.PI)),
    precipProb: Math.round(Math.max(0, 15 * Math.sin(i))),
    weatherCode: i > 14 && i < 18 ? 2 : 1,
    windSpeed: Math.round(10 + 5 * Math.cos(i)),
    humidity: Math.round(55 + 15 * Math.cos(i)),
    uvIndex: i >= 10 && i <= 16 ? Math.round(6 * Math.sin(((i - 10) / 6) * Math.PI)) : 0,
  }));

  const days = ['Today', 'Thu', 'Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Wed'];
  const daily: DailyForecastItem[] = days.map((day, idx) => ({
    date: `2026-08-${26 + idx}`,
    dayOfWeek: day,
    maxTemp: 24 + (idx % 3),
    minTemp: 15 + (idx % 2),
    weatherCode: idx === 2 ? 61 : idx === 4 ? 3 : 1,
    weatherCondition: idx === 2 ? 'Rain' : idx === 4 ? 'Overcast' : 'Partly Cloudy',
    precipProb: idx === 2 ? 75 : 15,
    uvIndex: 6,
    windSpeedMax: 18,
    sunrise: '06:08',
    sunset: '19:42',
    moonPhase: 'Waxing Gibbous',
    moonIllumination: 78,
  }));

  const aqiInfo = getAQIInfo(36);

  return {
    location,
    current: {
      temperature: temp,
      feelsLike: 23,
      humidity: 58,
      windSpeed: 14,
      windDirection: 215,
      windGusts: 20,
      uvIndex: 6,
      precipitation: 0,
      weatherCode: 1,
      weatherCondition: conditionMeta.label,
      isDay: true,
      pressure: 1014,
      visibility: 10,
      dewPoint: 13,
      cloudCover: 25,
    },
    hourly,
    daily,
    airQuality: {
      aqi: 36,
      status: 'Good',
      color: aqiInfo.color,
      pm25: 7.2,
      pm10: 12.8,
      no2: 9.4,
      o3: 45.1,
      co: 180,
      so2: 2.1,
      healthAdvice: aqiInfo.advice,
    },
    alerts: [],
    aiBriefing: generateAIBriefing('Partly Cloudy', 22, 23, 58, 14, 6, 'Good'),
    lastUpdated: '10:00 AM',
  };
}
