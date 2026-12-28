"use client";

import { useEffect } from "react";

export type ThemeKey = "everyday" | "new-year" | "valentines" | "spring" | "easter" | "summer" | "back-to-school" | "autumn" | "halloween" | "christmas" | "eid" | "independence" | "rainy" | "dry";
const THEME_KEYS: ThemeKey[] = ["everyday","new-year","valentines","spring","easter","summer","back-to-school","autumn","halloween","christmas","eid","independence","rainy","dry"];

function easterSunday(year: number) {
  const a=year%19,b=Math.floor(year/100),c=year%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),month=Math.floor((h+l-7*m+114)/31),day=((h+l-7*m+114)%31)+1;
  return new Date(year,month-1,day);
}
function getSeason(date: Date): ThemeKey {
  const month=date.getMonth()+1,day=date.getDate(),year=date.getFullYear();
  const today=new Date(year,date.getMonth(),day),easter=easterSunday(year);
  const start=new Date(year,easter.getMonth(),easter.getDate()-5),end=new Date(year,easter.getMonth(),easter.getDate()+1);
  const eidDates=["2027-03-10","2027-05-17","2028-02-27","2028-05-05"];
  const near=(target:Date,before:number,after:number)=>{const delta=(today.getTime()-target.getTime())/864e5;return delta>=-before&&delta<=after;};
  if(eidDates.some(value=>near(new Date(value+"T00:00"),1,2)))return "eid";
  if(today>=start&&today<=end)return "easter";
  if(month===3&&day>=5&&day<=7)return "independence";
  if((month===12&&day>=27)||(month===1&&day<=7))return "new-year";
  if(month===12&&day<=26)return "christmas";
  if(month===2&&day>=7&&day<=15)return "valentines";
  if((month===3&&day>=20)||month===4||month===5)return "spring";
  if(month>=6&&month<=8)return "summer";
  if(month===9&&day<=21)return "back-to-school";
  if((month===9&&day>=22)||(month===10&&day<=14))return "autumn";
  if(month===10&&day>=25)return "halloween";
  return month>=4&&month<=9?"rainy":"dry";
}
const labels: Record<ThemeKey,string> = {
  everyday:"Learn. Build. Grow.","new-year":"A fresh year of learning","valentines":"A little love for learning","spring":"A fresh season to grow","easter":"A season of fresh beginnings","summer":"Make this summer count","back-to-school":"Welcome to a new learning season","autumn":"Keep growing, one skill at a time","halloween":"A little mystery. A lot of learning.","christmas":"Season's greetings from UTECH","eid":"Eid Mubarak","independence":"Happy Independence Day, Ghana","rainy":"Rainy season. Stay in and learn","dry":"Dry season. Keep your skills warm"
};
function applyTheme(theme: ThemeKey, preference: string = theme) {
  const root=document.documentElement;
  root.dataset.season=theme==="everyday"?"everyday":theme;
  root.dataset.seasonLabel=labels[theme];
  window.dispatchEvent(new CustomEvent("utech-theme-applied",{detail:preference}));
}
export default function SeasonalTheme({children}:{children:React.ReactNode}) {
  useEffect(()=>{
    let saved: string|null=null;
    try{saved=localStorage.getItem("utech-theme");}catch{}
    const selected=saved==="auto"||!saved?getSeason(new Date()):THEME_KEYS.includes(saved as ThemeKey)?saved as ThemeKey:getSeason(new Date());
    applyTheme(selected, saved==="auto"||!saved?"auto":selected);
    const handle=(event:Event)=>{
      const custom=event as CustomEvent<string>;
      if(custom.detail==="auto"){applyTheme(getSeason(new Date()),"auto");return;}
      if(THEME_KEYS.includes(custom.detail as ThemeKey))applyTheme(custom.detail as ThemeKey);
    };
    window.addEventListener("utech-theme-change",handle);
    return()=>window.removeEventListener("utech-theme-change",handle);
  },[]);
  return <>{children}</>;
}
