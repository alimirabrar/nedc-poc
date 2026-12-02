import { NextRequest, NextResponse } from "next/server";
import type { InterviewTurn, RecommendationKey } from "@/lib/talent";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.0-flash";

async function callGemini(apiKey: string, prompt: string): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.35,
        maxOutputTokens: 900,
        responseMimeType: "application/json",
      },
    }),
    signal: AbortSignal.timeout(18000),
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Gemini HTTP ${res.status}: ${errText.slice(0, 140)}`);
  }
  const json = await res.json();
  const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("Empty Gemini response");
  return text;
}

function parseJsonSafe<T>(raw: string): T | null {
  try {
    const cleaned = raw.replace(/^```json\s*/i, "").replace(/```\s*$/i, "").trim();
    return JSON.parse(cleaned) as T;
  } catch {
    return null;
  }
}

export async function GET() {
  return NextResponse.json({
    service: "NEDC Gemini Live Interview Engine",
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    model: GEMINI_MODEL,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const action = body?.action as "start" | "turn" | "complete";
    const apiKey = (body?.geminiApiKey || process.env.GEMINI_API_KEY || "").trim();
    const jobTitle = String(body?.jobTitle || "Senior Utility Engineer");
    const requiredSkills: string[] = Array.isArray(body?.requiredSkills) ? body.requiredSkills : [];
    const candidateName = String(body?.candidateName || "Candidate");
    const lang = body?.lang === "ar" ? "ar" : "en";

    if (action === "start") {
      if (apiKey) {
        try {
          const prompt = `You are a professional bilingual HR & technical interviewer at Nama Electricity Distribution Company (NEDC), Oman.
Generate 4 structured interview questions in ${lang === "ar" ? "Arabic" : "English"} for ${candidateName} applying for "${jobTitle}" (Required skills: ${requiredSkills.join(", ") || "Utility Engineering, Safety, Teamwork"}).
Return STRICT JSON:
{
  "greeting": "short warm spoken greeting introducing yourself as Nama Gemini Live Interviewer",
  "questions": [
    { "category": "experience", "prompt": "..." },
    { "category": "technical", "prompt": "..." },
    { "category": "role", "prompt": "..." },
    { "category": "problem_solving", "prompt": "..." }
  ]
}`;
          const raw = await callGemini(apiKey, prompt);
          const parsed = parseJsonSafe<{ greeting: string; questions: { category: string; prompt: string }[] }>(raw);
          if (parsed?.questions?.length) {
            return NextResponse.json({ mode: "gemini", model: GEMINI_MODEL, ...parsed });
          }
        } catch {
          // Fall through to deterministic questions
        }
      }

      const sk = requiredSkills.slice(0, 3).join(", ") || "utility operations";
      const questions =
        lang === "ar"
          ? [
              { category: "experience", prompt: `حدثنا باختصار عن أبرز مشروع عملت عليه مؤخراً ويرتبط بوظيفة ${jobTitle}.` },
              { category: "technical", prompt: `ما هي خبرتك العملية في ${sk} وكيف تطبقها في بيئة العمل اليومية؟` },
              { category: "role", prompt: `كيف تضمن الالتزام بمعايير السلامة وجودة الخدمة في ${jobTitle}؟` },
              { category: "problem_solving", prompt: `صف موقفاً واجهت فيه مشكلة تشغيلية أو فنية مفاجئة، وكيف قمت بتشخيصها وحلها؟` },
            ]
          : [
              { category: "experience", prompt: `Walk me through a recent project you led that directly prepares you for ${jobTitle} at NEDC.` },
              { category: "technical", prompt: `How have you applied ${sk} in production or utility environments, and what trade-offs did you manage?` },
              { category: "role", prompt: `In ${jobTitle}, how do you balance operational speed with strict safety, compliance, and reliability standards?` },
              { category: "problem_solving", prompt: `Tell me about a high-pressure incident or unexpected failure you diagnosed. What steps did you take to resolve it?` },
            ];

      return NextResponse.json({
        mode: "fallback",
        model: "NEDC Structured Interviewer",
        greeting:
          lang === "ar"
            ? `مرحباً ${candidateName}، أهلاً بك في المقابلة الذكية لوظيفة ${jobTitle} في شركة نماء لتوزيع الكهرباء. سنبدأ بالسؤال الأول.`
            : `Welcome ${candidateName} to your Nama Electricity Distribution Company live AI interview for ${jobTitle}. Let's begin with your first question.`,
        questions,
      });
    }

    if (action === "turn") {
      const question = String(body?.question || "");
      const answer = String(body?.answer || "").trim();
      const nextQuestion = body?.nextQuestion ? String(body.nextQuestion) : null;

      if (apiKey && answer.length > 2) {
        try {
          const prompt = `You are the Nama Electricity Distribution Company (NEDC) AI Interviewer evaluating a candidate for "${jobTitle}".
Question asked: "${question}"
Candidate's answer: "${answer}"
${nextQuestion ? `Next question to transition into naturally: "${nextQuestion}"` : "This was the final question. Thank the candidate warmly."}
Return STRICT JSON:
{
  "score": <integer 40..98 based on specificity, technical accuracy, and clarity>,
  "feedback": "<concise 1-sentence evaluation note for the HR scorecard>",
  "spokenReply": "<1-2 concise natural spoken sentences acknowledging their answer${nextQuestion ? " and asking the next question" : " and concluding the interview"}>"
}`;
          const raw = await callGemini(apiKey, prompt);
          const parsed = parseJsonSafe<{ score: number; feedback: string; spokenReply: string }>(raw);
          if (parsed && typeof parsed.score === "number") {
            return NextResponse.json({ mode: "gemini", model: GEMINI_MODEL, ...parsed });
          }
        } catch {
          // Fall through to deterministic scoring
        }
      }

      const words = answer.split(/\s+/).filter(Boolean).length;
      const skillHits = requiredSkills.filter((s) => answer.toLowerCase().includes(s.toLowerCase().split(" ")[0])).length;
      const score = Math.min(95, Math.max(55, 62 + Math.min(20, Math.round(words * 0.6)) + skillHits * 5));
      const feedback =
        words >= 18
          ? "Clear, structured response with concrete operational detail."
          : "Concise response; could include more specific metrics or examples.";
      const spokenReply = nextQuestion
        ? lang === "ar"
          ? `شكراً على إجابتك. لننتقل للسؤال التالي: ${nextQuestion}`
          : `Thank you for sharing that. Moving to the next question: ${nextQuestion}`
        : lang === "ar"
        ? "شكراً جزيلاً لك. لقد أنهينا جميع الأسئلة، ويمكنك الآن إنهاء المقابلة لإصدار التقرير."
        : "Thank you very much. That completes all interview questions — you can now submit to generate your evaluation report.";

      return NextResponse.json({ mode: "fallback", model: "NEDC Structured Interviewer", score, feedback, spokenReply });
    }

    if (action === "complete") {
      const turns: InterviewTurn[] = Array.isArray(body?.transcript) ? body.transcript : [];
      if (apiKey && turns.length > 0) {
        try {
          const prompt = `Synthesize an HR Interview Intelligence scorecard for ${candidateName} applying for "${jobTitle}" at NEDC Oman.
Transcript: ${JSON.stringify(turns)}
Return STRICT JSON:
{
  "overallScore": <0-100 integer>,
  "recommendation": "advance_to_human_review" | "review_further" | "insufficient_evidence",
  "criteria": {
    "experience_evidence": <0-100>,
    "technical_depth": <0-100>,
    "job_requirements_alignment": <0-100>,
    "problem_solving": <0-100>
  },
  "summary": "<2-3 sentence executive summary for the HR panel>"
}`;
          const raw = await callGemini(apiKey, prompt);
          const parsed = parseJsonSafe<any>(raw);
          if (parsed && typeof parsed.overallScore === "number") {
            return NextResponse.json({ mode: "gemini", model: GEMINI_MODEL, ...parsed });
          }
        } catch {
          // Fall through
        }
      }

      const avg = turns.length
        ? Math.round(turns.reduce((a, t) => a + (t.score || 70), 0) / turns.length)
        : 75;
      const recommendation: RecommendationKey =
        avg >= 82 ? "advance_to_human_review" : avg >= 65 ? "review_further" : "insufficient_evidence";
      const byCat = (cat: string) =>
        turns.find((t) => t.category === cat)?.score ?? avg;

      return NextResponse.json({
        mode: "fallback",
        model: "NEDC Structured Interviewer",
        overallScore: avg,
        recommendation,
        criteria: {
          experience_evidence: byCat("experience"),
          technical_depth: byCat("technical"),
          job_requirements_alignment: byCat("role"),
          problem_solving: byCat("problem_solving"),
        },
        summary: `${candidateName} completed the structured AI interview for ${jobTitle} with an overall score of ${avg}/100. Scores are advisory only and await human HR/hiring-manager review.`,
      });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: String(err?.message || err) }, { status: 500 });
  }
}
