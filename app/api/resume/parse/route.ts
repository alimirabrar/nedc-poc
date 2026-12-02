import { NextRequest, NextResponse } from "next/server";
import { extractText } from "unpdf";
import { SUGGESTED_SKILLS } from "@/lib/talent";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const MAX_BYTES = 5 * 1024 * 1024;

const EXTRA_SKILLS = [
  "JavaScript", "React", "Node.js", "Java", "Spring Boot", "C#", ".NET", "Go",
  "PostgreSQL", "MySQL", "MongoDB", "Docker", "Kubernetes", "AWS", "Azure", "GCP",
  "FastAPI", "Django", "PyTorch", "TensorFlow", "Machine Learning", "Deep Learning",
  "NLP", "Power BI", "Tableau", "Git", "Linux", "Agile", "IEC 61850", "Protection Relays",
  "Substation Commissioning", "RTU", "OIC", "ISG", "SSHR", "AME",
];

const DOMAIN_TERMS = [
  "Power Systems & Grid", "Grid Automation", "Enterprise IT & HRMS", "HR Technology",
  "Utility Operations", "Electricity Distribution", "Energy", "Artificial Intelligence",
  "Telecommunications", "Engineering", "Cybersecurity", "Financial Services",
];

function containsTerm(text: string, term: string): boolean {
  const esc = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^a-z0-9])${esc}($|[^a-z0-9])`, "i").test(text);
}

function extractName(text: string): string {
  const labeled = text.match(/^\s*(?:full\s+name|candidate\s+name|name)\s*[:\-]\s*(.+?)\s*$/im);
  if (labeled?.[1]) return labeled[1].trim();

  const excluded = /resume|curriculum|vitae|engineer|developer|manager|analyst|designer|architect|scientist|consultant|professional|experience|education|summary|objective|linkedin|github|portfolio|muscat|oman|email|phone/i;
  for (const raw of text.split(/\r?\n/).slice(0, 14)) {
    const line = raw.replace(/[|•·]/g, " ").trim();
    const words = line.split(/\s+/).filter(Boolean);
    if (words.length < 2 || words.length > 5 || excluded.test(line)) continue;
    if (words.every((w) => /^(?:Eng\.|Dr\.|Mr\.|Ms\.|[A-Z][a-zA-Z'.-]+)$/.test(w))) {
      return line;
    }
  }
  return "";
}

function extractExperienceYears(text: string): number {
  const m = text.match(/(\d{1,2})\s*\+?\s*(?:years?|yrs?)\s*(?:of)?\s*(?:experience|exp)?/i);
  if (m) return Math.min(40, Number(m[1]));

  const years = (text.match(/\b(19\d{2}|20[0-2]\d)\b/g) || []).map(Number).filter((y) => y >= 1990 && y <= 2026);
  if (years.length >= 2) {
    const min = Math.min(...years);
    const max = Math.max(...years);
    if (max > min && max - min <= 35) return max - min;
  }
  return 0;
}

function extractLocation(text: string): string {
  const labeled = text.match(/^\s*(?:location|address|city)\s*[:\-]\s*(.+?)\s*$/im);
  if (labeled?.[1]) return labeled[1].trim().slice(0, 80);
  const cities = ["Muscat", "Sohar", "Nizwa", "Salalah", "Ibri", "Sur", "Dubai", "Abu Dhabi", "Riyadh", "Bengaluru", "London"];
  for (const c of cities) {
    if (containsTerm(text, c)) return c === "Muscat" || c === "Sohar" || c === "Nizwa" || c === "Salalah" ? `${c}, Oman` : c;
  }
  if (containsTerm(text, "Oman")) return "Oman";
  return "";
}

function extractSummary(text: string): string {
  const m = text.match(/(?:summary|profile|objective|about)\s*[:\n]+([^\n]{30,360})/i);
  if (m?.[1]) return m[1].trim();
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 35 && !/@/.test(l));
  return lines.slice(0, 2).join(" ").slice(0, 280);
}

async function ocrWithGemini(base64: string, apiKey: string): Promise<string> {
  const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [
              { inline_data: { mime_type: "application/pdf", data: base64 } },
              { text: "Extract all plain text from this resume PDF accurately. Return only the extracted text." },
            ],
          },
        ],
      }),
      signal: AbortSignal.timeout(15000),
    }
  );
  if (!res.ok) return "";
  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
}

export async function POST(req: NextRequest) {
  try {
    let buffer: Buffer | null = null;
    const contentType = req.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      const file = form.get("file");
      if (!(file instanceof File)) {
        return NextResponse.json({ error: "PDF file is required" }, { status: 400 });
      }
      if (file.size > MAX_BYTES) {
        return NextResponse.json({ error: "Resume must be 5 MB or smaller." }, { status: 400 });
      }
      buffer = Buffer.from(await file.arrayBuffer());
    } else {
      const body = await req.json();
      const b64 = String(body?.resumePdfBase64 || "");
      if (!b64) return NextResponse.json({ error: "resumePdfBase64 is required" }, { status: 400 });
      buffer = Buffer.from(b64, "base64");
      if (buffer.length > MAX_BYTES) {
        return NextResponse.json({ error: "Resume must be 5 MB or smaller." }, { status: 400 });
      }
    }

    let extractedText = "";
    let extractionMethod = "pdf-text";

    try {
      const out = await extractText(new Uint8Array(buffer), { mergePages: true });
      extractedText = String(out?.text || "").trim();
    } catch {
      extractedText = "";
    }

    if (extractedText.length < 40 && process.env.GEMINI_API_KEY) {
      const ocrText = await ocrWithGemini(buffer.toString("base64"), process.env.GEMINI_API_KEY);
      if (ocrText.length > extractedText.length) {
        extractedText = ocrText;
        extractionMethod = "text+ocr";
      }
    }

    const email = (extractedText.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/) || [""])[0];
    const phone = (extractedText.match(/(?:\+|00)?\d[\d\s().-]{7,16}\d/) || [""])[0].replace(/\s+/g, " ").trim();
    const fullName = extractName(extractedText);
    const experienceYears = extractExperienceYears(extractedText);
    const location = extractLocation(extractedText);
    const summary = extractSummary(extractedText);

    const allSkillCandidates = Array.from(new Set([...SUGGESTED_SKILLS, ...EXTRA_SKILLS]));
    const skills = allSkillCandidates.filter((sk) => containsTerm(extractedText, sk));
    const domains = DOMAIN_TERMS.filter((d) => containsTerm(extractedText, d));

    return NextResponse.json({
      fields: {
        fullName,
        email,
        phone,
        location,
        experienceYears,
        skills,
        domains,
        summary,
        resumeText: extractedText.slice(0, 12000),
        extractionMethod,
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: String(err?.message || "Could not parse resume PDF.") },
      { status: 500 }
    );
  }
}
