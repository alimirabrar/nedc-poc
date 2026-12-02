"use client";
import React from "react";
import Link from "next/link";
import { ArrowLeft, Briefcase, MapPin } from "lucide-react";
import { StoreProvider, useStore } from "@/lib/store";
import CareersApplyForm from "@/components/CareersApplyForm";

function CareersSlugInner({ slug }: { slug: string }) {
  const { jobs } = useStore();
  const job = jobs.find((j) => j.slug === slug) || jobs.find((j) => j.status === "Published") || jobs[0];

  if (!job) {
    return <div className="p-10 text-center text-sm text-slate-500">Job not found.</div>;
  }

  return (
    <div className="min-h-screen bg-[rgb(var(--canvas))] p-4 sm:p-8">
      <div className="max-w-3xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <img src="/brand/nama-logo.png" alt="Nama" className="h-12 w-auto object-contain" />
          <div className="flex gap-2">
            <Link href="/careers" className="btn-ghost text-xs">All Open Roles</Link>
            <Link href="/" className="btn-ghost text-xs">
              <ArrowLeft size={14} /> NEDC Portal
            </Link>
          </div>
        </div>

        <div className="panel p-6 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip bg-navy text-white mono text-[10px]">{job.id}</span>
            <span className="chip bg-brand-50 text-brand-700 border border-brand-200 text-[10px]">{job.employmentType}</span>
          </div>
          <h1 className="text-2xl font-bold text-navy">{job.title}</h1>
          <div className="text-xs text-slate-500 flex flex-wrap gap-4">
            <span className="flex items-center gap-1"><Briefcase size={13} /> {job.department}</span>
            <span className="flex items-center gap-1"><MapPin size={13} /> {job.location}</span>
            <span>{job.experienceMin}+ years experience</span>
          </div>
          <p className="text-sm text-slate-700 leading-relaxed pt-2">{job.description}</p>
          <div className="text-xs text-slate-600"><b>Requirements:</b> {job.requirements}</div>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {job.requiredSkills.map((sk) => (
              <span key={sk} className="chip bg-brand-50 text-brand-700 border border-brand-200 text-[10px]">{sk}</span>
            ))}
          </div>
        </div>

        <CareersApplyForm job={job} source="Public Job Link" />
      </div>
    </div>
  );
}

export default function CareersSlugPage({ params }: { params: { slug: string } }) {
  return (
    <StoreProvider>
      <CareersSlugInner slug={params.slug} />
    </StoreProvider>
  );
}
