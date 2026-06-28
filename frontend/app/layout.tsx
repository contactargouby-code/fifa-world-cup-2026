import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FIFA World Cup 2026 | AI Prediction Platform",
  description: "Advanced AI-powered match prediction platform for the 2026 FIFA World Cup. Real-time standings, ELO ratings, Monte Carlo & XGBoost models.",
  keywords: "FIFA World Cup 2026, football predictions, AI, ELO, machine learning, soccer",
  openGraph: {
    title: "FIFA World Cup 2026 AI Predictions",
    description: "Predict match outcomes with advanced AI models",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Bebas+Neue&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
