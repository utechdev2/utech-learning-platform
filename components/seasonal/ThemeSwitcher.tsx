"use client";

import { useEffect, useState } from "react";
import { Palette, Check, ChevronDown } from "lucide-react";

const options = [
  { value:"auto", label:"Automatic seasonal" },
  { value:"everyday", label:"Everyday blue" },
  { value:"christmas", label:"Christmas" },
  { value:"new-year", label:"New Year" },
  { value:"valentines", label:"Valentine's" },
  { value:"eid", label:"Eid celebration" },
  { value:"easter", label:"Easter" },
  { value:"independence", label:"Ghana Independence" },
  { value:"halloween", label:"Halloween" },
  { value:"rainy", label:"Rainy season" },
  { value:"dry", label:"Dry season" },
  { value:"spring", label:"Spring" },
  { value:"summer", label:"Summer" },
  { value:"back-to-school", label:"Back to school" },
  { value:"autumn", label:"Autumn" },
];
export default function ThemeSwitcher({compact=false}:{compact?:boolean}) {
  const [open,setOpen]=useState(false);
  const [selected,setSelected]=useState("auto");
  useEffect(()=>{
    try{setSelected(localStorage.getItem("utech-theme")||"auto");}catch{}
    const sync=(event:Event)=>setSelected((event as CustomEvent<string>).detail==="auto"?"auto":(event as CustomEvent<string>).detail);
    window.addEventListener("utech-theme-applied",sync);
    return()=>window.removeEventListener("utech-theme-applied",sync);
  },[]);
  const choose=(value:string)=>{
    setSelected(value);
    try{localStorage.setItem("utech-theme",value);}catch{}
    window.dispatchEvent(new CustomEvent("utech-theme-change",{detail:value}));
    setOpen(false);
  };
  return <div className="relative">
    <button type="button" onClick={()=>setOpen(v=>!v)} aria-expanded={open} aria-haspopup="menu" className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-extrabold text-[#0b1f3a] shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50" style={{ borderColor: "var(--season-line, #e2e8f0)" }}>
      <Palette size={16}/>{compact?"Theme":"Change theme"}<ChevronDown size={14}/>
    </button>
    {open&&<div role="menu" className="absolute right-0 top-full z-[100] mt-2 max-h-[min(70vh,420px)] w-60 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-2 text-left shadow-2xl">
      <p className="px-3 pb-2 pt-1 text-[10px] font-black uppercase tracking-[.18em] text-slate-400">Choose your look</p>
      {options.map(option=><button key={option.value} type="button" role="menuitem" onClick={()=>choose(option.value)} className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-bold text-slate-700 transition hover:bg-blue-50 hover:text-[#155eef]">
        {option.label}{selected===option.value&&<Check size={16} className="text-[#155eef]"/>}
      </button>)}
    </div>}
  </div>;
}
