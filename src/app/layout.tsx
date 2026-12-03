import type { Metadata, Viewport } from "next";
import { Saira } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

/**
 * AVENGEANCE (The Fontry) — personal-use licence, see src/assets/fonts/PersonalUseEULA_AVENGEANCE.txt.
 * Its capitals fill ~1em and its glyphs rise above the declared ascent, so the face is scaled to
 * sit on the site's type scale and its metrics widened to contain the ink (masked line reveals
 * would otherwise clip the tops). Only the glyphs verified to be real letterforms are mapped
 * (A–Z, a–z as small caps, 0–9 and ! " & ' , - . : ; ? @ _). The font draws a mask dingbat or
 * a stray letter for # $ % ( ) * + / < = > [ \ ] ^ ` { | } ~ · and —, so those fall back to Saira.
 */
const avengeance = localFont({
  src: "../assets/fonts/AVENGEANCE HEROIC AVENGER BD.otf",
  variable: "--font-avengeance",
  weight: "400 900",
  display: "swap",
  adjustFontFallback: false,
  declarations: [
    { prop: "size-adjust", value: "78%" },
    { prop: "ascent-override", value: "118%" },
    { prop: "descent-override", value: "30%" },
    {
      prop: "unicode-range",
      value:
        "U+0020-0022, U+0026-0027, U+002C-002E, U+0030-003B, U+003F-005A, U+005F, U+0061-007A",
    },
  ],
});

/**
 * Saira, the face of the "DOOMSDAY" plate, carries all body and interface text too, so the
 * site speaks in one technical family next to the AVENGEANCE display face. The plate uses it
 * at its widest width, black weight and italic (`.tt-plate`); everything else at normal width.
 */
const saira = Saira({
  variable: "--font-saira",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["wdth"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "Avengers: Doomsday — Fan Experience",
  description:
    "An unofficial, fan-made cinematic experience. The fate of the multiverse lies in the hands of its greatest threat.",
  openGraph: {
    title: "Avengers: Doomsday — Fan Experience",
    description: "The fate of the multiverse lies in the hands of its greatest threat.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#050706",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${avengeance.variable} ${saira.variable} antialiased`}
    >
      {/* Extensions (e.g. ColorZilla's cz-shortcut-listen) add attributes to <body> before React
          hydrates; this ignores attribute mismatches on this element only, not its children. */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
