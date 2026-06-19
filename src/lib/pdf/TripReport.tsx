import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  renderToBuffer,
} from "@react-pdf/renderer";
import type { SearchInput, TripOption } from "@/lib/types";
import { airportLabel } from "@/lib/airports";
import { vibeMeta } from "@/lib/destinations";

// Brand palette (PDF can't use Tailwind).
const C = {
  jungle: "#1B4D3E",
  sun: "#C9A82F",
  ink: "#1A1A1A",
  muted: "#8A8A72",
  line: "#E5E2DA",
  sand: "#F8F7F4",
};

const s = StyleSheet.create({
  page: { padding: 40, fontSize: 10, color: C.ink, fontFamily: "Helvetica" },
  brandRow: { flexDirection: "row", alignItems: "baseline", marginBottom: 2 },
  brandTrip: { fontFamily: "Helvetica-Oblique", fontSize: 20, color: C.jungle },
  brandBudget: { fontFamily: "Helvetica-Bold", fontSize: 20, color: C.ink },
  subtitle: { color: C.muted, fontSize: 9, marginBottom: 16 },
  summaryBox: {
    backgroundColor: C.sand,
    borderRadius: 6,
    padding: 12,
    marginBottom: 18,
  },
  summaryTitle: { fontFamily: "Helvetica-Bold", fontSize: 11, color: C.jungle },
  summaryLine: { color: C.muted, marginTop: 3 },
  card: {
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 6,
    padding: 14,
    marginBottom: 12,
  },
  cardHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  rank: { fontFamily: "Helvetica-Bold", color: C.jungle, fontSize: 9 },
  city: { fontFamily: "Helvetica-Bold", fontSize: 15, color: C.jungle },
  region: { color: C.muted, fontSize: 9, marginTop: 1 },
  total: { fontFamily: "Helvetica-Bold", fontSize: 18, color: C.ink, textAlign: "right" },
  under: { color: C.sun, fontSize: 9, textAlign: "right", marginTop: 1 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 3,
    borderTopWidth: 1,
    borderTopColor: C.line,
  },
  rowLabel: { color: C.ink },
  rowSub: { color: C.muted, fontSize: 8 },
  rowAmount: { fontFamily: "Helvetica-Bold" },
  footer: {
    position: "absolute",
    bottom: 28,
    left: 40,
    right: 40,
    color: C.muted,
    fontSize: 8,
    textAlign: "center",
    borderTopWidth: 1,
    borderTopColor: C.line,
    paddingTop: 8,
  },
});

function money(n: number): string {
  return "$" + Math.round(n).toLocaleString();
}

function TripReportDoc({
  input,
  options,
  generatedAt,
}: {
  input: SearchInput;
  options: TripOption[];
  generatedAt: string;
}) {
  const vibe = vibeMeta(input.vibe);
  return (
    <Document
      title="TripBudget Report"
      author="TripBudget"
      subject={`Trips from ${input.origin} under ${money(input.totalBudget)}`}
    >
      <Page size="A4" style={s.page}>
        <View style={s.brandRow}>
          <Text style={s.brandTrip}>Trip</Text>
          <Text style={s.brandBudget}>Budget</Text>
        </View>
        <Text style={s.subtitle}>Your personalized budget trip report</Text>

        <View style={s.summaryBox}>
          <Text style={s.summaryTitle}>
            {vibe.label} · {input.nights} nights ·{" "}
            {input.travelers} {input.travelers === 1 ? "traveler" : "travelers"} ·
            under {money(input.totalBudget)}
          </Text>
          <Text style={s.summaryLine}>
            Departing {airportLabel(input.origin)} · travel window{" "}
            {input.dateRangeStart} to {input.dateRangeEnd}
            {input.includeRentalCar ? " · rental car included" : ""}
          </Text>
        </View>

        {options.length === 0 && (
          <Text style={{ color: C.muted }}>
            No trips came in under this budget. Try a higher budget or a shorter
            trip.
          </Text>
        )}

        {options.slice(0, 5).map((t, i) => (
          <View key={t.id} style={s.card} wrap={false}>
            <View style={s.cardHead}>
              <View>
                <Text style={s.rank}>OPTION {i + 1}</Text>
                <Text style={s.city}>{t.destination.city}</Text>
                <Text style={s.region}>
                  {t.destination.country} · {t.departDate} – {t.returnDate}
                </Text>
              </View>
              <View>
                <Text style={s.total}>{money(t.costs.total)}</Text>
                <Text style={s.under}>
                  {t.underBudget >= 0
                    ? `${money(t.underBudget)} under budget`
                    : `${money(Math.abs(t.underBudget))} over`}
                </Text>
              </View>
            </View>

            <View style={s.row}>
              <View>
                <Text style={s.rowLabel}>Round-trip flights</Text>
                <Text style={s.rowSub}>
                  {t.flightCarrier}
                  {t.travelers > 1 ? ` · ${t.travelers} travelers` : ""}
                </Text>
              </View>
              <Text style={s.rowAmount}>{money(t.costs.flightTotal)}</Text>
            </View>
            <View style={s.row}>
              <View>
                <Text style={s.rowLabel}>{t.hotelName}</Text>
                <Text style={s.rowSub}>
                  {money(t.costs.hotelNightly)}/night × {t.nights}
                  {t.costs.rooms > 1 ? ` × ${t.costs.rooms} rooms` : ""}
                </Text>
              </View>
              <Text style={s.rowAmount}>{money(t.costs.hotelTotal)}</Text>
            </View>
            <View style={s.row}>
              <View>
                <Text style={s.rowLabel}>Daily spend</Text>
                <Text style={s.rowSub}>
                  {money(t.costs.dailySpend)}/day × {t.nights}
                  {t.travelers > 1 ? ` × ${t.travelers}` : ""}
                </Text>
              </View>
              <Text style={s.rowAmount}>{money(t.costs.dailySpendTotal)}</Text>
            </View>
            {t.costs.rentalCarTotal > 0 && (
              <View style={s.row}>
                <View>
                  <Text style={s.rowLabel}>Rental car</Text>
                  <Text style={s.rowSub}>
                    {money(t.costs.rentalCarDaily)}/day × {t.nights}
                  </Text>
                </View>
                <Text style={s.rowAmount}>{money(t.costs.rentalCarTotal)}</Text>
              </View>
            )}
          </View>
        ))}

        <Text style={s.footer} fixed>
          Generated by TripBudget on {new Date(generatedAt).toLocaleDateString()} ·
          All figures are all-in estimates; final prices are set by the booking
          provider · tripbudget.app
        </Text>
      </Page>
    </Document>
  );
}

/** Render the branded trip report to a PDF buffer. */
export async function renderTripReportPdf(
  input: SearchInput,
  options: TripOption[]
): Promise<Buffer> {
  return renderToBuffer(
    <TripReportDoc input={input} options={options} generatedAt={new Date().toISOString()} />
  );
}
