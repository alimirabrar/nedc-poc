"use client";
import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, FileText, Loader2, Send, Upload } from "lucide-react";
import { useStore } from "@/lib/store";
import type { CandidateApplication, JobPosting } from "@/lib/talent";
import SkillTagInput from "@/components/SkillTagInput";

export default function CareersApplyForm({
  job,
  source = "NEDC Careers Portal",
  onCancel,
}: {
  job: JobPosting;
  source?: string;
  onCancel?: () => void;
}) {
  const { applyToJob } = useStore();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("Muscat, Oman");
  const [experienceYears, setExperienceYears] = useState<number>(job.experienceMin || 0);
  const [skills, setSkills] = useState<string[]>([]);
  const [domains, setDomains] = useState<string[]>([]);
  const [summary, setSummary] = useState("");
  const [resumeText, setResumeText] = useState("");
  const [resumeFilename, setResumeFilename] = useState("");
  const [parsing, setParsing] = useState(false);
  const [parserStatus, setParserStatus] = useState("");
  const [parserError, setParserError] = useState("");
  const [submitted, setSubmitted] = useState<CandidateApplication | null>(null);

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setParserError("");
    setParserStatus("");
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setParserError("Please upload a PDF resume.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setParserError("Resume must be 5 MB or smaller.");
      return;
    }

    setResumeFilename(file.name);
    setParsing(true);
    setParserStatus("Extracting your resume details...");
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/resume/parse", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not parse resume PDF.");

      const f = data.fields || {};
      if (f.fullName) setFullName(f.fullName);
      if (f.email) setEmail(f.email);
      if (f.phone) setPhone(f.phone);
      if (f.location) setLocation(f.location);
      if (typeof f.experienceYears === "number" && f.experienceYears > 0) {
        setExperienceYears(f.experienceYears);
      }
      if (Array.isArray(f.skills) && f.skills.length) setSkills(f.skills);
      if (Array.isArray(f.domains) && f.domains.length) setDomains(f.domains);
      if (f.summary) setSummary(f.summary);
      if (f.resumeText) setResumeText(f.resumeText);

      setParserStatus(
        `Resume parsed (${f.extractionMethod === "text+ocr" ? "PDF + OCR" : "PDF text"}). Please review the extracted details below before submitting.`
      );
    } catch (err: any) {
      setParserError(`${err?.message || "Failed to parse PDF."} You can still review or fill fields manually.`);
    } finally {
      setParsing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyToJob({
      jobId: job.id,
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      location: location.trim(),
      experienceYears: Number(experienceYears) || 0,
      skills,
      domains,
      resumeFilename,
      resumeText,
      summary: summary.trim() || `Application for ${job.title}`,
      source,
    });
    if (res) setSubmitted(res);
  };

  if (submitted) {
    return (
      <div className="panel p-6 bg-emerald-50 border-emerald-200 space-y-4">
        <div className="flex items-center gap-2 text-emerald-800 font-bold text-base">
          <CheckCircle2 size={20} /> Application Submitted ({submitted.id})
        </div>
        <p className="text-xs text-emerald-900 leading-relaxed">
          Thank you, <b>{submitted.fullName}</b>. Your resume for <b>{job.title}</b> has been evaluated by our transparent engineering ATS (<b>{submitted.atsScore}%</b> match across skills, experience &amp; domain) and added to the NEDC Hiring Pipeline.
        </p>
        <div className="flex flex-wrap gap-2">
          <Link href={`/interview/${submitted.interviewToken}`} className="btn-primary text-xs">
            Start NAMA Live AI Interview
          </Link>
          <Link href="/" className="btn-ghost text-xs">
            Return to NEDC Portal
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="panel p-6 space-y-4 text-xs">
      <div className="flex items-center justify-between border-b pb-3">
        <div>
          <div className="text-[11px] font-bold uppercase text-brand-600">{job.department}</div>
          <h2 className="text-base font-bold text-navy">Apply for {job.title}</h2>
        </div>
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-ghost text-xs">
            Back to roles
          </button>
        )}
      </div>

      {/* Fast PDF Resume Upload */}
      <div className="p-4 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 space-y-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="font-bold text-sm text-navy flex items-center gap-1.5">
              <FileText size={16} className="text-brand-600" />
              Upload Resume (PDF) — Auto-fills your details
            </div>
            <div className="text-[11px] text-slate-500">
              Supports standard &amp; scanned PDFs up to 5 MB. Review all extracted fields below.
            </div>
          </div>

          <label className="btn-primary text-xs cursor-pointer shrink-0">
            {parsing ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
            {parsing ? "Reading PDF..." : resumeFilename ? "Change PDF" : "Upload Resume PDF"}
            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleResumeUpload}
              className="hidden"
              disabled={parsing}
            />
          </label>
        </div>

        {resumeFilename && (
          <div className="text-[11px] font-semibold text-slate-700">
            Selected: <span className="mono">{resumeFilename}</span>
          </div>
        )}
        {parserStatus && <div className="text-[11px] text-emerald-700 font-medium">✓ {parserStatus}</div>}
        {parserError && <div className="text-[11px] text-rose-600 font-medium">{parserError}</div>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="font-semibold text-slate-700 block mb-1">Full Name *</label>
          <input required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your full name" className="w-full border rounded-lg px-3 py-2" />
        </div>
        <div>
          <label className="font-semibold text-slate-700 block mb-1">Email *</label>
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" className="w-full border rounded-lg px-3 py-2" />
        </div>
        <div>
          <label className="font-semibold text-slate-700 block mb-1">Phone *</label>
          <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+968 9XXX XXXX" className="w-full border rounded-lg px-3 py-2" />
        </div>
        <div>
          <label className="font-semibold text-slate-700 block mb-1">Location</label>
          <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Muscat, Oman" className="w-full border rounded-lg px-3 py-2" />
        </div>
        <div>
          <label className="font-semibold text-slate-700 block mb-1">Years of Experience *</label>
          <input required type="number" min={0} max={45} step="0.5" value={experienceYears} onChange={(e) => setExperienceYears(Number(e.target.value))} className="w-full border rounded-lg px-3 py-2" />
        </div>
        <div>
          <label className="font-semibold text-slate-700 block mb-1">Industry / Domains</label>
          <input
            value={domains.join(", ")}
            onChange={(e) => setDomains(e.target.value.split(",").map((s) => s.trim()).filter(Boolean))}
            placeholder="Power Systems & Grid, Utility Operations"
            className="w-full border rounded-lg px-3 py-2"
          />
        </div>
      </div>

      <SkillTagInput label="Extracted & Key Skills" value={skills} onChange={setSkills} required />

      <div>
        <label className="font-semibold text-slate-700 block mb-1">Profile Summary</label>
        <textarea rows={3} value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="Brief summary of your relevant experience..." className="w-full border rounded-lg px-3 py-2" />
      </div>

      <div className="flex justify-end gap-2 pt-2 border-t">
        <button type="submit" disabled={parsing} className="btn-primary text-xs">
          <Send size={14} /> Review &amp; Submit Application
        </button>
      </div>
    </form>
  );
}
