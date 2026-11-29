"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  XCircle,
  Loader2,
  Pin,
  AlertTriangle,
  Award,
  ArrowRight,
} from "lucide-react";
import { CAREER_TRACKS } from "@/lib/careers";
import { useCareer } from "@/context/CareerContext";
import { callAI } from "@/lib/aiClient";
import {
  buildDiagnosticQuiz,
  buildProjects,
  buildRoadmap,
  evaluateDiagnostic,
  isTrackId,
  normalizeQuestions,
  scoreQuiz,
  stageFromScore,
} from "@/lib/engine";
import {
  AssessmentReport,
  CareerTrackId,
  PortfolioProject,
  QuizQuestion,
  RoadmapBlock,
} from "@/types/career";

function AssessContent({ trackId }: { trackId: CareerTrackId }) {
  const router = useRouter();
  const trackMeta = CAREER_TRACKS.find((t) => t.id === trackId) || CAREER_TRACKS[0];

  const { state, pinCareerPath } = useCareer();

  // Default slot: the slot already holding this track, else the first free slot.
  const defaultSlot = (): "primary" | "secondary" => {
    if (state.primaryCareer?.trackId === trackMeta.id) return "primary";
    if (state.secondaryCareer?.trackId === trackMeta.id) return "secondary";
    if (!state.primaryCareer) return "primary";
    if (!state.secondaryCareer) return "secondary";
    return "primary";
  };

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [loadingQuiz, setLoadingQuiz] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [report, setReport] = useState<AssessmentReport | null>(null);
  const [pinSlot, setPinSlot] = useState<"primary" | "secondary">(defaultSlot);
  const [pinning, setPinning] = useState(false);
  const [confirmOverwrite, setConfirmOverwrite] = useState(false);

  // read the profile through a ref so later state changes never re-trigger the quiz fetch
  const profileRef = useRef(state.profile);
  useEffect(() => {
    profileRef.current = state.profile;
  }, [state.profile]);

  // Fresh quiz exactly once per track (this component is keyed by track id)
  useEffect(() => {
    let active = true;
    async function fetchQuiz() {
      const fallback = buildDiagnosticQuiz(trackMeta.id, String(Date.now()));
      try {
        const data = await callAI<{ questions?: QuizQuestion[] }>("generate_quiz", {
          trackId: trackMeta.id,
          roleTitle: trackMeta.title,
          existingSkills: profileRef.current?.existingSkills || [],
        });
        const qs = normalizeQuestions(data, trackMeta.id, fallback) || fallback;
        if (active) setQuestions(qs);
      } catch (err) {
        console.error("Quiz load error:", err);
        if (active) setQuestions(fallback);
      } finally {
        if (active) setLoadingQuiz(false);
      }
    }
    fetchQuiz();
    return () => {
      active = false;
    };
  }, [trackMeta.id, trackMeta.title]);

  const handleSubmitQuiz = async () => {
    if (questions.length === 0 || submitting) return;
    setSubmitting(true);

    const { score, reviews } = scoreQuiz(questions, answers);
    const existingSkills = state.profile?.existingSkills || [];

    try {
      const data = await callAI<Partial<AssessmentReport>>("evaluate_assessment", {
        trackId: trackMeta.id,
        roleTitle: trackMeta.title,
        score,
        existingSkills,
        reviews,
      });
      const local = evaluateDiagnostic(trackMeta.id, reviews, existingSkills, score);
      setReport({
        takenAt: new Date().toISOString(),
        proficiencyScore: score,
        stage: stageFromScore(score),
        skills: Array.isArray(data?.skills) && data.skills.length ? data.skills : local.skills,
        reviews,
      });
    } catch (err) {
      console.error("Evaluation failed:", err);
      setReport(evaluateDiagnostic(trackMeta.id, reviews, existingSkills, score));
    } finally {
      setSubmitting(false);
    }
  };

  const executePinAndGenerate = async () => {
    if (!report || pinning) return;
    setPinning(true);
    setConfirmOverwrite(false);
    const weeklyHours = state.profile?.weeklyHours || 10;

    try {
      const [roadmapData, projectsData] = await Promise.all([
        callAI<{ roadmap?: RoadmapBlock[] }>("generate_roadmap", {
          trackId: trackMeta.id,
          roleTitle: trackMeta.title,
          weeklyHours,
          skills: report.skills,
        }),
        callAI<{ projects?: PortfolioProject[] }>("generate_projects", {
          trackId: trackMeta.id,
          roleTitle: trackMeta.title,
          skills: report.skills,
        }),
      ]);

      const roadmap: RoadmapBlock[] = roadmapData.roadmap?.length
        ? roadmapData.roadmap
        : buildRoadmap(trackMeta.id, report.skills, weeklyHours);
      const projects: PortfolioProject[] = projectsData.projects?.length
        ? projectsData.projects
        : buildProjects(trackMeta.id);

      pinCareerPath(pinSlot, trackMeta.id, report, roadmap, projects);
      router.push("/dashboard");
    } catch (err) {
      console.error("Failed to generate roadmap/projects:", err);
      pinCareerPath(pinSlot, trackMeta.id, report, buildRoadmap(trackMeta.id, report.skills, weeklyHours), buildProjects(trackMeta.id));
      router.push("/dashboard");
    } finally {
      setPinning(false);
    }
  };

  const handlePinClick = () => {
    const occupant = pinSlot === "primary" ? state.primaryCareer : state.secondaryCareer;
    if (occupant) {
      setConfirmOverwrite(true);
    } else {
      executePinAndGenerate();
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <div className="comic-card p-6 bg-[#E0F2FE]">
        <span className="font-mono text-xs font-bold bg-[#111827] text-white px-2.5 py-0.5 rounded">
          DIAGNOSTIC SNAPSHOT
        </span>
        <h1 className="text-3xl font-black mt-2">
          {trackMeta.title} — Skill Assessment
        </h1>
        <p className="text-sm font-medium text-gray-800 mt-1">
          Answer 5 targeted concept & scenario questions so Ascendra can map your real baseline instead of guessing.
        </p>
      </div>

      {loadingQuiz ? (
        <div className="comic-card p-12 bg-white text-center space-y-3">
          <Loader2 className="w-8 h-8 animate-spin mx-auto" />
          <p className="font-black text-lg">
            Generating 5 role-specific diagnostic questions...
          </p>
        </div>
      ) : !report ? (
        <div className="space-y-5">
          {questions.map((q, idx) => (
            <div key={q.id} className="comic-card p-6 bg-white space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-black bg-[#FACC15] border-[2px] border-[#111827] px-2.5 py-0.5 rounded">
                  Q{idx + 1} • {q.type.toUpperCase()}
                </span>
                <span className="font-mono text-xs font-bold text-gray-600">
                  Skill: {q.skillTested}
                </span>
              </div>
              <p className="font-bold text-base">{q.question}</p>
              <div className="grid sm:grid-cols-2 gap-2.5 pt-1">
                {q.options.map((opt, optIdx) => {
                  const selected = answers[q.id] === optIdx;
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => setAnswers({ ...answers, [q.id]: optIdx })}
                      className={`text-left p-3 rounded-lg border-[2px] border-[#111827] text-sm font-semibold transition-all ${
                        selected
                          ? "bg-[#FACC15] shadow-[3px_3px_0px_#111827]"
                          : "bg-[#FFFDF7] hover:bg-[#FEF9C3]"
                      }`}
                    >
                      <span className="font-mono font-black mr-2">
                        {String.fromCharCode(65 + optIdx)}.
                      </span>
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <button
            onClick={handleSubmitQuiz}
            disabled={submitting || Object.keys(answers).length < questions.length}
            className="w-full comic-btn bg-[#34D399] hover:bg-[#6EE7B7] text-base py-3"
          >
            {submitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" /> Evaluating Your Responses...
              </>
            ) : (
              <>
                Generate My Skill-Gap Report <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </div>
      ) : (
        /* Diagnostic Report Output */
        <div className="space-y-6">
          <div className="comic-card p-6 bg-white grid md:grid-cols-3 gap-4 items-center">
            <div className="md:col-span-2 space-y-2">
              <div className="inline-flex items-center gap-1.5 bg-[#FACC15] border-[2px] border-[#111827] px-3 py-1 rounded-md text-xs font-black">
                <Award className="w-4 h-4" /> STAGE: {report.stage.toUpperCase()}
              </div>
              <h2 className="text-2xl font-black">
                Realistic Standing: {trackMeta.title}
              </h2>
              <p className="text-sm text-gray-700 font-medium">
                Your diagnostic score establishes your starting{" "}
                <strong>Demonstrated Proficiency</strong>. Completing roadmap milestones will track your Learning Progress separately.
              </p>
            </div>
            <div className="comic-card p-4 bg-[#FEF9C3] text-center">
              <div className="text-xs font-mono font-bold uppercase">
                Demonstrated Proficiency
              </div>
              <div className="text-4xl font-black mt-1">
                {report.proficiencyScore}%
              </div>
            </div>
          </div>

          {/* Explainable 3-Tier Skill Breakdown */}
          <div className="comic-card p-6 bg-white space-y-4">
            <h3 className="text-xl font-black">Explainable Skill-Gap Breakdown</h3>
            <div className="space-y-3">
              {report.skills.map((item, i) => {
                const badgeStyles =
                  item.tier === "existing"
                    ? "bg-[#A7F3D0] text-[#111827]"
                    : item.tier === "needs_improvement"
                      ? "bg-[#FEF08A] text-[#111827]"
                      : "bg-[#FECDD3] text-[#111827]";
                const label =
                  item.tier === "existing"
                    ? "EXISTING STRENGTH"
                    : item.tier === "needs_improvement"
                      ? "NEEDS IMPROVEMENT"
                      : "MISSING GAP";

                return (
                  <div
                    key={i}
                    className="border-[2px] border-[#111827] rounded-xl p-4 bg-[#FFFDF7] space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-black text-base">{item.skill}</span>
                      <span
                        className={`${badgeStyles} border-[1.5px] border-[#111827] px-2.5 py-0.5 rounded text-xs font-mono font-bold`}
                      >
                        {label}
                      </span>
                    </div>
                    <p className="text-sm text-gray-800">{item.whyItMatters}</p>
                    <p className="text-xs font-mono font-bold text-[#0284C7]">
                      Target Level: {item.targetLevel}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Question Tutor Review */}
          <div className="comic-card p-6 bg-white space-y-3">
            <h3 className="text-xl font-black">Micro-Tutor Answer Breakdown</h3>
            {report.reviews.map((rev, idx) => (
              <div
                key={idx}
                className="border-[2px] border-[#111827] rounded-lg p-3.5 bg-[#FFFDF7] space-y-1"
              >
                <div className="flex items-start gap-2 font-bold text-sm">
                  {rev.isCorrect ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  )}
                  <span>{rev.question}</span>
                </div>
                <p className="text-xs text-gray-700 pl-6">{rev.tutorNote}</p>
              </div>
            ))}
          </div>

          {/* Pin to Dashboard Bar */}
          <div className="comic-card p-6 bg-[#FEF9C3] flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="font-black text-lg">
                Pin Career & Generate Time-Calibrated Roadmap
              </div>
              <div className="flex items-center gap-3 text-sm font-bold">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="slot"
                    checked={pinSlot === "primary"}
                    disabled={pinning}
                    onChange={() => setPinSlot("primary")}
                  />
                  Primary Career Slot
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="slot"
                    checked={pinSlot === "secondary"}
                    disabled={pinning}
                    onChange={() => setPinSlot("secondary")}
                  />
                  Optional Secondary Slot
                </label>
              </div>
            </div>

            <button
              onClick={handlePinClick}
              disabled={pinning}
              className="comic-btn bg-[#FACC15] hover:bg-[#FDE047] text-base"
            >
              {pinning ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" /> Building Roadmap...
                </>
              ) : (
                <>
                  <Pin className="w-5 h-5" /> Pin & Open Dashboard
                </>
              )}
            </button>
          </div>

          {/* Overwrite Confirmation Modal */}
          {confirmOverwrite && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <div className="comic-card bg-white p-6 max-w-md w-full space-y-4">
                <div className="flex items-center gap-2 text-amber-600 font-black text-lg">
                  <AlertTriangle className="w-6 h-6" /> Replace Existing{" "}
                  {pinSlot === "primary" ? "Primary" : "Secondary"} Path?
                </div>
                <p className="text-sm text-gray-700 font-medium">
                  You already have{" "}
                  <strong>
                    {(pinSlot === "primary" ? state.primaryCareer : state.secondaryCareer)?.roleTitle}
                  </strong>{" "}
                  saved in your <strong>{pinSlot}</strong> slot. Pinning{" "}
                  <strong>{trackMeta.title}</strong> will overwrite its saved
                  roadmap and quiz history.
                </p>
                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => setConfirmOverwrite(false)}
                    className="comic-btn bg-white text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={executePinAndGenerate}
                    className="comic-btn bg-[#FB7185] text-sm"
                  >
                    Overwrite & Continue
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function AssessRouter() {
  const searchParams = useSearchParams();
  const { isHydrated } = useCareer();
  const param = searchParams.get("track");
  const trackId: CareerTrackId = isTrackId(param) ? param : "fullstack";

  if (!isHydrated) {
    return <div className="p-12 text-center font-black">Loading assessment...</div>;
  }
  // keyed by track so switching tracks always starts a completely fresh quiz
  return <AssessContent key={trackId} trackId={trackId} />;
}

export default function AssessPage() {
  return (
    <Suspense
      fallback={
        <div className="p-12 text-center font-black">Loading assessment...</div>
      }
    >
      <AssessRouter />
    </Suspense>
  );
}
