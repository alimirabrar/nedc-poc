"use client";
import React, { useMemo, useState } from "react";
import { Plus, X } from "lucide-react";
import { SUGGESTED_SKILLS } from "@/lib/talent";

interface SkillTagInputProps {
  label: string;
  value: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  required?: boolean;
}

export default function SkillTagInput({
  label,
  value,
  onChange,
  placeholder = "Type a skill and press Enter",
  required = false,
}: SkillTagInputProps) {
  const [draft, setDraft] = useState("");
  const [open, setOpen] = useState(false);

  const suggestions = useMemo(() => {
    const q = draft.trim().toLowerCase();
    const selected = new Set(value.map((v) => v.toLowerCase()));
    return SUGGESTED_SKILLS.filter(
      (s) => !selected.has(s.toLowerCase()) && (!q || s.toLowerCase().includes(q))
    ).slice(0, 6);
  }, [draft, value]);

  const addSkill = (raw: string) => {
    const clean = raw.trim();
    if (!clean) return;
    if (value.some((v) => v.toLowerCase() === clean.toLowerCase())) {
      setDraft("");
      return;
    }
    onChange([...value, clean]);
    setDraft("");
    setOpen(false);
  };

  const removeSkill = (sk: string) => {
    onChange(value.filter((v) => v !== sk));
  };

  return (
    <div className="space-y-1.5 relative">
      <label className="text-xs font-semibold text-slate-700 block">
        {label} {required && <span className="text-brand-600">*</span>}
      </label>

      <div className="flex flex-wrap items-center gap-1.5 p-2 rounded-xl border border-slate-200 bg-white focus-within:border-brand-400 focus-within:ring-2 focus-within:ring-brand-500/15">
        {value.map((sk) => (
          <span
            key={sk}
            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-brand-50 text-brand-700 border border-brand-200 text-xs font-medium"
          >
            {sk}
            <button
              type="button"
              onClick={() => removeSkill(sk)}
              className="hover:text-brand-900"
              aria-label={`Remove ${sk}`}
            >
              <X size={12} />
            </button>
          </span>
        ))}
        <input
          type="text"
          value={draft}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 160)}
          onChange={(e) => {
            setDraft(e.target.value);
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              addSkill(draft);
            }
          }}
          placeholder={placeholder}
          className="flex-1 min-w-[160px] text-xs outline-none bg-transparent py-1 px-1"
        />
        {draft.trim() && (
          <button
            type="button"
            onClick={() => addSkill(draft)}
            className="btn-ghost !py-1 !px-2 text-[11px]"
          >
            <Plus size={12} /> Add
          </button>
        )}
      </div>

      {open && suggestions.length > 0 && (
        <div className="absolute z-30 w-full mt-1 rounded-xl border border-slate-200 bg-white shadow-lg p-1.5 flex flex-wrap gap-1.5">
          {suggestions.map((s) => (
            <button
              key={s}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                addSkill(s);
              }}
              className="px-2.5 py-1 rounded-lg text-xs bg-slate-50 hover:bg-brand-50 hover:text-brand-700 border border-slate-200/80 transition"
            >
              + {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
