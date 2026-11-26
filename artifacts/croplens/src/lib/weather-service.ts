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
  sprayAdvisory?: {
    suitable: boolean;
    reason: string;
  };
};

const WEATHER_CACHE_PREFIX = 'croplens-weather-coord-';
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes

export function conditionForCode(code: number): string {
  if (code === 0) return 'Clear sky';
  if (code === 1) return 'Mainly clear';
  if (code === 2) return 'Partly cloudy';
  if (code === 3) return 'Overcast';
  if ([45, 48].includes(code)) return 'Foggy';
  if ([51, 53, 55].includes(code)) return 'Drizzle';
  if ([56, 57].includes(code)) return 'Freezing drizzle';
  if ([61, 63, 65].includes(code)) return 'Rain';
  if ([66, 67].includes(code)) return 'Heavy rain';
  if ([71, 73, 75, 77].includes(code)) return 'Snow';
  if ([80, 81, 82].includes(code)) return 'Rain showers';
  if ([95, 96, 99].includes(code)) return 'Thunderstorm';
  return 'Mixed conditions';
}

function computeFarmingInterpretation(
  current: WeatherForecast['current'],
  today: WeatherForecast['days'][number] | undefined,
): { interpretation: string; sprayAdvisory: { suitable: boolean; reason: string } } {
  const rainProb = today?.rainProbability ?? 0;
  const rainfall = today?.rainfall ?? 0;
  const wind = current.windSpeed;
  const temp = current.temperature;

  let spraySuitable = true;
  let sprayReason = 'Calm winds and low rain risk make this a good window for foliar spray.';

  if (wind >= 20) {
    spraySuitable = false;
    sprayReason = `Wind speed is ${Math.round(wind)} km/h. High spray drift risk; wait for wind to drop below 15 km/h.`;
  } else if (rainProb >= 50 || rainfall >= 2) {
    spraySuitable = false;
    sprayReason = `${rainProb}% rain probability. Rain may wash off spray chemicals within 3–4 hours.`;
  } else if (temp >= 35) {
    spraySuitable = false;
    sprayReason = `High temperature (${Math.round(temp)}°C). Spraying in hot sun may cause chemical leaf burn; spray in early morning or late evening.`;
  }

  if (rainProb >= 70 || rainfall >= 10) {
    return {
      interpretation: '🌧️ Heavy rain expected · Delay irrigation and secure harvested grain bags.',
      sprayAdvisory: { suitable: spraySuitable, reason: sprayReason },
    };
  }
  if (rainProb >= 40 || rainfall >= 3) {
    return {
      interpretation: '🌦️ Moderate rain showers possible · Hold off on chemical spraying and excess watering.',
      sprayAdvisory: { suitable: spraySuitable, reason: sprayReason },
    };
  }
  if (temp >= 36 || (today && today.maxTemperature >= 38)) {
    return {
      interpretation: '☀️ High heat conditions · Maintain soil mulch and schedule irrigation in early morning or dusk.',
      sprayAdvisory: { suitable: spraySuitable, reason: sprayReason },
    };
  }
  if (wind >= 28) {
    return {
      interpretation: '💨 High wind speed · Stake tall crops (banana, papaya) and avoid spraying.',
      sprayAdvisory: { suitable: spraySuitable, reason: sprayReason },
    };
  }
  if (rainProb <= 15 && rainfall < 0.5) {
    return {
      interpretation: '☀️ Favorable dry weather · Excellent window for harvesting, weeding, and foliar treatments.',
      sprayAdvisory: { suitable: spraySuitable, reason: sprayReason },
    };
  }
  return {
    interpretation: '🌤️ Favorable field conditions · Suitable for routine weeding, monitoring, and field operations.',
    sprayAdvisory: { suitable: spraySuitable, reason: sprayReason },
  };
}

function getCacheKey(lat: number, lon: number): string {
  return `${WEATHER_CACHE_PREFIX}${lat.toFixed(2)}_${lon.toFixed(2)}`;
}

