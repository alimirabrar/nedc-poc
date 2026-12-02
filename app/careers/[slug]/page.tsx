"use client";
import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Briefcase, CheckCircle2, MapPin, Send } from "lucide-react";
import { StoreProvider, useStore } from "@/lib/store";
import SkillTagInput from "@/components/SkillTagInput";

function CareersInner({ slug }: { slug: string }) {
  const { jobs, applyToJob } = useStore();
  const job = jobs.find((j) => j.slug === slug) || jobs.find((j) => j.status === "Published") || jobs[0];

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("+968 9");
  const [location, setLocation] = useState("Muscat, Oman");
  const [experienceYears, setExperienceYears] = useState(3);
  const [skills, setSkills] = useState<string[]>(job?.requiredSkills?.slice(0, 2) || []);
  const [summary, setSummary] = useState("");
  const [submittedApp, setSubmittedApp] = useState<any>(null);

  if (!job) {
    return <div className="p-10 text-center text-sm text-slate-500">Job not found.</div>;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyToJob({
      jobId: job.id,
      fullName,
      email,
      phone,
      location,
      experienceYears: Number(experienceYears),
      skills,
      summary: summary || `Applied via NEDC Public Careers Page for ${job.title}.`,
      source: "Public Careers Page",
    });
    setSubmittedApp(res);
  };

  return (
    <div className="min-h-screen bg-[rgb(var(--canvas))] p-4 sm:p-8">
      <div className="max-w-3xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <img src="/brand/nama-logo.png" alt="Nama" className="h-12 w-auto object-contain" />
          <Link href="/" className="btn-ghost text-xs">
            <ArrowLeft size={14} /> NEDC Portal
          </Link>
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

        {submittedApp ? (
          <div className="panel p-6 bg-emerald-50 border-emerald-200 space-y-3">
            <div className="flex items-center gap-2 text-emerald-800 font-bold text-base">
              <CheckCircle2 size={20} /> Application Submitted ({submittedApp.id})
            </div>
            <p className="text-xs text-emerald-900">
              Your application for <b>{job.title}</b> has been scored by our transparent ATS ({submittedApp.atsScore}% skill match) and added to the NEDC Hiring Pipeline.
            </p>
            <div className="flex gap-2">
              <Link href={`/interview/${submittedApp.interviewToken}`} className="btn-primary text-xs">
                Proceed to Gemini Live AI Interview
              </Link>
              <Link href="/" className="btn-ghost text-xs">Return to Portal</Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="panel p-6 space-y-4 text-xs">
            <h2 className="text-base font-bold text-navy">Apply for this role</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Full Name *</label>
                <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full border rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Email *</label>
                <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full border rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Phone</label>
                <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full border rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Years of Experience</label>
                <input type="number" min={0} max={40} value={experienceYears} onChange={(e) => setExperienceYears(Number(e.target.value))} className="w-full border rounded-lg px-3 py-2" />
              </div>
            </div>
            <SkillTagInput label="Your Key Skills" value={skills} onChange={setSkills} required />
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Brief Cover Note / Experience Summary</label>
              <textarea rows={3} value={summary} onChange={(e) => setSummary(e.target.value)} className="w-full border rounded-lg px-3 py-2" />
            </div>
            <div className="flex justify-end">
              <button type="submit" className="btn-primary text-xs">
                <Send size={14} /> Submit Application
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default function CareersPage({ params }: { params: { slug: string } }) {
  return (
    <StoreProvider>
      <CareersInner slug={params.slug} />
    </StoreProvider>
  );
}
