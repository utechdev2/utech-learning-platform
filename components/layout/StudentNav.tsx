"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BookOpen, LayoutDashboard, Menu, UserCircle, X } from "lucide-react";
import ThemeSwitcher from "@/components/seasonal/ThemeSwitcher";

const items = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/courses", label: "Courses", icon: BookOpen },
  { href: "/profile", label: "Profile", icon: UserCircle },
];

export default function StudentNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <nav aria-label="Student navigation" className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="hidden items-center gap-1 md:flex">
          {items.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(href + "/");
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={
                  "inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-4 text-sm font-extrabold transition " +
                  (active
                    ? "border-[#155eef] text-[#155eef]"
                    : "border-transparent text-slate-500 hover:text-[#0b1f3a]")
                }
              >
                <Icon size={17} /> {label}
              </Link>
            );
          })}
        </div>
        <div className="hidden md:block"><ThemeSwitcher compact /></div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="student-mobile-navigation"
          aria-label={open ? "Close student navigation" : "Open student navigation"}
          className="my-2 inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 px-3 text-sm font-bold text-[#0b1f3a] hover:bg-slate-50 md:hidden"
        >
          {open ? <X size={18} /> : <Menu size={18} />}
          {open ? "Close menu" : "Menu"}
        </button>
      </div>

      {open && (
        <div id="student-mobile-navigation" className="border-t border-slate-100 bg-white px-4 py-3 md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1">\n            <div className="px-2 pb-2"><ThemeSwitcher /></div>
            {items.map(({ href, label, icon: Icon }) => {
              const active = pathname === href || pathname.startsWith(href + "/");
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={
                    "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold transition " +
                    (active
                      ? "bg-blue-50 text-[#155eef]"
                      : "text-slate-600 hover:bg-slate-50 hover:text-[#0b1f3a]")
                  }
                >
                  <Icon size={18} /> {label}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </nav>
  );
}
