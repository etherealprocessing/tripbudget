export interface Airport {
  iata: string;
  city: string;
  name: string;
  country: string;
}

/** Common departure airports for the origin autocomplete. Not exhaustive —
 * users can type any 3-letter IATA code and the search will accept it. */
export const AIRPORTS: Airport[] = [
  { iata: "IAH", city: "Houston", name: "George Bush Intercontinental", country: "USA" },
  { iata: "HOU", city: "Houston", name: "William P. Hobby", country: "USA" },
  { iata: "DFW", city: "Dallas", name: "Dallas/Fort Worth", country: "USA" },
  { iata: "AUS", city: "Austin", name: "Austin-Bergstrom", country: "USA" },
  { iata: "SAT", city: "San Antonio", name: "San Antonio Intl", country: "USA" },
  { iata: "ATL", city: "Atlanta", name: "Hartsfield-Jackson", country: "USA" },
  { iata: "JFK", city: "New York", name: "John F. Kennedy", country: "USA" },
  { iata: "LGA", city: "New York", name: "LaGuardia", country: "USA" },
  { iata: "EWR", city: "Newark", name: "Newark Liberty", country: "USA" },
  { iata: "BOS", city: "Boston", name: "Logan Intl", country: "USA" },
  { iata: "DCA", city: "Washington", name: "Reagan National", country: "USA" },
  { iata: "IAD", city: "Washington", name: "Dulles Intl", country: "USA" },
  { iata: "ORD", city: "Chicago", name: "O'Hare Intl", country: "USA" },
  { iata: "MDW", city: "Chicago", name: "Midway Intl", country: "USA" },
  { iata: "MIA", city: "Miami", name: "Miami Intl", country: "USA" },
  { iata: "FLL", city: "Fort Lauderdale", name: "Fort Lauderdale-Hollywood", country: "USA" },
  { iata: "MCO", city: "Orlando", name: "Orlando Intl", country: "USA" },
  { iata: "TPA", city: "Tampa", name: "Tampa Intl", country: "USA" },
  { iata: "DEN", city: "Denver", name: "Denver Intl", country: "USA" },
  { iata: "PHX", city: "Phoenix", name: "Sky Harbor", country: "USA" },
  { iata: "LAS", city: "Las Vegas", name: "Harry Reid Intl", country: "USA" },
  { iata: "LAX", city: "Los Angeles", name: "Los Angeles Intl", country: "USA" },
  { iata: "SAN", city: "San Diego", name: "San Diego Intl", country: "USA" },
  { iata: "SFO", city: "San Francisco", name: "San Francisco Intl", country: "USA" },
  { iata: "SJC", city: "San Jose", name: "Norman Y. Mineta", country: "USA" },
  { iata: "SEA", city: "Seattle", name: "Seattle-Tacoma", country: "USA" },
  { iata: "PDX", city: "Portland", name: "Portland Intl", country: "USA" },
  { iata: "SLC", city: "Salt Lake City", name: "Salt Lake City Intl", country: "USA" },
  { iata: "MSP", city: "Minneapolis", name: "Minneapolis-St. Paul", country: "USA" },
  { iata: "DTW", city: "Detroit", name: "Detroit Metro", country: "USA" },
  { iata: "PHL", city: "Philadelphia", name: "Philadelphia Intl", country: "USA" },
  { iata: "CLT", city: "Charlotte", name: "Charlotte Douglas", country: "USA" },
  { iata: "BNA", city: "Nashville", name: "Nashville Intl", country: "USA" },
  { iata: "RDU", city: "Raleigh", name: "Raleigh-Durham", country: "USA" },
  { iata: "MCI", city: "Kansas City", name: "Kansas City Intl", country: "USA" },
  { iata: "STL", city: "St. Louis", name: "Lambert Intl", country: "USA" },
  { iata: "HNL", city: "Honolulu", name: "Daniel K. Inouye", country: "USA" },
  { iata: "YYZ", city: "Toronto", name: "Pearson Intl", country: "Canada" },
  { iata: "YVR", city: "Vancouver", name: "Vancouver Intl", country: "Canada" },
  { iata: "LHR", city: "London", name: "Heathrow", country: "UK" },
  { iata: "CDG", city: "Paris", name: "Charles de Gaulle", country: "France" },
];

const AIRPORT_BY_IATA = new Map(AIRPORTS.map((a) => [a.iata, a]));

export function findAirport(iata: string): Airport | undefined {
  return AIRPORT_BY_IATA.get(iata.toUpperCase());
}

export function airportLabel(iata: string): string {
  const a = findAirport(iata);
  return a ? `${a.city} (${a.iata})` : iata.toUpperCase();
}