export const weatherService = {
  async getForecast(
    latitude: number,
    longitude: number,
    signal?: AbortSignal,
  ): Promise<WeatherForecast> {
    const latNum = Number(latitude);
    const lonNum = Number(longitude);
    if (Number.isNaN(latNum) || Number.isNaN(lonNum)) {
      throw new Error('Invalid coordinates supplied for weather request');
    }

    const params = new URLSearchParams({
      latitude: latNum.toFixed(4),
      longitude: lonNum.toFixed(4),
      timezone: 'auto',
      forecast_days: '6',
      current:
        'temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,wind_speed_10m',
      daily:
        'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max',
    });

    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?${params.toString()}`,
      { signal },
    );

    if (!response.ok) {
      throw new Error(`Weather service error: ${response.status} ${response.statusText}`);
    }

    const data = (await response.json()) as {
      timezone: string;
      current: Record<string, number>;
      daily: Record<string, Array<number | string>>;
      latitude: number;
      longitude: number;
    };

    const days = (data.daily.time || []).map((date, index) => ({
      date: String(date),
      weatherCode: Number(data.daily.weather_code[index]),
      condition: conditionForCode(Number(data.daily.weather_code[index])),
      rainProbability: Number(data.daily.precipitation_probability_max[index] ?? 0),
      rainfall: Number(data.daily.precipitation_sum[index] ?? 0),
      minTemperature: Number(data.daily.temperature_2m_min[index] ?? 0),
      maxTemperature: Number(data.daily.temperature_2m_max[index] ?? 0),
      windSpeed: Number(data.daily.wind_speed_10m_max[index] ?? 0),
    }));

    const current = {
      temperature: Number(data.current.temperature_2m ?? 0),
      feelsLike: Number(data.current.apparent_temperature ?? 0),
      humidity: Number(data.current.relative_humidity_2m ?? 0),
      windSpeed: Number(data.current.wind_speed_10m ?? 0),
      precipitation: Number(data.current.precipitation ?? 0),
      weatherCode: Number(data.current.weather_code ?? 0),
      condition: conditionForCode(Number(data.current.weather_code ?? 0)),
    };

    const { interpretation, sprayAdvisory } = computeFarmingInterpretation(current, days[0]);

    const forecastResult: WeatherForecast = {
      fetchedAt: Date.now(),
      latitude: data.latitude,
      longitude: data.longitude,
      timezone: data.timezone || 'Asia/Kolkata',
      current,
      days,
      interpretation,
      sprayAdvisory,
    };

    // Save to cache
    try {
      localStorage.setItem(getCacheKey(latNum, lonNum), JSON.stringify(forecastResult));
      localStorage.setItem('croplens-latest-weather', JSON.stringify(forecastResult));
    } catch {
      // Storage full or quota exceeded
    }

    return forecastResult;
  },

  getCached(latitude?: number, longitude?: number): WeatherForecast | null {
    try {
      if (typeof latitude === 'number' && typeof longitude === 'number') {
        const item = localStorage.getItem(getCacheKey(latitude, longitude));
        if (item) {
          const parsed = JSON.parse(item) as WeatherForecast;
          if (Date.now() - parsed.fetchedAt < CACHE_TTL_MS) {
            return parsed;
          }
        }
      }
      const latest = localStorage.getItem('croplens-latest-weather');
      if (latest) {
        const parsed = JSON.parse(latest) as WeatherForecast;
        if (Date.now() - parsed.fetchedAt < CACHE_TTL_MS) {
          return parsed;
        }
      }
      return null;
    } catch {
      return null;
    }
  },

  saveCached(forecast: WeatherForecast) {
    try {
      localStorage.setItem(
        getCacheKey(forecast.latitude, forecast.longitude),
        JSON.stringify(forecast),
      );
      localStorage.setItem('croplens-latest-weather', JSON.stringify(forecast));
    } catch {
      // ignore
    }
  },
};

/**
 * Standard reusable function to fetch weather strictly by latitude and longitude
 */
export async function getWeatherByCoordinates(
  latitude: number,
  longitude: number,
  signal?: AbortSignal,
): Promise<WeatherForecast> {
  return weatherService.getForecast(latitude, longitude, signal);
}
