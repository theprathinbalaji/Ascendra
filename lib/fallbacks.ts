/**
 * Offline generators for every AI action. Used by the API route when Gemini is
 * not configured / fails / returns invalid JSON, and by the browser if the API
 * route itself is unreachable. Fully track-aware for all 6 career paths.
 */
import { DiscoveryAnswers, QuestionReview, RoadmapBlock, SkillGapItem, StudentProfile } from "@/types/career";
import {
  adaptRoadmapLocally,
  buildDiagnosticQuiz,
  buildProjects,
  buildReassessmentQuiz,
  buildRoadmap,
  clampHours,
  evaluateDiagnostic,
  isTrackId,
  recommendCareers,
} from "@/lib/engine";

export type AIAction =
  | "recommend_careers"
  | "generate_quiz"
  | "evaluate_assessment"
  | "generate_roadmap"
  | "customize_roadmap"
  | "recalibrate_roadmap"
  | "generate_reassessment"
  | "generate_projects";

export const AI_ACTIONS: AIAction[] = [
  "recommend_careers",
  "generate_quiz",
  "evaluate_assessment",
  "generate_roadmap",
  "customize_roadmap",
  "recalibrate_roadmap",
  "generate_reassessment",
  "generate_projects",
];

const arr = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);
const str = (v: unknown, d = ""): string => (typeof v === "string" ? v : d);

export function getFallbackForAction(action: string, rawPayload: unknown): unknown {
  const payload = (rawPayload && typeof rawPayload === "object" ? rawPayload : {}) as Record<string, unknown>;
  const trackId = isTrackId(payload.trackId) ? payload.trackId : "fullstack";
  const nonce = str(payload.nonce, String(Date.now()));

  switch (action) {
    case "recommend_careers":
      return {
        recommendations: recommendCareers(
          payload.profile as Partial<StudentProfile> | null,
          payload.discoveryAnswers as Partial<DiscoveryAnswers> | null
        ),
      };

    case "generate_quiz":
      return { questions: buildDiagnosticQuiz(trackId, nonce) };

    case "generate_reassessment":
      return {
        questions: buildReassessmentQuiz(
          trackId,
          arr<{ skill?: string } | string>(payload.weakSkills).map((s) => (typeof s === "string" ? s : str(s?.skill))),
          arr<string>(payload.excludeQuestions).map(String),
          nonce
        ),
      };

    case "evaluate_assessment": {
      const score = Number(payload.score);
      return evaluateDiagnostic(
        trackId,
        arr<QuestionReview>(payload.reviews),
        arr<string>(payload.existingSkills).map(String),
        Number.isFinite(score) ? score : 0
      );
    }

    case "generate_roadmap":
      return {
        roadmap: buildRoadmap(trackId, arr<SkillGapItem>(payload.skills), clampHours(payload.weeklyHours)),
      };

    case "customize_roadmap":
    case "recalibrate_roadmap":
      return adaptRoadmapLocally(
        trackId,
        arr<RoadmapBlock>(payload.pendingRoadmap),
        str(payload.instruction),
        clampHours(payload.weeklyHours)
      );

    case "generate_projects":
      return { projects: buildProjects(trackId) };

    default:
      return {};
  }
}
