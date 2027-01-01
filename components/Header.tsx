"use client";

import Link from "next/link";
import { User, ShoppingBag, Menu, X, Heart, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import Logo from "./Logo";
import FreeDeliveryBar from "./FreeDeliveryBar";
import { useCopy, useLanguage } from "@/context/LanguageContext";

const COPY = {
  en: { home: "Home", shop: "Shop", encrypt: "Encrypt your hoodie", decode: "Decode your hoodie", story: "Our Story", search: "Search clothing...", openMenu: "Open menu", closeMenu: "Close menu", favorites: "Favorites", account: "Account", bag: "Shopping bag", switchTo: "عربي", switchLabel: "التحويل للعربي" },
  ar: { home: "الرئيسية", shop: "تسوّق", encrypt: "شفّر هوديك", decode: "فك شفرة هودي", story: "حكايتنا", search: "ابحث عن قطعة…", openMenu: "افتح القائمة", closeMenu: "اقفل القائمة", favorites: "المفضلة", account: "حسابي", bag: "سلة التسوق", switchTo: "EN", switchLabel: "Switch to English" },
};

/**
 * Logo in the middle, menu on one side, account and bag on the other.
 * `overlay` (homepage): see-through over the landing picture with a soft fade, turning solid once you scroll.
 */
export default function Header({ overlay = false }: { overlay?: boolean }) {
  const { items, openCart } = useCart();
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let anchor = Math.max(0, window.scrollY);
    let pastHeroEdge = anchor > 40;
    let concealed = false;
    setScrolled(pastHeroEdge);
    setHidden(false);
    const check = () => {
      const position = Math.max(0, window.scrollY);
      if (overlay && (position > 40) !== pastHeroEdge) {
        pastHeroEdge = position > 40;
        setScrolled(pastHeroEdge);
      }
      const movement = position - anchor;
      if (position > 64 && Math.abs(movement) < 8) return;
      anchor = position;
      const nextHidden = !menuOpen && position > 64 && movement > 0;
      if (nextHidden !== concealed) {
        concealed = nextHidden;
        setHidden(concealed);
      }
    };
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, [menuOpen, overlay]);
  const clear = overlay && !scrolled && !menuOpen;
  const [query, setQuery] = useState("");
  const router = useRouter();
  const c = useCopy(COPY);
  const { lang, setLang } = useLanguage();
  const toggleLang = () => setLang(lang === "ar" ? "en" : "ar");
  const langButton = <button suppressHydrationWarning type="button" onClick={toggleLang} aria-label={c.switchLabel} lang={lang === "ar" ? "en" : "ar"} className="grid h-9 min-w-10 place-items-center rounded-full border border-[#00f23a]/50 px-2.5 text-[13px] font-semibold text-[#00f23a] transition hover:bg-[#00f23a]/10 active:scale-95" style={lang === "ar" ? undefined : { fontFamily: "var(--font-arabic), sans-serif" }}>{c.switchTo}</button>;
  const count = items.reduce((sum,item)=>sum+item.qty,0);
  const search = () => { if(query.trim()) router.push(`/products?search=${encodeURIComponent(query.trim())}`); setQuery(""); setMenuOpen(false); };
  const icon = "relative grid h-10 w-10 place-items-center rounded-full text-[#00f03a] transition hover:bg-[#00f03a]/10";
  const links: { href: string; label: string; color?: string }[] = [{href:"/",label:c.home},{href:"/products",label:c.shop},{href:"/encrypt",label:c.encrypt,color:"#00f23a"},{href:"/decode",label:c.decode,color:"#00f23a"},{href:"/about",label:c.story}];

  const nav = <nav className="hidden items-center gap-1 xl:flex">
    {links.map((item,i)=><Link key={item.href} href={item.href} style={item.color?{color:item.color}:undefined} className={`rounded-lg px-3 py-2.5 text-[12px] font-semibold transition ${i===0?"text-bone":"text-bone/75 hover:text-[#00f03a]"}`}>{item.label}</Link>)}
  </nav>;

  return <header className={`${overlay ? "fixed" : "sticky"} inset-x-0 top-0 z-40 text-bone transition-[translate,background-color,border-color] duration-300 motion-reduce:transition-none ${hidden && !menuOpen ? "-translate-y-full has-[:focus-visible]:translate-y-0" : "translate-y-0"} ${clear ? "border-b border-transparent bg-transparent" : "border-b border-bone/[.08] bg-ink/90 backdrop-blur-xl"}`}>
    {/* the fade: dark at the top so the icons stay readable over the picture, gone by the bottom edge */}
    <div aria-hidden className={`pointer-events-none absolute inset-x-0 top-0 h-[150%] bg-gradient-to-b from-ink/85 via-ink/40 to-transparent transition-opacity duration-300 ${clear ? "opacity-100" : "opacity-0"}`} />
    <FreeDeliveryBar />
    <div className="site-container relative grid grid-cols-[1fr_auto_1fr] items-center gap-2 py-2.5 lg:py-3">
      <div className="flex items-center gap-2">
        <button suppressHydrationWarning className="grid h-10 w-9 place-items-center text-[#00f03a] xl:hidden" onClick={()=>setMenuOpen(v=>!v)} aria-label={menuOpen?c.closeMenu:c.openMenu} aria-expanded={menuOpen}>{menuOpen?<X/>:<Menu/>}</button>
        {nav}
      </div>
      <span className="shrink-0"><Logo size="sm"/></span>
      <div className="flex items-center justify-end gap-0.5 md:gap-2">
        <span className="hidden sm:block">{langButton}</span>
        <button suppressHydrationWarning onClick={()=>{window.location.href=user?"/favorites":"/login-required?redirect=/favorites";}} className={`${icon} hidden sm:grid`} aria-label={c.favorites}><Heart size={19}/></button>
        <button suppressHydrationWarning onClick={()=>{window.location.href=user?"/account":"/login?redirect=/account";}} className={`${icon} hidden md:grid`} aria-label={c.account}><User size={19}/></button>
        <button suppressHydrationWarning onClick={openCart} className={`${icon} active:scale-95`} aria-label={c.bag}><ShoppingBag size={19}/>{count>0&&<span className="absolute end-0 top-0 grid h-4 min-w-4 place-items-center rounded-full bg-[#00f03a] px-1 text-[9px] font-bold text-ink">{count}</span>}</button>
      </div>
    </div>
    {menuOpen&&<div className="absolute inset-x-0 top-full border-b border-[#00f03a]/30 bg-ink p-5 shadow-2xl xl:hidden"><form onSubmit={e=>{e.preventDefault();search();}} className="relative mb-4"><input aria-label={c.search} value={query} onChange={e=>setQuery(e.target.value)} placeholder={c.search} className="w-full border border-bone/15 bg-[#090b09] py-3 ps-10 pe-3 text-sm text-bone outline-none placeholder:text-bone/35 focus:border-[#00f03a]"/><Search size={16} className="absolute start-3 top-1/2 -translate-y-1/2 text-[#00f03a]"/></form><div className="mb-2 flex items-center gap-2 sm:hidden">{langButton}<button suppressHydrationWarning onClick={()=>{window.location.href=user?"/favorites":"/login-required?redirect=/favorites";}} className={icon} aria-label={c.favorites}><Heart size={19}/></button><button suppressHydrationWarning onClick={()=>{window.location.href=user?"/account":"/login?redirect=/account";}} className={icon} aria-label={c.account}><User size={19}/></button></div>{links.map(item=><Link key={item.href} href={item.href} onClick={()=>setMenuOpen(false)} style={item.color?{color:item.color}:undefined} className="flex items-center gap-2 border-b border-bone/[.08] py-3 text-sm text-bone/75 hover:text-[#00f03a]">{item.color&&<span aria-hidden className="h-1.5 w-1.5 rounded-full" style={{background:item.color,boxShadow:`0 0 8px ${item.color}`}}/>}{item.label}</Link>)}</div>}
  </header>;
}
