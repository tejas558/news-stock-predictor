import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "News Stock Predictor",
  description:
    "Scrapes recent news headlines about a company and predicts stock direction from sentiment.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
