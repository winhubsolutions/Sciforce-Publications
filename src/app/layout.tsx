import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter, Playfair_Display, Roboto, Merriweather, Open_Sans, Crimson_Text } from "next/font/google";
import "./globals.css";
import Providers from "@/components/Providers";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"] });
const roboto = Roboto({ variable: "--font-roboto", weight: ["400", "700"], subsets: ["latin"] });
const merriweather = Merriweather({ variable: "--font-merriweather", weight: ["400", "700"], subsets: ["latin"] });
const openSans = Open_Sans({ variable: "--font-open-sans", subsets: ["latin"] });
const crimsonText = Crimson_Text({ variable: "--font-crimson", weight: ["400", "700"], subsets: ["latin"] });

export const metadata: Metadata = {
  title: "SciForce Journals",
  description: "Advanced OJS-based Publishing Platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`
          ${geistSans.variable} ${geistMono.variable} 
          ${inter.variable} ${playfair.variable} ${roboto.variable} 
          ${merriweather.variable} ${openSans.variable} ${crimsonText.variable}
          antialiased
        `}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
