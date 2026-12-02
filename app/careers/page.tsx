"use client";
import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Briefcase, MapPin, Search } from "lucide-react";
import { StoreProvider, useStore } from "@/lib/store";
import type { JobPosting } from "@/lib/talent";
import CareersApplyForm from "@/components/CareersApplyForm";

function CareersDirectory() {
  const { jobs } = useStore();
  const [search, setSearch] = useState("");
  const [applyingJob, setApplyingJob] = useState<JobPosting | null>(null);

  const openJobs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return jobs.filter(
      (j) =>
        j.status === "Published" &&
        (!q ||
          j.title.toLowerCase().includes(q) ||
          j.department.toLowerCase().includes(q) ||
          j.location.toLowerCase().includes(q) ||
          j.requiredSkills.some((s) => s.toLowerCase().includes(q)))
    );
  }, [jobs, search]);

  return (
    <div className="min-h-screen bg-[rgb(var(--canvas))] p-4 sm:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <img src="/brand/nama-logo.png" alt="Nama" className="h-12 w-auto object-contain" />
          <Link href="/" className="btn-ghost text-xs">
            <ArrowLeft size={14} /> NEDC Portal
          </Link>
        </div>

        <div className="hero p-6 sm:p-8 text-white space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-brand-300">
            Nama Electricity Distribution Company (NEDC)
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold">Open Career Opportunities</h1>
          <p className="text-sm text-white/75 max-w-2xl">
            Explore current engineering, operations, and digital openings across Oman. Upload your PDF resume to auto-fill your application in seconds.
          </p>
        </div>

        {applyingJob ? (
          <CareersApplyForm job={applyingJob} onCancel={() => setApplyingJob(null)} />
        ) : (
          <>
            <div className="panel p-3.5 flex items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute start-3 top-2.5 text-slate-400" size={15} />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search open roles by title, department, or skill..."
                  className="w-full ps-9 pe-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-brand-500"
                />
              </div>
              <span className="chip bg-slate-100 text-slate-700 text-xs font-semibold">
                {openJobs.length} open role(s)
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {openJobs.map((job) => (
                <div key={job.id} className="panel p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="chip bg-navy text-white mono text-[10px]">{job.id}</span>
                      <span className="chip bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px]">
                        {job.employmentType}
                      </span>
                    </div>
                    <h2 className="text-lg font-bold text-navy">{job.title}</h2>
                    <div className="text-xs text-slate-500 flex flex-wrap gap-3">
                      <span className="flex items-center gap-1"><Briefcase size={12} /> {job.department}</span>
                      <span className="flex items-center gap-1"><MapPin size={12} /> {job.location}</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed pt-1">{job.description}</p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {job.requiredSkills.map((sk) => (
                        <span key={sk} className="chip bg-brand-50 text-brand-700 border border-brand-200 text-[10px]">
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-500">{job.experienceMin}+ years experience</span>
                    <button onClick={() => setApplyingJob(job)} className="btn-primary text-xs">
                      Apply Now <ArrowRight size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function CareersPage() {
  return (
    <StoreProvider>
      <CareersDirectory />
    </StoreProvider>
  );
}
