import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { AI_ACTIONS, AIAction, getFallbackForAction } from "@/lib/fallbacks";
import {
  buildDiagnosticQuiz,
  buildReassessmentQuiz,
  isTrackId,
  normalizeProjects,
  normalizeQuestions,
  normalizeRecommendations,
  normalizeRoadmap,
  parseAdaptationIntent,
  clampHours,
} from "@/lib/engine";
import { getTrackContent } from "@/lib/trackContent";
import { CAREER_TRACKS } from "@/lib/careers";

interface AIRequestBody {
  action: AIAction;
  payload: Record<string, unknown>;
}

const PRIMARY_MODEL = process.env.GEMINI_PRIMARY_MODEL || "gemini-2.5-flash-lite";
const FALLBACK_MODEL = process.env.GEMINI_FALLBACK_MODEL || "gemini-2.5-flash";
const AI_TIMEOUT_MS = 25_000;

const QUESTION_SCHEMA = `{ "questions": [{ "id": string, "type": "concept" | "scenario", "skillTested": string, "question": string, "options": [string, string, string, string], "correctIndex": 0|1|2|3, "explanation": string }] }`;
const ROADMAP_SCHEMA = `{ "roadmap": [{ "id": string, "weekRange": string, "milestoneTitle": string, "focusSkill": string, "tasks": [{ "id": string, "title": string, "objective": string, "estimatedHours": number, "completionCriteria": string, "resources": [{ "title": string, "url": string, "type": "docs"|"tutorial"|"practice" }], "completed": false }] }] }`;

function buildPrompt(action: AIAction, payload: Record<string, unknown>): string {
  const trackId = isTrackId(payload.trackId) ? payload.trackId : "fullstack";
  const content = getTrackContent(trackId);
  const skillNames = content.skills.map((s) => s.name);
  const data = JSON.stringify(payload);

  switch (action) {
    case "recommend_careers": {
      const tracks = CAREER_TRACKS.map((t) => ({ id: t.id, title: t.title, coreSkills: t.coreSkills }));
      return `You are a technical career advisor for university students.
Tracks: ${JSON.stringify(tracks)}.
Student profile and 3 discovery answers: ${data}.
Weigh the discovery answers and stated interests most heavily, then transferable existing skills, then the stated targetRole.
Pick the TOP 2 best-fit tracks (distinct ids, strictly from the ids above). matchScore is 0-100 (first > second). The reason must cite the student's actual interests/answers/skills in one sentence.
Return JSON: { "recommendations": [{ "trackId": string, "matchScore": number, "reason": string }] }`;
    }

    case "generate_quiz":
      return `Generate exactly 5 diagnostic multiple-choice questions for the "${payload.roleTitle}" track (3 conceptual + 2 practical scenario questions).
Use EXACTLY one question per skill, and set "skillTested" to the exact skill name from this list: ${JSON.stringify(skillNames)}.
Student's self-reported skills: ${JSON.stringify(payload.existingSkills || [])}.
Each question has 4 distinct options, exactly one correct; vary the position of the correct answer.
Return JSON: ${QUESTION_SCHEMA}`;

    case "generate_reassessment":
      return `Generate exactly 5 FRESH multiple-choice questions for the "${payload.roleTitle}" track that target ONLY these weak or missing skills: ${JSON.stringify(payload.weakSkills)}.
Spread the questions across those skills and set "skillTested" to the exact skill name it tests.
Do NOT repeat any of these previously asked questions: ${JSON.stringify(payload.excludeQuestions || [])}.
Each question has 4 distinct options, exactly one correct; vary the position of the correct answer.
Return JSON: ${QUESTION_SCHEMA}`;

    case "generate_roadmap":
      return `Create a time-ordered learning roadmap for a student targeting "${payload.roleTitle}".
The student can study ${clampHours(payload.weeklyHours)} hours per week. Skill report: ${JSON.stringify(payload.skills)}.
Create one milestone block per "missing" or "needs_improvement" skill (foundations first), skipping "existing" skills, and finish with a capstone block.
Each block has 2-3 concrete tasks with realistic estimatedHours (1-10) and 1-3 resources linking to official documentation or reputable free learning sites (real https URLs only).
Return JSON: ${ROADMAP_SCHEMA}`;

    case "customize_roadmap":
    case "recalibrate_roadmap":
      return `You are adapting a student's "${payload.roleTitle}" learning roadmap. They study ${clampHours(payload.weeklyHours)} hours/week.
Already-completed tasks (locked; do NOT include them in your output): ${JSON.stringify(payload.completedTitles || [])}.
Remaining (pending) roadmap to restructure: ${JSON.stringify(payload.pendingRoadmap)}.
Student request / blocker: "${payload.instruction}".
Rewrite ONLY the pending work so it clearly reflects the request (e.g. add warm-ups if it's too hard, drop basics if they already know them, reprioritise topics they want to focus on, trim scope if they have fewer hours). Keep useful existing tasks and their resource URLs. Every task must have "completed": false.
Return JSON: ${ROADMAP_SCHEMA.slice(0, -1)}, "adaptationSummary": string }`;

    case "generate_projects":
      return `Generate 3 portfolio projects (exactly 1 Beginner, 1 Intermediate, 1 Advanced) for a "${payload.roleTitle}" student that close these skill gaps: ${JSON.stringify(payload.skills)}.
Include an ATS-ready, metric-oriented resumeBullet for each project.
Return JSON: { "projects": [{ "id": string, "difficulty": "Beginner"|"Intermediate"|"Advanced", "title": string, "description": string, "techStack": string[], "objectives": string[], "expectedOutcome": string, "resumeBullet": string, "built": false }] }`;

    default:
      return "";
  }
}

