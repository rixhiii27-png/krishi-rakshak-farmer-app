export type WeatherForecast = {
  fetchedAt: number;
  latitude: number;
  longitude: number;
  timezone: string;
  current: {
    temperature: number;
    feelsLike: number;
    humidity: number;
    windSpeed: number;
    precipitation: number;
    weatherCode: number;
    condition: string;
  };
  days: Array<{
    date: string;
    weatherCode: number;
    condition: string;
    rainProbability: number;
    rainfall: number;
    minTemperature: number;
    maxTemperature: number;
    windSpeed: number;
  }>;
  interpretation: string;
};

const WEATHER_CACHE_KEY = 'croplens-weather-cache';

function conditionForCode(code: number) {
  if (code === 0) return 'Clear sky';
  if ([1, 2, 3].includes(code)) return 'Partly cloudy';
  if ([45, 48].includes(code)) return 'Foggy';
  if ([51, 53, 55, 56, 57].includes(code)) return 'Drizzle';
  if ([61, 63, 65, 66, 67].includes(code)) return 'Rain';
  if ([71, 73, 75, 77].includes(code)) return 'Snow';
  if ([80, 81, 82].includes(code)) return 'Rain showers';
  if ([95, 96, 99].includes(code)) return 'Thunderstorm';
  return 'Mixed conditions';
}

function interpretationFor(
  current: WeatherForecast['current'],
  today: WeatherForecast['days'][number],
) {
  if (today.rainProbability >= 70 || today.rainfall >= 10) {
    return '🌧️ Rain likely today · 💧 Consider delaying irrigation';
  }
  if (current.temperature >= 36 || today.maxTemperature >= 38) {
    return '☀️ Very hot conditions · Check soil moisture and avoid midday field work';
  }
  if (current.windSpeed >= 35 || today.windSpeed >= 35) {
    return '💨 Strong wind possible · Avoid spraying until the wind settles';
  }
  if (today.rainProbability <= 20 && today.rainfall < 1) {
    return '☀️ Dry conditions expected · Check soil moisture before irrigation';
  }
  return '🌤️ A workable field day · Keep checking the next rain window';
}

export const weatherService = {
  async getForecast(latitude: number, longitude: number): Promise<WeatherForecast> {
    const params = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),
      timezone: 'auto',
      forecast_days: '6',
      current:
        'temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,wind_speed_10m',
      daily:
        'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max',
    });
    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?${params.toString()}`,
    );
    if (!response.ok) throw new Error('weather-unavailable');
    const data = (await response.json()) as {
      timezone: string;
      current: Record<string, number>;
      daily: Record<string, Array<number | string>>;
      latitude: number;
      longitude: number;
    };
    const days = data.daily.time.map((date, index) => ({
      date: String(date),
      weatherCode: Number(data.daily.weather_code[index]),
      condition: conditionForCode(Number(data.daily.weather_code[index])),
      rainProbability: Number(data.daily.precipitation_probability_max[index] ?? 0),
      rainfall: Number(data.daily.precipitation_sum[index] ?? 0),
      minTemperature: Number(data.daily.temperature_2m_min[index]),
      maxTemperature: Number(data.daily.temperature_2m_max[index]),
      windSpeed: Number(data.daily.wind_speed_10m_max[index] ?? 0),
    }));
    const current = {
      temperature: Number(data.current.temperature_2m),
      feelsLike: Number(data.current.apparent_temperature),
      humidity: Number(data.current.relative_humidity_2m),
      windSpeed: Number(data.current.wind_speed_10m),
      precipitation: Number(data.current.precipitation),
      weatherCode: Number(data.current.weather_code),
      condition: conditionForCode(Number(data.current.weather_code)),
    };
    return {
      fetchedAt: Date.now(),
      latitude: data.latitude,
      longitude: data.longitude,
      timezone: data.timezone,
      current,
      days,
      interpretation: interpretationFor(current, days[0]),
    };
  },

  getCached(): WeatherForecast | null {
    try {
      const cached = localStorage.getItem(WEATHER_CACHE_KEY);
      return cached ? (JSON.parse(cached) as WeatherForecast) : null;
    } catch {
      return null;
    }
  },

  saveCached(forecast: WeatherForecast) {
    try {
      localStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify(forecast));
    } catch {
      // The live response is still usable for this session.
    }
  },
};
