"use client";

import { useEffect } from "react";

type Season = "new-year" | "valentines" | "spring" | "easter" | "summer" | "back-to-school" | "autumn" | "halloween" | "christmas" | "everyday";

function easterSunday(year: number) {
  // Gregorian Easter algorithm (Meeus/Jones/Butcher).
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

function getSeason(date: Date): Season {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const year = date.getFullYear();

  // Easter styling takes priority over the wider spring theme.
  const today = new Date(year, date.getMonth(), date.getDate());
  const easter = easterSunday(year);
  const easterStart = new Date(year, easter.getMonth(), easter.getDate() - 5);
  const easterEnd = new Date(year, easter.getMonth(), easter.getDate() + 1);
  if (today >= easterStart && today <= easterEnd) return "easter";

  if ((month === 12 && day >= 27) || (month === 1 && day <= 7)) return "new-year";
  if (month === 12 && day <= 26) return "christmas";
  if (month === 2 && day >= 7 && day <= 15) return "valentines";
  if ((month === 3 && day >= 20) || month === 4 || month === 5) return "spring";
  if (month >= 6 && month <= 8) return "summer";
  if (month === 9 && day <= 21) return "back-to-school";
  if ((month === 9 && day >= 22) || (month === 10 && day <= 14)) return "autumn";
  if ((month === 10 && day >= 15) || (month === 11 && day === 1)) return "halloween";
  return "everyday";
}

const labels: Record<Season, string> = {
  "new-year": "A fresh year of learning",
  valentines: "A little love for learning",
  spring: "A fresh season to grow",
  easter: "A season of fresh beginnings",
  summer: "Make this summer count",
  "back-to-school": "Welcome to a new learning season",
  autumn: "Keep growing, one skill at a time",
  halloween: "A little mystery. A lot of learning.",
  christmas: "Season's greetings from UTECH",
  everyday: "Learn. Build. Grow.",
};

export default function SeasonalTheme({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const season = getSeason(new Date());
    const root = document.documentElement;
    root.dataset.season = season;
    root.dataset.seasonLabel = labels[season];
    return () => {
      delete root.dataset.season;
      delete root.dataset.seasonLabel;
    };
  }, []);

  return <>{children}</>;
}
