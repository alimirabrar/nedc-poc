import { NextRequest, NextResponse } from "next/server";
import type { InterviewTurn, RecommendationKey } from "@/lib/talent";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const PRIMARY_GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const FALLBACK_GEMINI_MODEL = "gemini-2.0-flash";

async function callGroq(prompt: string): Promise<string> {
  const groqKey = (process.env.GROQ_API_KEY || "").trim();
  if (!groqKey) throw new Error("Missing GROQ_API_KEY");
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${groqKey}`,
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      temperature: 0.25,
      max_tokens: 1100,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "You are NAMA Live AI, an objective senior technical & HR interview evaluator for Nama Electricity Distribution Company (NEDC), Oman. Return ONLY valid JSON.",
        },
        { role: "user", content: prompt },
      ],
    }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) {
    throw new Error(`Scoring engine HTTP ${res.status}`);
  }
  const data = await res.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) throw new Error("Empty evaluation response");
  return content;
}

async function callGemini(apiKey: string, prompt: string): Promise<{ text: string; model: string }> {
  const models = Array.from(new Set([PRIMARY_GEMINI_MODEL, FALLBACK_GEMINI_MODEL]));
  let lastErr = "Gemini call failed";

  for (const model of models) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.35,
            maxOutputTokens: 1000,
            responseMimeType: "application/json",
          },
        }),
        signal: AbortSignal.timeout(18000),
      });
      if (!res.ok) {
        const errText = await res.text().catch(() => "");
        lastErr = `Gemini ${model} HTTP ${res.status}: ${errText.slice(0, 120)}`;
        continue;
      }
      const json = await res.json();
      const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) return { text, model };
    } catch (e: any) {
      lastErr = String(e?.message || e);
    }
  }
  throw new Error(lastErr);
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
    service: "NAMA Live AI Interview Engine",
    configured: Boolean(process.env.GEMINI_API_KEY),
    model: PRIMARY_GEMINI_MODEL,
  });
}

function detectDeveloperRole(jobTitle: string, skills: string[]): boolean {
  const blob = `${jobTitle} ${skills.join(" ")}`.toLowerCase();
  return /\b(developer|software|programmer|full[- ]?stack|backend|frontend|integration|oic|isg|sql|pl-sql|python|typescript|javascript|next\.js|react|api)\b/.test(
    blob
  );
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
      const isDeveloper = detectDeveloperRole(jobTitle, requiredSkills);
      if (apiKey) {
        try {
          const langRule =
            lang === "ar"
              ? "CRITICAL: ALL output text (greeting and every question prompt) MUST be written strictly in natural Arabic script (العربية). Do NOT write questions in English."
              : "Write the greeting and all questions in clear professional English.";
          const prompt = `You are NAMA Live AI, a professional bilingual interviewer at Nama Electricity Distribution Company (NEDC), Oman.
${langRule}
Generate 4 structured interview questions for ${candidateName} applying for "${jobTitle}" (Required skills: ${requiredSkills.join(", ") || "Utility Engineering, Safety, Teamwork"}).
${isDeveloper
  ? "Because this is a technical/developer/integration role, Questions 3 and 4 MUST be hands-on coding or SQL/API architecture problems suitable for a live coding canvas."
  : "Because this is an electricity/utility/operations role, all 4 questions should be conversational voice-to-voice engineering, safety, and problem-solving questions."}
Return STRICT JSON:
{
  "greeting": "short warm spoken greeting introducing yourself as NAMA Live AI Interviewer",
  "questions": [
    { "category": "experience", "prompt": "..." },
    { "category": "technical", "prompt": "..." },
    { "category": "${isDeveloper ? "coding" : "role"}", "prompt": "..." },
    { "category": "${isDeveloper ? "coding" : "problem_solving"}", "prompt": "..." }
  ]
}`;
          const { text, model } = await callGemini(apiKey, prompt);
          const parsed = parseJsonSafe<{ greeting: string; questions: { category: string; prompt: string }[] }>(text);
          if (parsed?.questions?.length) {
            // Verify Arabic script if lang === "ar"
            const hasArabic = /[\u0600-\u06FF]/.test(parsed.questions[0]?.prompt || "");
            if (lang !== "ar" || hasArabic) {
              return NextResponse.json({ mode: "live", model, isDeveloper, ...parsed });
            }
          }
        } catch {
          // Fall through to deterministic questions
        }
      }

      const sk = requiredSkills.slice(0, 3).join(", ") || (lang === "ar" ? "عمليات الشبكة الكهربائية" : "utility operations");
      const questions =
        lang === "ar"
          ? [
              { category: "experience", prompt: `حدثنا باختصار عن أبرز مشروع عملت عليه مؤخراً ويرتبط بوظيفة ${jobTitle}.` },
              { category: "technical", prompt: `ما هي خبرتك العملية في ${sk} وكيف تطبقها في بيئة العمل اليومية؟` },
              {
                category: isDeveloper ? "coding" : "role",
                prompt: isDeveloper
                  ? `في لوحة البرمجة أمامك، اكتب دالة أو استعلام SQL/REST يعالج التحقق من بيانات الموظف أو الإجازات بأمان.`
                  : `كيف تضمن الالتزام بمعايير السلامة الكهربائية وجودة الخدمة في ${jobTitle}؟`,
              },
              {
                category: isDeveloper ? "coding" : "problem_solving",
                prompt: isDeveloper
                  ? `في لوحة البرمجة، اكتب آلية إعادة المحاولة (Retry with Idempotency) عند تعطل استدعاء واجهة برمجية.`
                  : `صف موقفاً واجهت فيه عطلاً مفاجئاً في الشبكة أو مشكلة تشغيلية، وكيف قمت بتشخيصها وحلها؟`,
              },
            ]
          : [
              { category: "experience", prompt: `Walk me through a recent project you led that directly prepares you for ${jobTitle} at NEDC.` },
              { category: "technical", prompt: `How have you applied ${sk} in production or utility environments, and what trade-offs did you manage?` },
              {
                category: isDeveloper ? "coding" : "role",
                prompt: isDeveloper
                  ? `Using the Coding Canvas, write a clean function or SQL/API handler that validates an employee leave request against overlap and balance rules.`
                  : `In ${jobTitle}, how do you balance operational speed with strict HV safety, compliance, and grid reliability standards?`,
              },
              {
                category: isDeveloper ? "coding" : "problem_solving",
                prompt: isDeveloper
                  ? `Using the Coding Canvas, implement an idempotent retry wrapper or query optimization for high-concurrency self-service requests.`
                  : `Tell me about a high-pressure grid or operational incident you diagnosed. What exact steps did you take to isolate and resolve it?`,
              },
            ];

      return NextResponse.json({
        mode: "structured",
        isDeveloper,
        greeting:
          lang === "ar"
            ? `مرحباً ${candidateName}، أهلاً بك في المقابلة الذكية لوظيفة ${jobTitle} في شركة نماء لتوزيع الكهرباء. سنبدأ بالسؤال الأول.`
            : `Welcome ${candidateName} to your NAMA Live AI interview for ${jobTitle}. Let's begin with your first question.`,
        questions,
      });
    }

    if (action === "turn") {
      const question = String(body?.question || "");
      const answer = String(body?.answer || "").trim();
      const code = String(body?.code || "").trim();
      const combinedAnswer = code ? `${answer}\n\n[Submitted Code]:\n${code}` : answer;
      const nextQuestion = body?.nextQuestion ? String(body.nextQuestion) : null;

      if (!combinedAnswer) {
        return NextResponse.json({
          mode: "live",
          score: 0,
          feedback: lang === "ar" ? "لم يقدم المرشح أي إجابة." : "No answer was provided by the candidate.",
          spokenReply: nextQuestion
            ? lang === "ar"
              ? `لم أستلم إجابة. لننتقل إلى السؤال التالي: ${nextQuestion}`
              : `I didn't receive an answer. Let's move to the next question: ${nextQuestion}`
            : lang === "ar"
            ? "شكراً لك. انتهت المقابلة."
            : "Thank you. That concludes the interview.",
        });
      }

      const langRule =
        lang === "ar"
          ? "Respond strictly in Arabic script (العربية) for spokenReply and feedback."
          : "Respond in clear English for spokenReply and feedback.";
      const prompt = `You are NAMA Live AI, a strict technical and HR evaluator for "${jobTitle}" (Required skills: ${requiredSkills.join(", ") || "Utility Engineering"}) at Nama Electricity Distribution Company (NEDC), Oman.
${langRule}
Question asked: "${question}"
Candidate's answer: "${combinedAnswer}"
${nextQuestion ? `Next question to transition into naturally: "${nextQuestion}"` : "This was the final question. Thank the candidate professionally."}
SCORING RULES (0 to 100):
- 0-10: Candidate said "idk", "I don't know", "skip", gibberish, profanity, or gave no meaningful answer.
- 11-39: Very vague, off-topic, or one-line answer with no technical/operational substance.
- 40-69: Partially relevant answer but missing concrete examples, metrics, or depth.
- 70-84: Solid, relevant answer with clear experience.
- 85-98: Exceptional, detailed answer with exact engineering/operational specifics.
Return STRICT JSON:
{
  "score": <integer 0..100>,
  "feedback": "<specific 1-2 sentence evaluation referencing what the candidate actually said and why they earned this score>",
  "spokenReply": "<1-2 concise natural spoken sentences acknowledging their answer${nextQuestion ? " and asking the next question" : " and concluding the interview"}>"
}`;

      if (process.env.GROQ_API_KEY) {
        try {
          const text = await callGroq(prompt);
          const parsed = parseJsonSafe<{ score: number; feedback: string; spokenReply: string }>(text);
          if (parsed && typeof parsed.score === "number") {
            return NextResponse.json({ mode: "live", ...parsed });
          }
        } catch {
          // Try Gemini backup if available
        }
      }
      if (apiKey) {
        try {
          const { text } = await callGemini(apiKey, prompt);
          const parsed = parseJsonSafe<{ score: number; feedback: string; spokenReply: string }>(text);
          if (parsed && typeof parsed.score === "number") {
            return NextResponse.json({ mode: "live", ...parsed });
          }
        } catch {
          // Return explicit service error instead of fake fallback
        }
      }

      return NextResponse.json(
        { error: "NAMA Live AI evaluation engine is unavailable. Ensure GROQ_API_KEY is configured." },
        { status: 503 }
      );
    }

    if (action === "complete") {
      const turns: InterviewTurn[] = Array.isArray(body?.transcript) ? body.transcript : [];
      if (turns.length === 0) {
        return NextResponse.json({ error: "No interview transcript provided for evaluation." }, { status: 400 });
      }

      const langInstr =
        lang === "ar"
          ? "Write summary, strengths, and improvements strictly in Arabic (العربية)."
          : "Write summary, strengths, and improvements in clear executive English.";
      const prompt = `Judge this complete interview transcript objectively and strictly for ${candidateName} applying for "${jobTitle}" (Required skills: ${requiredSkills.join(", ") || "Utility Engineering, Safety"}) at Nama Electricity Distribution Company (NEDC), Oman.
${langInstr}
CRITICAL SCORING RULES:
- Evaluate ONLY what the candidate actually said in the transcript.
- If the candidate answered "idk", "I don't know", gibberish, or gave non-answers, score 0-15 overall and 0-15 on criteria, set recommendation to "insufficient_evidence", list "None demonstrated" or specific lack of answers, and clearly explain why in the summary.
- If answers were weak/vague, score 20-50 and set "insufficient_evidence" or "review_further".
- Only score 75+ when the candidate demonstrated real, concrete technical/operational knowledge.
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
  "summary": "<3-4 sentence detailed evaluation reasoning citing specific answers and evidence from the transcript>",
  "strengths": ["<specific strength or 'No technical strengths demonstrated'>"],
  "improvements": ["<specific gap or follow-up area 1>", "<specific gap or follow-up area 2>"]
}`;

      if (process.env.GROQ_API_KEY) {
        try {
          const text = await callGroq(prompt);
          const parsed = parseJsonSafe<any>(text);
          if (parsed && typeof parsed.overallScore === "number") {
            return NextResponse.json({ mode: "live", ...parsed });
          }
        } catch {
          // Try Gemini backup if available
        }
      }
      if (apiKey) {
        try {
          const { text } = await callGemini(apiKey, prompt);
          const parsed = parseJsonSafe<any>(text);
          if (parsed && typeof parsed.overallScore === "number") {
            return NextResponse.json({ mode: "live", ...parsed });
          }
        } catch {
          // Return explicit service error instead of fake fallback
        }
      }

      return NextResponse.json(
        { error: "NAMA Live AI final scoring engine is unavailable. Ensure GROQ_API_KEY is configured." },
        { status: 503 }
      );
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: String(err?.message || err) }, { status: 500 });
  }
}
