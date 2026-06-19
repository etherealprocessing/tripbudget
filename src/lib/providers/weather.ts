import type { Destination, WeatherSnapshot } from "@/lib/types";
import { seededRandom } from "@/lib/utils";

const CONDITIONS: Array<{ condition: string; icon: string }> = [
  { condition: "Sunny", icon: "☀️" },
  { condition: "Mostly sunny", icon: "🌤️" },
  { condition: "Partly cloudy", icon: "⛅" },
  { condition: "Brief showers", icon: "🌦️" },
];

/**
 * Seasonal climate estimate for a destination + date. A deterministic model
 * from latitude + month (no external key) so a "weather snapshot" is always
 * available; swap in a climate-normals API later behind the same signature.
 */
export function getWeather(dest: Destination, iso: string): WeatherSnapshot {
  const month = new Date(iso + "T00:00:00").getMonth(); // 0-11
  const absLat = Math.abs(dest.lat);
  const northern = dest.lat >= 0;

  // Warm base near the equator, cooler toward the poles.
  const annualMeanHigh = 88 - absLat * 0.7;
  // Seasonal swing grows with latitude; peaks mid-summer per hemisphere.
  const swing = absLat * 0.55;
  const phase = northern ? 6.5 : 0.5; // warmest month
  const seasonal = swing * Math.cos(((month - phase) / 12) * 2 * Math.PI);

  const highF = Math.round(annualMeanHigh + seasonal);
  const lowF = Math.round(highF - 12 - absLat * 0.1);

  // Tropical places skew sunnier with occasional showers.
  const seed = `${dest.iata}-${month}-wx`;
  const idx =
    absLat < 25
      ? Math.floor(seededRandom(seed) * 4)
      : Math.floor(seededRandom(seed) * 3);
  const { condition, icon } = CONDITIONS[idx];

  return { highF, lowF, condition, icon };
}
