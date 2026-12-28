import type { Metadata } from "next";
import "./globals.css";
import SeasonalTheme from "@/components/seasonal/SeasonalTheme";

export const metadata: Metadata = {
  title: {
    default: "UTECH Learning Hub",
    template: "%s | UTECH Learning Hub",
  },
  description:
    "Learn. Build. Grow. — A modern university learning platform for technology courses, practical labs and career-ready skills.",
  applicationName: "UTECH Learning Hub",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body><SeasonalTheme>{children}</SeasonalTheme></body>
    </html>
  );
}
