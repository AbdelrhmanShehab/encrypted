"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { useCopy } from "@/context/LanguageContext";

const COPY = {
  en: { placeholder: "Give us your mail!", email: "Email address", subscribe: "Subscribe", done: "You're in. Watch your inbox for the next drop.", error: "Couldn't subscribe. Check the email and try again." },
  ar: { placeholder: "سيب إيميلك هنا!", email: "الإيميل", subscribe: "اشترك", done: "انت معانا. استنى الدروب الجاي في الإيميل.", error: "محصلش اشتراك. راجع الإيميل وجرب تاني." },
};

export default function NewsletterForm() {
  const c = useCopy(COPY);
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (state === "sending") return;
    setState("sending");
    try {
      const res = await fetch("/api/newsletter", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
      if (!res.ok) throw new Error();
      setState("done");
      setEmail("");
    } catch { setState("error"); }
  };

  return (
    <div>
      <form onSubmit={submit} className="flex border border-white/30 bg-[#0a0a0a] focus-within:border-[#00f23a]" noValidate>
        <input suppressHydrationWarning type="email" required value={email} onChange={e => { setEmail(e.target.value); if (state !== "idle") setState("idle"); }} dir="ltr" placeholder={c.placeholder} aria-label={c.email} className="min-w-0 flex-1 bg-transparent px-4 py-4 text-xs text-bone outline-none placeholder:text-white/40" />
        <button suppressHydrationWarning type="submit" disabled={state === "sending"} aria-label={c.subscribe} className="grid w-14 place-items-center bg-[#4a4a4a] text-[#00f23a] transition hover:bg-[#5a5a5a] disabled:opacity-60"><Send size={20} fill="currentColor" /></button>
      </form>
      <p role="status" className={`mt-3 text-xs ${state === "error" ? "text-red-400" : "text-[#00f23a]"}`}>
        {state === "done" && c.done}
        {state === "error" && c.error}
      </p>
    </div>
  );
}