/** Validate + repair model output. Returns null when it is unusable. */
function validate(action: AIAction, data: unknown, payload: Record<string, unknown>): unknown | null {
  const trackId = isTrackId(payload.trackId) ? payload.trackId : "fullstack";
  const nonce = String(payload.nonce || Date.now());
  const stamp = Date.now().toString(36);

  switch (action) {
    case "recommend_careers": {
      const recs = normalizeRecommendations(data);
      return recs ? { recommendations: recs } : null;
    }
    case "generate_quiz": {
      const qs = normalizeQuestions(data, trackId, buildDiagnosticQuiz(trackId, nonce));
      return qs ? { questions: qs } : null;
    }
    case "generate_reassessment": {
      const weak = (Array.isArray(payload.weakSkills) ? payload.weakSkills : []).map((s) =>
        typeof s === "string" ? s : String((s as { skill?: string })?.skill || "")
      );
      const exclude = (Array.isArray(payload.excludeQuestions) ? payload.excludeQuestions : []).map(String);
      const qs = normalizeQuestions(data, trackId, buildReassessmentQuiz(trackId, weak, exclude, nonce));
      return qs ? { questions: qs } : null;
    }
    case "generate_roadmap": {
      const roadmap = normalizeRoadmap(data, `${trackId}-r${stamp}`);
      return roadmap ? { roadmap } : null;
    }
    case "customize_roadmap":
    case "recalibrate_roadmap": {
      const roadmap = normalizeRoadmap(data, `${trackId}-a${stamp}`);
      if (!roadmap) return null;
      const summary = (data as { adaptationSummary?: unknown })?.adaptationSummary;
      const intent = parseAdaptationIntent(String(payload.instruction || ""), clampHours(payload.weeklyHours));
      let hoursPerWeek = intent.hoursPerWeek;
      if (intent.targetWeeks) {
        const total = roadmap.reduce((s, b) => s + b.tasks.reduce((x, t) => x + t.estimatedHours, 0), 0);
        hoursPerWeek = Math.max(1, Math.ceil(total / intent.targetWeeks));
      }
      return {
        roadmap,
        adaptationSummary:
          typeof summary === "string" && summary.trim()
            ? `${summary.trim()} Completed tasks stayed locked.`
            : "Recalibrated your remaining milestones. Completed tasks stayed locked.",
        hoursPerWeek,
      };
    }
    case "generate_projects": {
      const projects = normalizeProjects(data, trackId);
      return projects ? { projects } : null;
    }
    default:
      return null;
  }
}

async function callGeminiJSON(ai: GoogleGenAI, model: string, prompt: string): Promise<unknown> {
  const request = ai.models.generateContent({
    model,
    contents: prompt,
    config: { responseMimeType: "application/json", temperature: 0.4 },
  });
  const timeout = new Promise<never>((_, reject) => setTimeout(() => reject(new Error("AI request timed out")), AI_TIMEOUT_MS));
  const response = await Promise.race([request, timeout]);
  const text = response.text;
  if (!text) throw new Error("Empty model response");
  return JSON.parse(text);
}

export async function POST(req: NextRequest) {
  let body: AIRequestBody;
  try {
    body = (await req.json()) as AIRequestBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const action = body?.action;
  if (!AI_ACTIONS.includes(action)) {
    return NextResponse.json({ error: `Unknown action: ${String(action)}` }, { status: 400 });
  }
  const payload = body.payload && typeof body.payload === "object" ? body.payload : {};

  // Scoring is deterministic so Demonstrated Proficiency and skill tiers come
  // strictly from the student's answers — never from a model's opinion.
  if (action === "evaluate_assessment") {
    return NextResponse.json({ data: getFallbackForAction(action, payload), source: "engine" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_google_ai_studio_api_key_here") {
    return NextResponse.json({ data: getFallbackForAction(action, payload), source: "fallback" });
  }

  const ai = new GoogleGenAI({ apiKey });
  const prompt = buildPrompt(action, payload);

  for (const model of [PRIMARY_MODEL, FALLBACK_MODEL]) {
    try {
      const raw = await callGeminiJSON(ai, model, prompt);
      const data = validate(action, raw, payload);
      if (data) return NextResponse.json({ data, source: model });
      console.warn(`[Ascendra] ${model} returned invalid data for ${action}`);
    } catch (err) {
      console.warn(`[Ascendra] ${model} failed for ${action}:`, err instanceof Error ? err.message : err);
    }
  }

  return NextResponse.json({ data: getFallbackForAction(action, payload), source: "fallback" });
}
