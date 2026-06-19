import type { Destination, Vibe, VibeMeta } from "./types";

export const VIBES: VibeMeta[] = [
  {
    id: "tropical",
    label: "Tropical Beach",
    emoji: "🏝️",
    blurb: "Sun, sand, and turquoise water",
  },
  {
    id: "city",
    label: "City Break",
    emoji: "🏙️",
    blurb: "Food, museums, nightlife",
  },
  {
    id: "mountains",
    label: "Mountains",
    emoji: "⛰️",
    blurb: "Peaks, trails, fresh air",
  },
  {
    id: "domestic",
    label: "Domestic",
    emoji: "🇺🇸",
    blurb: "No passport required",
  },
  {
    id: "international",
    label: "International",
    emoji: "🌍",
    blurb: "Go far, see the world",
  },
  {
    id: "surprise",
    label: "Surprise Me",
    emoji: "🎲",
    blurb: "We'll mix it all together",
  },
];

/**
 * Master destination catalog. `vibes` drives which searches surface a
 * destination; lat/lng feeds the weather snapshot. Codes follow the spec's
 * vibe→IATA mapping (city/metro codes where appropriate).
 */
export const DESTINATIONS: Destination[] = [
  // ── Tropical / Caribbean ──────────────────────────────────────────────
  { iata: "CUN", city: "Cancún", country: "Mexico", region: "Caribbean Coast", vibes: ["tropical", "international"], lat: 21.16, lng: -86.85, emoji: "🏖️" },
  { iata: "MBJ", city: "Montego Bay", country: "Jamaica", region: "Caribbean", vibes: ["tropical"], lat: 18.5, lng: -77.91, emoji: "🌴" },
  { iata: "NAS", city: "Nassau", country: "Bahamas", region: "Caribbean", vibes: ["tropical"], lat: 25.04, lng: -77.46, emoji: "🐚" },
  { iata: "BDA", city: "Hamilton", country: "Bermuda", region: "Atlantic", vibes: ["tropical"], lat: 32.3, lng: -64.79, emoji: "🩷" },
  { iata: "SJU", city: "San Juan", country: "Puerto Rico", region: "Caribbean", vibes: ["tropical", "domestic"], lat: 18.44, lng: -66.0, emoji: "🌺" },
  { iata: "PUJ", city: "Punta Cana", country: "Dominican Republic", region: "Caribbean", vibes: ["tropical"], lat: 18.57, lng: -68.36, emoji: "🥥" },
  { iata: "LIR", city: "Liberia", country: "Costa Rica", region: "Guanacaste", vibes: ["tropical"], lat: 10.59, lng: -85.54, emoji: "🦜" },
  { iata: "SJO", city: "San José", country: "Costa Rica", region: "Central Valley", vibes: ["tropical", "international"], lat: 9.99, lng: -84.21, emoji: "🌿" },
  { iata: "GCM", city: "Grand Cayman", country: "Cayman Islands", region: "Caribbean", vibes: ["tropical"], lat: 19.29, lng: -81.36, emoji: "🐠" },
  { iata: "AUA", city: "Oranjestad", country: "Aruba", region: "Caribbean", vibes: ["tropical"], lat: 12.5, lng: -70.01, emoji: "☀️" },
  { iata: "SXM", city: "St. Maarten", country: "Sint Maarten", region: "Caribbean", vibes: ["tropical"], lat: 18.04, lng: -63.11, emoji: "✈️" },

  // ── City breaks (mostly US) ───────────────────────────────────────────
  { iata: "NYC", city: "New York", country: "USA", region: "Northeast", vibes: ["city", "domestic"], lat: 40.71, lng: -74.01, emoji: "🗽" },
  { iata: "CHI", city: "Chicago", country: "USA", region: "Midwest", vibes: ["city", "domestic"], lat: 41.88, lng: -87.63, emoji: "🌭" },
  { iata: "LAX", city: "Los Angeles", country: "USA", region: "California", vibes: ["city", "domestic"], lat: 33.94, lng: -118.41, emoji: "🌆" },
  { iata: "LAS", city: "Las Vegas", country: "USA", region: "Nevada", vibes: ["city", "domestic"], lat: 36.08, lng: -115.15, emoji: "🎰" },
  { iata: "SEA", city: "Seattle", country: "USA", region: "Pacific NW", vibes: ["city", "domestic"], lat: 47.45, lng: -122.31, emoji: "☕" },
  { iata: "BOS", city: "Boston", country: "USA", region: "Northeast", vibes: ["city", "domestic"], lat: 42.37, lng: -71.02, emoji: "🦞" },
  { iata: "DCA", city: "Washington, D.C.", country: "USA", region: "Mid-Atlantic", vibes: ["city", "domestic"], lat: 38.85, lng: -77.04, emoji: "🏛️" },
  { iata: "ATL", city: "Atlanta", country: "USA", region: "Southeast", vibes: ["city", "domestic"], lat: 33.64, lng: -84.43, emoji: "🍑" },

  // ── Mountains ─────────────────────────────────────────────────────────
  { iata: "DEN", city: "Denver", country: "USA", region: "Colorado", vibes: ["mountains", "domestic"], lat: 39.74, lng: -104.99, emoji: "🏔️" },
  { iata: "SLC", city: "Salt Lake City", country: "USA", region: "Utah", vibes: ["mountains", "domestic"], lat: 40.76, lng: -111.89, emoji: "🎿" },
  { iata: "BOI", city: "Boise", country: "USA", region: "Idaho", vibes: ["mountains", "domestic"], lat: 43.62, lng: -116.21, emoji: "🌲" },
  { iata: "BZN", city: "Bozeman", country: "USA", region: "Montana", vibes: ["mountains", "domestic"], lat: 45.68, lng: -111.04, emoji: "🦬" },
  { iata: "ASE", city: "Aspen", country: "USA", region: "Colorado", vibes: ["mountains", "domestic"], lat: 39.19, lng: -106.82, emoji: "⛷️" },
  { iata: "JAC", city: "Jackson Hole", country: "USA", region: "Wyoming", vibes: ["mountains", "domestic"], lat: 43.48, lng: -110.76, emoji: "🐻" },

  // ── International (beyond tropical) ────────────────────────────────────
  { iata: "MEX", city: "Mexico City", country: "Mexico", region: "Central Mexico", vibes: ["international", "city"], lat: 19.43, lng: -99.13, emoji: "🌮" },
  { iata: "GDL", city: "Guadalajara", country: "Mexico", region: "Jalisco", vibes: ["international", "city"], lat: 20.67, lng: -103.35, emoji: "🪅" },
  { iata: "LHR", city: "London", country: "United Kingdom", region: "Europe", vibes: ["international", "city"], lat: 51.47, lng: -0.45, emoji: "🇬🇧" },
  { iata: "CDG", city: "Paris", country: "France", region: "Europe", vibes: ["international", "city"], lat: 49.01, lng: 2.55, emoji: "🥐" },
  { iata: "FCO", city: "Rome", country: "Italy", region: "Europe", vibes: ["international", "city"], lat: 41.8, lng: 12.25, emoji: "🏟️" },
  { iata: "BCN", city: "Barcelona", country: "Spain", region: "Europe", vibes: ["international", "city"], lat: 41.3, lng: 2.08, emoji: "🥘" },
  { iata: "LIS", city: "Lisbon", country: "Portugal", region: "Europe", vibes: ["international", "city"], lat: 38.77, lng: -9.13, emoji: "🚋" },
  { iata: "NRT", city: "Tokyo", country: "Japan", region: "Asia", vibes: ["international", "city"], lat: 35.76, lng: 140.39, emoji: "🗼" },
  { iata: "BKK", city: "Bangkok", country: "Thailand", region: "Asia", vibes: ["international", "city"], lat: 13.69, lng: 100.75, emoji: "🛺" },

  // ── Extra domestic favorites ──────────────────────────────────────────
  { iata: "HNL", city: "Honolulu", country: "USA", region: "Hawaii", vibes: ["domestic", "tropical"], lat: 21.32, lng: -157.92, emoji: "🌺" },
  { iata: "MCO", city: "Orlando", country: "USA", region: "Florida", vibes: ["domestic"], lat: 28.43, lng: -81.31, emoji: "🎢" },
  { iata: "SAN", city: "San Diego", country: "USA", region: "California", vibes: ["domestic", "city"], lat: 32.73, lng: -117.19, emoji: "🏄" },
  { iata: "PHX", city: "Phoenix", country: "USA", region: "Arizona", vibes: ["domestic"], lat: 33.43, lng: -112.01, emoji: "🌵" },
];

const DEST_BY_IATA = new Map(DESTINATIONS.map((d) => [d.iata, d]));

export function getDestination(iata: string): Destination | undefined {
  return DEST_BY_IATA.get(iata.toUpperCase());
}

/** Destinations whose vibe tags include the requested vibe ("surprise" = all). */
export function destinationsForVibe(vibe: Vibe): Destination[] {
  if (vibe === "surprise") return [...DESTINATIONS];
  return DESTINATIONS.filter((d) => d.vibes.includes(vibe));
}

export function vibeMeta(vibe: Vibe): VibeMeta {
  return VIBES.find((v) => v.id === vibe) ?? VIBES[0];
}
