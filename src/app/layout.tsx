import type { Metadata } from "next";
import { Playfair_Display, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Providers } from "@/components/Providers";
import { Analytics } from "@/components/Analytics";
import { AdSenseScript } from "@/components/ads/AdSenseScript";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});
const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "TripBudget — Travel by your budget, not your search bar",
    template: "%s · TripBudget",
  },
  description:
    "Budget-first travel planning. Tell us your budget, your home airport, and your vibe — we rank real trips (flights + hotel + daily spend + car) that fit your number.",
  keywords: [
    "budget travel",
    "cheap flights",
    "vacation budget calculator",
    "tropical trips on a budget",
    "all-in trip cost",
  ],
  openGraph: {
    title: "TripBudget — Travel by your budget",
    description:
      "Set a budget. Get ranked, all-in trip options that actually fit it.",
    url: appUrl,
    siteName: "TripBudget",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        {/* Apply saved theme before paint (default: dark) to avoid a flash. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var t=localStorage.getItem('theme');if(t==='light'){document.documentElement.classList.remove('dark')}else{document.documentElement.classList.add('dark')}}catch(e){}",
          }}
        />
      </head>
      <body
        className={`${playfair.variable} ${inter.variable} ${jetbrains.variable} font-sans bg-sand text-ink antialiased`}
      >
        <Providers>
          <div className="flex min-h-screen flex-col">
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </Providers>
        <Analytics />
        <AdSenseScript />
      </body>
    </html>
  );
}
