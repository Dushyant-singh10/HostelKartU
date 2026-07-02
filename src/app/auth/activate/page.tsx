"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useApp } from "@/lib/context";
import { api } from "@/lib/api";
import { CheckCircle2, ShieldCheck, Mail, ArrowRight, RefreshCw, UserCheck } from "lucide-react";
import Header from "@/components/Header";

function ActivateContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    const email = searchParams.get("email") || "";
    const role = searchParams.get("role") || "CUSTOMER";
    router.replace(`/auth/verify-otp?email=${encodeURIComponent(email)}&role=${role}&flow=signup`);
  }, [searchParams, router]);

  return (
    <div className="text-center py-12 text-muted-foreground animate-pulse">
      Redirecting to OTP verification page...
    </div>
  );
}

export default function ActivatePage() {
  return (
    <>
      <Header />
      <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 bg-zinc-50 dark:bg-[#030303] transition-colors duration-300">
        <div className="mx-auto w-full max-w-md animate-scale-in">
          <Suspense fallback={<div className="text-center py-8">Loading...</div>}>
            <ActivateContent />
          </Suspense>
        </div>
      </div>
    </>
  );
}

