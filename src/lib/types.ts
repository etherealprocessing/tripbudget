/** The six budget "vibes" a traveler can choose from. */
export type Vibe =
  | "tropical"
  | "city"
  | "mountains"
  | "domestic"
  | "international"
  | "surprise";

export interface VibeMeta {
  id: Vibe;
  label: string;
  emoji: string;
  blurb: string;
}

/** Raw user input that drives a budget search. */
export interface SearchInput {
  origin: string; // IATA, e.g. "IAH"
  totalBudget: number; // all-in budget in USD (whole party)
  nights: number;
  dateRangeStart: string; // ISO date (YYYY-MM-DD)
  dateRangeEnd: string; // ISO date (YYYY-MM-DD)
  vibe: Vibe;
  includeRentalCar: boolean;
  travelers: number; // how many people traveling
}

export interface Destination {
  iata: string;
  city: string;
  country: string;
  region: string;
  vibes: Vibe[];
  lat: number;
  lng: number;
  emoji: string;
}

export type DataSource = "amadeus" | "travelpayouts" | "numbeo" | "mock";

export interface WeatherSnapshot {
  highF: number;
  lowF: number;
  condition: string;
  icon: string; // emoji
}

export interface CostBreakdown {
  flight: number; // round-trip per traveler
  flightTotal: number; // flight × travelers
  hotelNightly: number; // per room per night
  rooms: number; // rooms booked (2 travelers/room)
  hotelTotal: number; // nightly × nights × rooms
  dailySpend: number; // per person per day
  dailySpendTotal: number; // dailySpend × nights × travelers
  rentalCarDaily: number;
  rentalCarTotal: number; // one car for the party
  total: number; // all-in for the whole party
}

export interface BookingLinks {
  flight: string;
  hotel: string;
  car: string;
}

/** A single ranked trip option returned by the engine. */
export interface TripOption {
  id: string;
  destination: Destination;
  nights: number;
  travelers: number;
  departDate: string; // ISO
  returnDate: string; // ISO
  costs: CostBreakdown;
  budget: number;
  underBudget: number; // budget - total (can be negative pre-filter)
  valueScore: number;
  weather: WeatherSnapshot;
  hotelName: string;
  hotelStars: number;
  flightCarrier: string;
  links: BookingLinks;
  sources: {
    flights: DataSource;
    hotels: DataSource;
    dailySpend: DataSource;
  };
}

/** Full search result envelope (what /api/search returns and pages render). */
export interface SearchResult {
  input: SearchInput;
  options: TripOption[];
  generatedAt: string; // ISO timestamp
  cached: boolean;
  searchId?: string;
}
