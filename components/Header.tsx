"use client";

import Link from "next/link";
import { User, ShoppingBag, Menu, X, Heart, Search } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import Logo from "./Logo";
import { useCopy, useLanguage } from "@/context/LanguageContext";

const COPY = {
  en: { home: "Home", shop: "Shop", encrypt: "Encrypt your hoodie", decode: "Decode your hoodie", story: "Our Story", search: "Search clothing...", openMenu: "Open menu", closeMenu: "Close menu", favorites: "Favorites", account: "Account", bag: "Shopping bag", switchTo: "عربي", switchLabel: "التحويل للعربي" },
  ar: { home: "الرئيسية", shop: "تسوّق", encrypt: "شفّر هوديك", decode: "فك شفرة هودي", story: "حكايتنا", search: "دوّر على لبس…", openMenu: "افتح القايمة", closeMenu: "اقفل القايمة", favorites: "المفضلة", account: "حسابي", bag: "الشنطة", switchTo: "EN", switchLabel: "Switch to English" },
};

export default function Header() {
  const { items, openCart } = useCart();
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const router = useRouter();
  const c = useCopy(COPY);
  const { lang, setLang } = useLanguage();
  const toggleLang = () => setLang(lang === "ar" ? "en" : "ar");
  const langButton = <button suppressHydrationWarning type="button" onClick={toggleLang} aria-label={c.switchLabel} lang={lang === "ar" ? "en" : "ar"} className="grid h-9 min-w-10 place-items-center rounded-full border border-[#ff3ec8]/50 px-2.5 text-[13px] font-semibold text-[#ff3ec8] transition hover:bg-[#ff3ec8]/10 active:scale-95" style={lang === "ar" ? undefined : { fontFamily: "var(--font-arabic), sans-serif" }}>{c.switchTo}</button>;
  const count = items.reduce((sum,item)=>sum+item.qty,0);
  const search = () => { if(query.trim()) router.push(`/products?search=${encodeURIComponent(query.trim())}`); setQuery(""); setMenuOpen(false); };
  const icon = "relative grid h-10 w-10 place-items-center rounded-full text-[#00f03a] transition hover:bg-[#00f03a]/10";
  const links: { href: string; label: string; color?: string }[] = [{href:"/",label:c.home},{href:"/products",label:c.shop},{href:"/encrypt",label:c.encrypt,color:"#00f23a"},{href:"/decode",label:c.decode,color:"#ff3ec8"},{href:"/about",label:c.story}];

  return <header className="sticky top-0 z-40 border-b border-bone/[.08] bg-ink/95 text-bone backdrop-blur-xl">
    <div className="site-container flex items-center justify-between gap-2 py-2.5 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:py-3">
      <div className="flex items-center gap-3"><button suppressHydrationWarning className="grid h-10 w-9 place-items-center text-[#00f03a] lg:hidden" onClick={()=>setMenuOpen(v=>!v)} aria-label={menuOpen?c.closeMenu:c.openMenu}>{menuOpen?<X/>:<Menu/>}</button><span className="shrink-0"><Logo size="sm"/></span></div>
      <nav className="hidden items-center gap-1 rounded-xl border border-bone/10 bg-ink p-1.5 lg:flex">
        {links.map((item,i)=><Link key={item.href} href={item.href} style={item.color?{color:item.color}:undefined} className={`rounded-lg px-4 py-3 text-[11px] font-semibold transition ${i===0?"bg-[#202220] text-bone":"text-bone/75 hover:text-[#00f03a]"}`}>{item.label}</Link>)}
        </nav>
      <div className="flex items-center justify-end gap-1 md:gap-2">
        {langButton}
        <button suppressHydrationWarning onClick={()=>{window.location.href=user?"/favorites":"/login-required?redirect=/favorites";}} className={icon} aria-label={c.favorites}><Heart size={19}/></button>
        <button suppressHydrationWarning onClick={()=>{window.location.href=user?"/account":"/login?redirect=/account";}} className={`${icon} hidden sm:grid`} aria-label={c.account}><User size={19}/></button>
        <button suppressHydrationWarning data-cart-target onClick={openCart} className={`${icon} active:scale-95`} aria-label={c.bag}><ShoppingBag size={19}/>{count>0&&<span className="absolute end-0 top-0 grid h-4 min-w-4 place-items-center rounded-full bg-[#00f03a] px-1 text-[9px] font-bold text-ink">{count}</span>}</button>
      </div>
    </div>
    {menuOpen&&<div className="absolute inset-x-0 top-full border-b border-[#00f03a]/30 bg-ink p-5 shadow-2xl lg:hidden"><form onSubmit={e=>{e.preventDefault();search();}} className="relative mb-4"><input aria-label={c.search} value={query} onChange={e=>setQuery(e.target.value)} placeholder={c.search} className="w-full border border-bone/15 bg-[#090b09] py-3 ps-10 pe-3 text-sm text-bone outline-none placeholder:text-bone/35 focus:border-[#00f03a]"/><Search size={16} className="absolute start-3 top-1/2 -translate-y-1/2 text-[#00f03a]"/></form>{links.map(item=><Link key={item.href} href={item.href} onClick={()=>setMenuOpen(false)} style={item.color?{color:item.color}:undefined} className="flex items-center gap-2 border-b border-bone/[.08] py-3 text-sm text-bone/75 hover:text-[#00f03a]">{item.color&&<span aria-hidden className="h-1.5 w-1.5 rounded-full" style={{background:item.color,boxShadow:`0 0 8px ${item.color}`}}/>}{item.label}</Link>)}</div>}
  </header>;
}
