"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, BookOpen, Code2, Network, ShieldCheck, Terminal, Sparkles } from "lucide-react";
import MobileHomeNav from "@/components/layout/MobileHomeNav";
import ThemeSwitcher from "@/components/seasonal/ThemeSwitcher";

type Key = "christmas" | "newyear" | "valentine" | "eid" | "easter" | "independence" | "halloween" | "rainy" | "dry" | "everyday";
type Spark = { x: number; y: number; dx: number; dy: number; life: number; col: string };
const THEMES: Record<Key, string[]> = {
  christmas: ["linear-gradient(160deg,#06251a,#0d4a32 60%,#5c0f17)", "#f6c85f", "#b3202e", "#fdecec", "snow", "🎄 Merry Christmas from UTECH"],
  newyear: ["radial-gradient(circle at 70% 10%,#3b2a6b,#0a0a23 65%)", "#ffd76a", "#6d3fd1", "#f1ebff", "fireworks", "🎆 Happy New Year. New skills, new you"],
  valentine: ["linear-gradient(150deg,#3d0a26,#8e1b4a)", "#ffb3c7", "#c2185b", "#ffe8ef", "hearts", "💝 Happy Valentine’s. Love what you learn"],
  eid: ["linear-gradient(170deg,#051b33,#0b4f4a)", "#e9c46a", "#0f766e", "#e6f6f2", "stars", "🌙 Eid Mubarak"],
  easter: ["linear-gradient(150deg,#35235d,#22707a)", "#ffe08a", "#7c4dbe", "#f4eefe", "petals", "🐣 Happy Easter"],
  independence: ["linear-gradient(160deg,#4b1018,#b3202e 48%,#087a42)", "#f5cf58", "#087a42", "#e8f6ed", "confetti", "🇬🇭 Happy Independence Day, Ghana"],
  halloween: ["linear-gradient(170deg,#12071f,#3a1456 60%,#6b2a08)", "#ff9f2e", "#b45309", "#fff1dc", "bats", "🎃 Happy Halloween. Debug if you dare"],
  rainy: ["linear-gradient(170deg,#0c1a2b,#2b4a63)", "#8fd8e8", "#0e7490", "#e5f5f9", "rain", "🌧️ Rainy season. Stay in and learn"],
  dry: ["linear-gradient(160deg,#3a1d0c,#9a5a1e)", "#ffd08a", "#a4500f", "#fdf0e0", "dust", "☀️ Dry season. Keep your skills warm"],
  everyday: ["linear-gradient(150deg,#0b1f3a,#155eef)", "#38bdf8", "#155eef", "#eff6ff", "stars", "Learn. Build. Grow."],
};

// Dates are approximate; Islamic celebrations should be confirmed against the local moon-sighting announcement.
const EID = ["2027-03-10", "2027-05-17", "2028-02-27", "2028-05-05"];

function easter(y: number) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100;
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
  return new Date(y, Math.floor(n / 31) - 1, (n % 31) + 1);
}

function getSeason(d: Date = new Date()): Key {
  const m = d.getMonth() + 1, day = d.getDate(), md = m * 100 + day;
  const near = (t: Date, before: number, after: number) => {
    const x = (d.getTime() - t.getTime()) / 864e5;
    return x >= -before && x < after + 1;
  };
  if (md >= 1227 || md <= 107) return "newyear";
  if (m === 12) return "christmas";
  if (EID.some(s => near(new Date(s + "T00:00"), 1, 2))) return "eid";
  if (near(easter(d.getFullYear()), 3, 1)) return "easter";
  if (md >= 207 && md <= 214) return "valentine";
  if (md >= 305 && md <= 307) return "independence";
  if (md >= 1025 && md <= 1031) return "halloween";
  return m >= 4 && m <= 9 ? "rainy" : "dry";
}

