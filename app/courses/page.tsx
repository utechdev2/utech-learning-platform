import Link from "next/link";
import { ArrowRight, Code2, Network, ShieldCheck, Terminal, LockKeyhole, Sparkles } from "lucide-react";
import { getCourses } from "@/lib/courses";
import ThemeSwitcher from "@/components/seasonal/ThemeSwitcher";

const icons = { "python-programming": Code2, "computer-networking": Network, cybersecurity: ShieldCheck, "linux-essentials": Terminal, "cpp-programming": Code2, "java-programming": Code2, "system-administration": Terminal };

export default async function CoursesPage() {
  const courses = await getCourses();
  return <main className="min-h-screen bg-[#f8fafc]">
    <header className="bg-[#0b1f3a] text-white"><div className="mx-auto max-w-7xl px-5 py-10 sm:px-6 sm:py-12">
      <div className="flex items-center justify-between gap-3"><Link href="/" className="text-sm font-bold text-blue-200 hover:text-white">← UTECH Learning Hub</Link><ThemeSwitcher compact /></div>
      <p className="mt-6 text-sm font-extrabold uppercase tracking-[0.2em] text-blue-300">Course catalogue</p>
      <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl md:text-5xl">Choose what you want to learn.</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 sm:text-base sm:leading-7 text-slate-300">Structured technology courses designed to move you from concepts to practical skills.</p>
    </div></header>
    <section className="mx-auto max-w-7xl px-5 py-8 sm:px-6 sm:py-10">
      <div className="mb-6 rounded-xl border border-blue-100 bg-blue-50/60 p-3.5 sm:rounded-2xl sm:p-4">
        <div className="flex items-start gap-3"><Sparkles className="mt-0.5 text-[#155eef]" size={20}/><div><p className="font-black text-[#0b1f3a]">The UTECH catalogue is growing.</p><p className="mt-1 text-sm leading-6 text-slate-600">New programming, systems, database, mathematics, AI and DevOps paths are being prepared. Some advanced courses and practical labs will be part of the premium learning tier.</p></div></div>
      </div>
      <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
      {courses.map(course => {
        const Icon = icons[course.slug as keyof typeof icons] ?? BookOpenFallback;
        const comingSoon = course.status === "coming_soon";
        const premium = course.accessTier === "premium";
        return <article key={course.slug} className="seasonal-course-card rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg sm:rounded-2xl sm:p-5 hover:-translate-y-1 hover:shadow-xl">
          <div className="flex items-start justify-between gap-4">
            <div className="seasonal-icon flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-lg bg-blue-50 text-[#155eef]"><Icon size={20}/></div>
            <div className="flex flex-wrap justify-end gap-2">
              <span className="rounded-full bg-slate-100 px-2 sm:px-3 py-1 text-[10px] sm:text-xs font-bold text-slate-600">{course.level}</span>
              {comingSoon && <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-extrabold text-amber-700">Coming soon</span>}
              {premium && <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-3 py-1 text-xs font-extrabold text-violet-700"><LockKeyhole size={12}/> Premium</span>}
            </div>
          </div>
          <h2 className="mt-3 sm:mt-5 text-sm sm:text-xl font-black leading-tight text-[#0b1f3a]">{course.title}</h2><p className="mt-1.5 line-clamp-2 text-[11px] leading-4 sm:mt-2 sm:line-clamp-3 sm:text-sm sm:leading-6 text-slate-500">{course.description}</p>
          <div className="mt-2.5 sm:mt-4 flex flex-wrap gap-1.5 sm:gap-4 text-[10px] sm:text-xs font-semibold text-slate-500"><span>{course.lessons.length} lessons</span><span>•</span><span>{course.duration}</span></div>
          {comingSoon ? <div className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-2 text-[11px] sm:mt-5 sm:rounded-xl sm:px-4 sm:py-2.5 sm:text-sm font-bold text-amber-800"><Sparkles size={17}/> Curriculum in preparation</div> : <Link href={`/courses/${course.slug}`} className="mt-3 sm:mt-5 inline-flex items-center gap-1 rounded-lg bg-[#0b1f3a] px-2.5 py-2 text-[11px] sm:rounded-xl sm:px-4 sm:py-2.5 sm:text-sm font-bold text-white hover:bg-[#122d52]">View course <ArrowRight size={17}/></Link>}
        </article>;
      })}
      </div>
    </section>
  </main>;
}
function BookOpenFallback({size=25}:{size?:number}) { return <span style={{fontSize:size}}>▣</span>; }
