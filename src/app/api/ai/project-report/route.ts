import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { handleGeminiError } from '@/lib/geminiError';
import { ProjectTransparencyReportData } from '@/types/project';

const REQUEST_TIMEOUT_MS = 25000;

const SYSTEM_INSTRUCTION = `You are a cautious project accountability analyst for ProofPath.
Analyze ONLY the structured project data provided in the prompt.
RULES:
1. Clearly distinguish reported project data from your analytical interpretation.
2. Do NOT invent missing facts, receipts, or beneficiaries. If data is insufficient, say so.
3. Do NOT claim fraud, corruption, or verified real-world completion.
4. Keep the report concise, factual, and readable in under one minute.
5. Return ONLY valid JSON matching the requested schema.`;

export async function POST(req: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const modelName = process.env.GEMINI_MODEL?.trim() || 'gemini-3.5-flash-lite';

  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          'Live AI project reports require GEMINI_API_KEY to be configured on the server.',
        code: 'AI_NOT_CONFIGURED',
      },
      { status: 503 }
    );
  }

  let body: { projectSummary?: Record<string, unknown> };
  try {
    body = (await req.json()) as { projectSummary?: Record<string, unknown> };
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  if (!body.projectSummary || typeof body.projectSummary !== 'object') {
    return NextResponse.json({ error: 'Missing projectSummary payload.' }, { status: 400 });
  }

  const serialized = JSON.stringify(body.projectSummary).slice(0, 8000);
  const prompt = `Generate a concise ProofPath transparency report for this project data:
${serialized}

Return JSON with this exact structure:
{
  "projectOverview": "1-2 sentence overview of what was promised",
  "progressSummary": "1-2 sentences on milestone status",
  "financialOverview": "1-2 sentences comparing target budget, raised funding, and reported spending",
  "evidenceCompleteness": "1-2 sentences on submitted evidence vs remaining gaps",
  "potentialConcerns": ["concise bullet points"],
  "unansweredQuestions": ["questions a reviewer should ask"],
  "recommendedNextSteps": ["concrete next actions"]
}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: modelName,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.15,
        maxOutputTokens: 1000,
        responseMimeType: 'application/json',
        abortSignal: controller.signal,
      },
    });

    clearTimeout(timeout);
    const text = response.text?.trim();
    if (!text) {
      return NextResponse.json({ error: 'Empty AI response.' }, { status: 502 });
    }

    const parsed = JSON.parse(text) as Record<string, unknown>;
    const toArr = (v: unknown) =>
      Array.isArray(v) ? v.map((x) => String(x)).filter(Boolean) : [];

    const report: ProjectTransparencyReportData = {
      projectOverview: String(parsed.projectOverview || ''),
      progressSummary: String(parsed.progressSummary || ''),
      financialOverview: String(parsed.financialOverview || ''),
      evidenceCompleteness: String(parsed.evidenceCompleteness || ''),
      potentialConcerns: toArr(parsed.potentialConcerns),
      unansweredQuestions: toArr(parsed.unansweredQuestions),
      recommendedNextSteps: toArr(parsed.recommendedNextSteps),
      disclaimer:
        'AI-generated summary of application data. Does not verify real-world completion or receipt authenticity.',
      modelUsed: modelName,
    };

    return NextResponse.json(report, { status: 200 });
  } catch (err: unknown) {
    clearTimeout(timeout);
    return handleGeminiError(
      err,
      '/api/ai/project-report',
      modelName,
      controller.signal.aborted
    );
  }
}

