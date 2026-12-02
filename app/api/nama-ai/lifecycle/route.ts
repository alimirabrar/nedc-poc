import { NextRequest, NextResponse } from "next/server";
import { buildDeterministicLifecycleResult, LIFECYCLE_STAGES } from "@/lib/lifecycle-data";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const stageId = Number(body?.stageId) || 1;
    const employeeId = typeof body?.employeeId === "string" ? body.employeeId : undefined;
    const scenarioText = typeof body?.scenarioText === "string" ? body.scenarioText.trim() : "";
    const language = body?.language === "ar" ? "ar" : "en";
    const action =
      body?.action === "approve" || body?.action === "escalate" ? body.action : "run";

    const result = buildDeterministicLifecycleResult({
      stageId,
      employeeId,
      scenarioText,
      language,
      action,
    });

    const apiKey = process.env.GROQ_API_KEY;
    if (apiKey && action === "run" && scenarioText.length > 0) {
      const stage = LIFECYCLE_STAGES.find((s) => s.id === stageId) || LIFECYCLE_STAGES[0];
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 5500);

        const aiRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          signal: controller.signal,
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: "llama-3.3-70b-versatile",
            temperature: 0.25,
            max_tokens: 550,
            response_format: { type: "json_object" },
            messages: [
              {
                role: "system",
                content:
                  "You are Nama AI Sovereign Core v2.4 for Nama Electricity Distribution Company (NEDC) in Oman. " +
                  "Respond ONLY with valid JSON: {\"summaryEn\": string, \"summaryAr\": string, \"stepNotesEn\": string[4], \"stepNotesAr\": string[4]}. " +
                  "Keep answers concise, factual, referencing OMR to 3 decimal places when currency is relevant, Oman Labour Law / PDPL, and Oracle EBS ISG without core DB changes. Never mention third-party model vendors.",
              },
              {
                role: "user",
                content: `Stage: ${stage.nameEn} (${stage.oraclePackage}). Employee ID: ${employeeId || "E10231"}. Language: ${language}. Request: ${scenarioText}`,
              },
            ],
          }),
        });
        clearTimeout(timer);

        if (aiRes.ok) {
          const data = await aiRes.json();
          const raw = data?.choices?.[0]?.message?.content;
          if (typeof raw === "string") {
            const parsed = JSON.parse(raw);
            if (typeof parsed?.summaryEn === "string" && parsed.summaryEn.trim()) {
              result.summary.en = parsed.summaryEn.trim();
            }
            if (typeof parsed?.summaryAr === "string" && parsed.summaryAr.trim()) {
              result.summary.ar = parsed.summaryAr.trim();
            }
            if (Array.isArray(parsed?.stepNotesEn)) {
              result.steps.forEach((st, idx) => {
                if (typeof parsed.stepNotesEn[idx] === "string" && parsed.stepNotesEn[idx].trim()) {
                  st.aiReasoning = parsed.stepNotesEn[idx].trim();
                }
              });
            }
            if (Array.isArray(parsed?.stepNotesAr)) {
              result.steps.forEach((st, idx) => {
                if (typeof parsed.stepNotesAr[idx] === "string" && parsed.stepNotesAr[idx].trim()) {
                  st.aiReasoningAr = parsed.stepNotesAr[idx].trim();
                }
              });
            }
          }
        }
      } catch {
        // Automatic deterministic fallback ensures uninterrupted execution
      }
    }

    return NextResponse.json(result, { status: 200 });
  } catch {
    const fallback = buildDeterministicLifecycleResult({ stageId: 1 });
    return NextResponse.json(fallback, { status: 200 });
  }
}
