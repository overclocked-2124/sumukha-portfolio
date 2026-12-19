import { Bricolage_Grotesque, Newsreader } from "next/font/google";

export const catalogueSerif = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-catalogue-serif",
  display: "swap",
  fallback: ["Georgia", "Times New Roman", "serif"],
});

export const catalogueDisplay = Bricolage_Grotesque({
  subsets: ["latin"],
  style: "normal",
  axes: ["opsz"],
  variable: "--font-catalogue-display",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

export const catalogueFontVariables = `${catalogueSerif.variable} ${catalogueDisplay.variable}`;
