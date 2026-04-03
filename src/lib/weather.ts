export interface DayWeather {
  date: string; // "YYYY-MM-DD"
  tempMax: number;
  tempMin: number;
  code: number;
}

// WMO weather interpretation codes → emoji + label
export function weatherIcon(code: number): string {
  if (code === 0) return "☀️";
  if (code <= 2) return "🌤️";
  if (code === 3) return "☁️";
  if (code <= 48) return "🌫️";
  if (code <= 55) return "🌦️";
  if (code <= 67) return "🌧️";
  if (code <= 77) return "❄️";
  if (code <= 82) return "🌧️";
  if (code <= 84) return "🌨️";
  return "⛈️";
}

export function weatherLabel(code: number): string {
  if (code === 0) return "Céu limpo";
  if (code <= 2) return "Parcialmente nublado";
  if (code === 3) return "Nublado";
  if (code <= 48) return "Neblina";
  if (code <= 55) return "Garoa";
  if (code <= 67) return "Chuva";
  if (code <= 77) return "Neve";
  if (code <= 82) return "Pancadas de chuva";
  if (code <= 84) return "Neve";
  return "Tempestade";
}

// Geocode a city name via Open-Meteo geocoding (free, no key)
export async function geocodeCity(city: string): Promise<{ lat: number; lng: number } | null> {
  try {
    const res = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=pt&format=json`
    );
    const data = await res.json();
    const r = data.results?.[0];
    if (!r) return null;
    return { lat: r.latitude, lng: r.longitude };
  } catch {
    return null;
  }
}

function toYMD(d: Date): string {
  return d.toISOString().slice(0, 10);
}

// Fetch weather for a specific date range from Open-Meteo (free, no key)
// Works for past dates (historical) and up to 16 days ahead (forecast)
export async function fetchWeatherForDates(
  lat: number,
  lng: number,
  dates: string[]
): Promise<DayWeather[]> {
  if (dates.length === 0) return [];

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStr = toYMD(today);

  const sorted = [...dates].sort();
  const rangeStart = sorted[0];
  const rangeEnd = sorted[sorted.length - 1];

  // Limit future dates to today + 16 days (API limit)
  const maxFuture = new Date(today);
  maxFuture.setDate(maxFuture.getDate() + 16);
  const maxFutureStr = toYMD(maxFuture);

  const endStr = rangeEnd > maxFutureStr ? maxFutureStr : rangeEnd;

  // If all dates are beyond forecast window, return empty
  if (rangeStart > maxFutureStr) return [];

  try {
    const isPast = rangeStart < todayStr;
    const isFuture = endStr >= todayStr;

    const results: DayWeather[] = [];

    // Fetch historical data if needed (past dates)
    if (isPast) {
      const histEnd = endStr < todayStr ? endStr : toYMD(new Date(today.getTime() - 86400000));
      const res = await fetch(
        `https://archive-api.open-meteo.com/v1/archive?latitude=${lat}&longitude=${lng}` +
        `&start_date=${rangeStart}&end_date=${histEnd}` +
        `&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto`
      );
      const data = await res.json();
      const hDates: string[] = data.daily?.time ?? [];
      const hMax: number[] = data.daily?.temperature_2m_max ?? [];
      const hMin: number[] = data.daily?.temperature_2m_min ?? [];
      const hCodes: number[] = data.daily?.weather_code ?? [];
      hDates.forEach((d, i) => {
        results.push({ date: d, tempMax: Math.round(hMax[i]), tempMin: Math.round(hMin[i]), code: hCodes[i] });
      });
    }

    // Fetch forecast if needed (today and future)
    if (isFuture) {
      const forecastStart = rangeStart > todayStr ? rangeStart : todayStr;
      const res = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}` +
        `&start_date=${forecastStart}&end_date=${endStr}` +
        `&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto`
      );
      const data = await res.json();
      const fDates: string[] = data.daily?.time ?? [];
      const fMax: number[] = data.daily?.temperature_2m_max ?? [];
      const fMin: number[] = data.daily?.temperature_2m_min ?? [];
      const fCodes: number[] = data.daily?.weather_code ?? [];
      fDates.forEach((d, i) => {
        if (!results.find((r) => r.date === d)) {
          results.push({ date: d, tempMax: Math.round(fMax[i]), tempMin: Math.round(fMin[i]), code: fCodes[i] });
        }
      });
    }

    return results;
  } catch {
    return [];
  }
}
