import { z } from "zod";

// Accepts 1-3 comma-separated IATA codes, normalises to uppercase comma-joined string.
const originsField = z
  .string()
  .transform((v) => {
    const codes = v
      .toUpperCase()
      .split(",")
      .map((s) => s.trim())
      .filter((s) => /^[A-Z]{3}$/.test(s));
    const seen = new Set<string>();
    const unique = codes.filter((c) => (seen.has(c) ? false : (seen.add(c), true)));
    return unique.slice(0, 3).join(",");
  })
  .refine((v) => /^[A-Z]{3}(,[A-Z]{3}){0,2}$/.test(v), {
    message: "Enter 1–3 valid 3-letter airport codes",
  });

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date");

export const searchInputSchema = z
  .object({
    origin: originsField,
    totalBudget: z.coerce.number().int().min(200).max(50000),
    nights: z.coerce.number().int().min(2).max(30),
    dateRangeStart: isoDate,
    dateRangeEnd: isoDate,
    vibe: z.enum([
      "tropical",
      "city",
      "mountains",
      "domestic",
      "international",
      "surprise",
    ]),
    includeRentalCar: z.coerce.boolean().default(false),
    travelers: z.coerce.number().int().min(1).max(12).default(1),
  })
  .refine((v) => v.dateRangeEnd >= v.dateRangeStart, {
    message: "End date must be after start date",
    path: ["dateRangeEnd"],
  });

export type ValidatedSearchInput = z.infer<typeof searchInputSchema>;

/** Parse loose query params (strings) into a validated SearchInput. */
export function parseSearchParams(
  params: Record<string, string | undefined | null>
) {
  return searchInputSchema.safeParse({
    origin: params.origin,
    totalBudget: params.totalBudget,
    nights: params.nights,
    dateRangeStart: params.dateRangeStart,
    dateRangeEnd: params.dateRangeEnd,
    vibe: params.vibe,
    includeRentalCar: params.includeRentalCar === "true" || params.includeRentalCar === "1",
    travelers: params.travelers ?? 1,
  });
}