function applySeason(key: Key, canvas: HTMLCanvasElement, enabled: boolean) {
  const [bg, accent, main, soft, fx] = THEMES[key];
  const root = document.documentElement;
  Object.entries({ bg, accent, main, soft }).forEach(([k, v]) => root.style.setProperty(`--s-${k}`, v));
  const c = canvas.getContext("2d");
  if (!c || !enabled || matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  let W = 0, H = 0, id = 0, tick = 0, sparks: Spark[] = [];
  const size = () => { W = canvas.width = innerWidth; H = canvas.height = innerHeight; };
  size();
  addEventListener("resize", size);
  const R = (a: number, b: number) => a + Math.random() * (b - a);
  const icons: Record<string, string> = { hearts: "❤", stars: "✦", petals: "🌸", bats: "🦇", dust: "•" };
  const colors = fx === "confetti" ? ["#ce2638", "#f5cf58", "#087a42"] : ["#ffd76a", "#ff6b9d", "#6ee7ff", "#b794ff"];
  const counts: Record<string, number> = { snow: 90, rain: 110, confetti: 60, dust: 45, hearts: 18, stars: 28, petals: 18, bats: 9, fireworks: 0 };
  const P = Array.from({ length: counts[fx] }, () => ({ x: R(0, innerWidth), y: R(0, innerHeight), r: R(1, 4), v: R(.5, 1.6), p: R(0, 6), col: colors[Math.floor(R(0, colors.length))] }));
  const draw = () => {
    c.clearRect(0, 0, W, H); tick++;
    for (const o of P) {
      const up = fx === "hearts";
      o.y += fx === "rain" ? o.v * 9 : fx === "stars" ? 0 : fx === "dust" ? o.v * .2 : up ? -o.v : o.v;
      o.x += fx === "rain" ? -1.5 : fx === "bats" ? o.v * 1.8 : fx === "dust" ? o.v : Math.sin(tick / 40 + o.p) * .6;
      if (o.y > H + 20) o.y = -20;
      if (o.y < -20) o.y = H + 20;
      if (o.x > W + 20) o.x = -20;
      if (o.x < -20) o.x = W + 20;
      c.globalAlpha = fx === "stars" ? .4 + .6 * Math.abs(Math.sin(tick / 30 + o.p)) : .8;
      if (fx === "rain") {
        c.strokeStyle = "#7fb6d6"; c.globalAlpha = .45; c.beginPath(); c.moveTo(o.x, o.y); c.lineTo(o.x - 2, o.y + 14); c.stroke();
      } else if (fx === "snow") {
        c.fillStyle = "#fff"; c.shadowColor = "#9cc"; c.shadowBlur = 6; c.beginPath(); c.arc(o.x, o.y, o.r, 0, 7); c.fill();
      } else if (fx === "confetti") {
        c.fillStyle = o.col; c.fillRect(o.x, o.y, o.r * 2.5, o.r * 4 * Math.abs(Math.sin(tick / 20 + o.p)));
      } else {
        c.fillStyle = fx === "hearts" ? "#ff5c8a" : fx === "stars" ? "#f2cf6b" : fx === "dust" ? "#d99a4e" : "#000";
        c.font = (10 + o.r * 4) + "px serif"; c.fillText(icons[fx] ?? "", o.x, o.y);
      }
    }
    if (fx === "fireworks") {
      if (tick % 45 === 1) {
        const x = R(W * .15, W * .85), y = R(H * .12, H * .45), col = colors[Math.floor(R(0, colors.length))];
        for (let i = 0; i < 50; i++) { const a = i / 50 * 6.283, s = R(1, 3.5); sparks.push({ x, y, dx: Math.cos(a) * s, dy: Math.sin(a) * s, life: 1, col }); }
      }
      sparks = sparks.filter(s => s.life > 0);
      for (const s of sparks) { s.x += s.dx; s.y += s.dy; s.dy += .03; s.life -= .014; c.globalAlpha = Math.max(s.life, 0); c.fillStyle = s.col; c.beginPath(); c.arc(s.x, s.y, 2.2, 0, 7); c.fill(); }
    }
    c.globalAlpha = 1; c.shadowBlur = 0;
    id = requestAnimationFrame(draw);
  };
  draw();
  return () => { cancelAnimationFrame(id); removeEventListener("resize", size); };
}

const LINES: Record<Key, string> = {
  christmas: "Unwrap a new skill this Christmas.",
  newyear: "Make this the year you build it.",
  valentine: "Fall in love with learning.",
  eid: "Celebrate, then keep growing.",
  easter: "A fresh start for fresh skills.",
  independence: "Skills that build a nation.",
  halloween: "No bug is too scary.",
  rainy: "Perfect weather to learn indoors.",
  dry: "Clear skies, clear goals.",
  everyday: "Build your next skill, one step at a time.",
};

function scenery(k: Key) {
  const each = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join("");
  let art = '<path d="M0 90Q200 30 420 80T800 60V140H0Z" fill="#fff" opacity=".12"/><path d="M0 115Q250 75 500 110T800 100V140H0Z" fill="#fff" opacity=".2"/>';
  if (k === "christmas") art += each(9, i => `<path d="M${40 + i * 90} ${50 + (i % 3) * 14}l26 70h-52Z" fill="#021a10"/>`) + '<path d="M0 120Q200 100 400 120T800 115V140H0Z" fill="#eef6ff"/>';
  if (k === "newyear") art += each(20, i => `<rect x="${i * 40}" y="${60 + ((i * 37) % 55)}" width="34" height="90" fill="#050816" opacity=".85"/><rect x="${i * 40 + 8}" y="${72 + ((i * 37) % 55)}" width="5" height="5" fill="#ffd76a"/>`);
  if (k === "eid") art += '<path d="M300 140V90h40Q345 40 400 25Q455 40 460 90h40v50ZM265 140V45l8-18 8 18v95ZM519 140V45l8-18 8 18v95Z" fill="#021b1a"/>';
  if (k === "independence") art += '<path d="M0 118Q200 95 400 118T800 110V140H0Z" fill="#087a42" opacity=".8"/><path d="M350 140l50-70 50 70Z" fill="#f5cf58" opacity=".9"/>';
  return `<svg viewBox="0 0 800 140" preserveAspectRatio="xMidYMax slice" width="100%" height="100%">${art}</svg>`;
}

function nextEvent(now: Date) {
  const list: [string, number, number][] = [["Valentine’s Day", 1, 14], ["Ghana Independence Day", 2, 6], ["Halloween", 9, 31], ["Christmas", 11, 25], ["New Year", 0, 1]];
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return list.map(([name, m, d]) => {
    let t = new Date(now.getFullYear(), m, d).getTime();
    if (t <= today) t = new Date(now.getFullYear() + 1, m, d).getTime();
    return { name, days: Math.round((t - today) / 864e5) };
  }).sort((a, b) => a.days - b.days)[0];
}

const CSS = `
html[data-season=christmas] .seasonal-nav::after,html[data-season=newyear] .seasonal-nav::after{content:"";position:absolute;left:0;right:0;top:100%;height:16px;background:radial-gradient(circle at 12px 8px,#ff4d4d 5px,transparent 7px) 0 0/96px 16px,radial-gradient(circle at 36px 8px,#ffd23f 5px,transparent 7px) 0 0/96px 16px,radial-gradient(circle at 60px 8px,#3ddc84 5px,transparent 7px) 0 0/96px 16px,radial-gradient(circle at 84px 8px,#4db8ff 5px,transparent 7px) 0 0/96px 16px;animation:s-twinkle 1.6s ease-in-out infinite alternate}
html[data-season=independence] .seasonal-nav::after{content:"";position:absolute;left:0;right:0;top:100%;height:8px;background:linear-gradient(90deg,#ce2638 33%,#f5cf58 33% 66%,#087a42 66%)}
@keyframes s-twinkle{to{filter:brightness(.6) drop-shadow(0 0 6px #fff8)}}
.season-fx{position:fixed;inset:0;pointer-events:none;z-index:40}
.season-greeting{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:45;width:max-content;max-width:92vw;padding:10px 18px;border-radius:99px;background:#fff;color:#111827;border:2px solid var(--s-main);font-weight:700;font-size:14px;box-shadow:0 8px 30px #0004;pointer-events:none;text-align:center}
@media (prefers-reduced-motion:reduce){.seasonal-nav::after{animation:none!important}}
.season-scene{position:absolute;left:0;right:0;bottom:0;height:140px;pointer-events:none}
.season-toggle{position:fixed;right:12px;bottom:72px;z-index:46;border-radius:99px;background:#0b1f3a;color:#fff;border:1px solid #fff5;padding:8px 14px;font-size:12px;font-weight:700}
`;

const courses = [
  { title: "Python Programming", slug: "python-programming", description: "Build your programming foundation from the ground up.", icon: Code2, level: "Beginner" },
  { title: "Computer Networking", slug: "computer-networking", description: "Understand networks, protocols, topologies and real infrastructure.", icon: Network, level: "Beginner → Intermediate" },
  { title: "Cybersecurity", slug: "cybersecurity-foundations", description: "Learn practical security concepts and defensive thinking.", icon: ShieldCheck, level: "Beginner" },
  { title: "Linux Essentials", slug: "linux-essentials", description: "Master the command line, filesystems, permissions and core tools.", icon: Terminal, level: "Beginner" },
];
const steps = [
  ["01", "Learn at your pace", "Follow structured lessons and build understanding one concept at a time."],
  ["02", "Practice by doing", "Turn lessons into practical exercises, quizzes and projects."],
  ["03", "Track your growth", "Your dashboard will keep your courses, progress and achievements in one place."],
];

const themeToHomeKey: Record<string, Key> = { christmas:"christmas", "new-year":"newyear", valentines:"valentine", eid:"eid", easter:"easter", independence:"independence", halloween:"halloween", rainy:"rainy", dry:"dry", spring:"rainy", summer:"dry", "back-to-school":"dry", autumn:"dry", everyday:"everyday" };

export default function Home() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [season, setSeason] = useState<Key | null>(null);
  const [next, setNext] = useState<{ name: string; days: number } | null>(null);
  const [effects, setEffects] = useState(true);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("season");
    let preference = "auto";
    try { preference = localStorage.getItem("utech-theme") || "auto"; } catch {}
    setSeason(q && q in THEMES ? q as Key : preference === "auto" ? getSeason() : themeToHomeKey[preference] || getSeason());
    const syncTheme = (event: Event) => { const value = (event as CustomEvent<string>).detail; setSeason(value === "auto" ? getSeason() : themeToHomeKey[value] || getSeason()); };
    setNext(nextEvent(new Date()));
    try { setEffects(localStorage.getItem("utech-effects") !== "off"); } catch {}
    window.addEventListener("utech-theme-applied", syncTheme);
    return () => window.removeEventListener("utech-theme-applied", syncTheme);
  }, []);

  useEffect(() => {
    if (!season || !canvas.current) return;
    const stop = applySeason(season, canvas.current, effects);
    canvas.current.style.display = effects ? "block" : "none";
    return () => { stop(); };
  }, [season, effects]);

  const toggle = () => {
    setEffects(current => {
      const updated = !current;
      try { localStorage.setItem("utech-effects", updated ? "on" : "off"); } catch {}
      return updated;
    });
  };

  return (
    <main className="min-h-screen bg-white">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <canvas ref={canvas} className="season-fx" aria-hidden="true" />
      {season && <p className="season-greeting">{THEMES[season][5]}</p>}
      <button type="button" onClick={toggle} className="season-toggle" aria-pressed={effects}>{effects ? "Effects off" : "Effects on"}</button>

      <nav className="seasonal-nav fixed inset-x-0 top-0 z-50 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link href="/" className="flex items-center gap-3">
            <div className="seasonal-brand-mark flex h-10 w-10 items-center justify-center rounded-xl bg-[#0b1f3a] text-sm font-black text-white">U</div>
            <div><p className="text-base font-extrabold tracking-tight text-[#0b1f3a]">UTECH</p><p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">Learning Hub</p></div>
          </Link>
          <div className="hidden items-center gap-6 text-sm font-semibold text-slate-600 md:flex">
            <Link href="/courses" className="hover:text-[#155eef]">Courses</Link>
            <a href="#about" className="hover:text-[#155eef]">How it works</a>
            <Link href="/auth/sign-in" className="rounded-lg bg-[#0b1f3a] px-5 py-2.5 text-white hover:bg-[#122d52]">Sign in</Link>
            <ThemeSwitcher compact />
          </div>
          <MobileHomeNav />
        </div>
      </nav>

      <section className="seasonal-hero relative overflow-hidden bg-[#0b1f3a] pt-20">
        <div className="relative z-10 mx-auto grid max-w-7xl gap-12 px-6 pb-44 pt-20 lg:grid-cols-[1.1fr_.9fr] lg:items-center">
          <div>
            <div className="seasonal-eyebrow mb-7 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-semibold text-blue-100"><Sparkles size={15} />{next ? `${next.days} ${next.days === 1 ? "day" : "days"} to ${next.name}` : "Welcome to Utech Learning Hub"}</div>
            <h1 className="max-w-3xl text-5xl font-black leading-[1.05] tracking-tight text-white md:text-7xl">Learn. Build. <span className="seasonal-highlight text-blue-300">Grow.</span></h1>
            {season && <p className="mt-5 text-2xl font-bold text-white">{LINES[season]}</p>}
            <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-300">A modern learning platform for people who want to understand technology, build real skills, and turn knowledge into practical projects.</p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/courses" className="seasonal-primary-cta inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 font-bold text-[#0b1f3a] shadow-lg">Explore courses <ArrowRight size={18} /></Link>
              <a href="#about" className="inline-flex items-center justify-center rounded-xl border border-white/20 px-6 py-3.5 font-bold text-white hover:bg-white/10">See how it works</a>
            </div>
          </div>
          <div className="seasonal-feature-frame rounded-3xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
            <div className="rounded-2xl bg-white p-6">
              <div className="flex items-center justify-between"><h2 className="text-xl font-extrabold text-[#0b1f3a]">Continue learning</h2><BookOpen className="text-[#155eef]" /></div>
              <div className="mt-6 rounded-2xl bg-[#f5f8fc] p-5"><p className="flex justify-between font-bold text-[#0b1f3a]">Linux Essentials <span>35%</span></p><div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-200"><div className="seasonal-progress h-full w-[35%] rounded-full bg-[#155eef]" /></div><p className="mt-3 text-sm text-slate-500">Keep going — your next lesson is waiting.</p></div>
            </div>
          </div>
        </div>
        {season && <div className="season-scene" aria-hidden="true" dangerouslySetInnerHTML={{ __html: scenery(season) }} />}
      </section>

      <section id="courses" className="mx-auto max-w-7xl px-6 py-20">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end"><div><h2 className="text-3xl font-black tracking-tight text-[#0b1f3a] md:text-4xl">Build skills that matter.</h2><p className="mt-3 text-slate-500">Structured courses designed around practical technology skills.</p></div><Link href="/courses" className="seasonal-link inline-flex items-center gap-2 font-bold text-[#155eef]">View all courses <ArrowRight size={17} /></Link></div>
        <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {courses.map(({ title, slug, description, icon: Icon, level }) => <article key={slug} className="seasonal-course-card rounded-2xl border border-slate-200 bg-white p-4 transition hover:-translate-y-1 hover:shadow-xl sm:p-6"><div className="seasonal-icon flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#155eef]"><Icon size={20} /></div><span className="mt-4 inline-block text-xs font-bold text-slate-400">{level}</span><h3 className="mt-2 text-base font-extrabold leading-tight text-[#0b1f3a] sm:text-xl">{title}</h3><p className="mt-2 line-clamp-3 text-xs leading-5 text-slate-500 sm:text-sm">{description}</p><Link href={`/courses/${slug}`} className="seasonal-link mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-[#155eef]">View course <ArrowRight size={15} /></Link></article>)}
        </div>
      </section>

      <section id="about" className="border-y border-slate-200 bg-[#f5f8fc]"><div className="mx-auto grid max-w-7xl gap-10 px-6 py-20 md:grid-cols-3">{steps.map(([num, title, text]) => <div key={num}><p className="text-sm font-black text-[#155eef]">{num}</p><h3 className="mt-3 text-xl font-extrabold text-[#0b1f3a]">{title}</h3><p className="mt-2 leading-7 text-slate-500">{text}</p></div>)}</div></section>
      <footer className="bg-[#07172b] px-6 pb-28 pt-10 text-center text-sm text-slate-400"><p className="font-bold text-white">UTECH Learning Hub</p><p className="mt-2">Learn. Build. Grow.</p></footer>
    </main>
  );
}
