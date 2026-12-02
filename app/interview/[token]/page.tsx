"use client";
import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { StoreProvider } from "@/lib/store";
import LiveInterviewRoom from "@/components/LiveInterviewRoom";

export default function InterviewPage({
  params,
  searchParams,
}: {
  params: { token: string };
  searchParams?: { name?: string; role?: string; email?: string };
}) {
  return (
    <StoreProvider>
      <div className="min-h-screen bg-[rgb(var(--canvas))] p-4 sm:p-8 space-y-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <img src="/brand/nama-logo.png" alt="Nama" className="h-12 w-auto object-contain" />
          <Link href="/" className="btn-ghost text-xs">
            <ArrowLeft size={14} /> Back to NEDC Portal
          </Link>
        </div>
        <LiveInterviewRoom
          token={params.token}
          inviteName={searchParams?.name}
          inviteRole={searchParams?.role}
          inviteEmail={searchParams?.email}
        />
      </div>
    </StoreProvider>
  );
}
