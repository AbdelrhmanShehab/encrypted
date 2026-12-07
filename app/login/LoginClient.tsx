"use client";
import T from "@/components/T";

import { Suspense } from "react";
import AuthForm from "@/components/auth/AuthForm";

export default function LoginClient() {
  return (
    <Suspense fallback={<div className="page-shell grid place-items-center"><p className="animate-pulse text-white/50"><T en="Loading..." ar="جاري التحميل…" /></p></div>}>
      <AuthForm mode="login" />
    </Suspense>
  );
}
