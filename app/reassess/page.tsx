"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  RefreshCw,
  Loader2,
  Award,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { useCareer } from "@/context/CareerContext";
import { QuizQuestion } from "@/types/career";
import { callAI } from "@/lib/aiClient";
import {
  buildReassessmentQuiz,
  mergeReassessment,
  normalizeQuestions,
  scoreQuiz,
} from "@/lib/engine";

export default function ReassessPage() {
  const { state, isHydrated, activeCareer, applyReassessment } = useCareer();

  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [loadingQuiz, setLoadingQuiz] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [justUpdated, setJustUpdated] = useState(false);

  // Switching/replacing the active career discards any in-progress quiz for the old one
  const careerKey = activeCareer
    ? `${state.activeSlot}:${activeCareer.trackId}:${activeCareer.pinnedAt}`
    : "none";
  const [quizCareerKey, setQuizCareerKey] = useState(careerKey);
  useEffect(() => {
    if (quizCareerKey === careerKey) return;
    /* eslint-disable react-hooks/set-state-in-effect -- reset local quiz when the active path changes */
    setQuizCareerKey(careerKey);
    setQuizQuestions([]);
    setAnswers({});
    setJustUpdated(false);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [careerKey, quizCareerKey]);

  if (!isHydrated) {
    return (
      <div className="max-w-5xl mx-auto p-12 text-center font-black">
        Loading your skill analysis...
      </div>
    );
  }

  if (!activeCareer) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="comic-card p-8 bg-white space-y-4">
          <h1 className="text-2xl font-black">No Career Path Selected</h1>
          <Link href="/discover" className="comic-btn bg-[#FACC15]">
            Explore Careers
          </Link>
        </div>
      </div>
    );
  }

  const weakSkills = activeCareer.latestAssessment.skills.filter(
    (s) => s.tier !== "existing"
  );

  const startTargetedReassessment = async () => {
    if (loadingQuiz) return;
    setLoadingQuiz(true);
    setJustUpdated(false);
    setAnswers({});
    setQuizQuestions([]);

    const targets = (weakSkills.length ? weakSkills : activeCareer.latestAssessment.skills).map((s) => ({
      skill: s.skill,
      tier: s.tier,
    }));
    const excludeQuestions = activeCareer.latestAssessment.reviews.map((r) => r.question);
    const fallback = buildReassessmentQuiz(
      activeCareer.trackId,
      targets.map((t) => t.skill),
      excludeQuestions,
      String(Date.now())
    );

    try {
      const data = await callAI<{ questions?: QuizQuestion[] }>("generate_reassessment", {
        trackId: activeCareer.trackId,
        roleTitle: activeCareer.roleTitle,
        weakSkills: targets,
        excludeQuestions,
      });
      setQuizQuestions(normalizeQuestions(data, activeCareer.trackId, fallback) || fallback);
    } catch (err) {
      console.error("Failed to generate reassessment:", err);
      setQuizQuestions(fallback);
    } finally {
      setLoadingQuiz(false);
    }
  };

  const handleSubmitReassessment = () => {
    if (submitting || quizQuestions.length === 0) return;
    setSubmitting(true);
    try {
      const { score, reviews } = scoreQuiz(quizQuestions, answers);
      // Proficiency comes from this quiz; only the skills it probed change tier.
      const newReport = mergeReassessment(
        activeCareer.trackId,
        activeCareer.latestAssessment,
        reviews,
        score
      );
      applyReassessment(newReport);
      setQuizQuestions([]);
      setAnswers({});
      setJustUpdated(true);
    } catch (err) {
      console.error("Reassessment evaluation failed:", err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <div className="comic-card p-6 bg-[#E0F2FE] flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono text-xs font-black bg-[#111827] text-white px-2.5 py-0.5 rounded">
            CONTINUOUS CALIBRATION
          </span>
          <h1 className="text-3xl font-black mt-1">
            Skill Gap Analysis &amp; Reassessment
          </h1>
          <p className="text-sm font-medium text-gray-800 mt-1">
            Retake a targeted 5-question check on your weak areas to update your
            Demonstrated Proficiency on the Dashboard.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link href="/roadmap" className="comic-btn bg-white text-sm">
             Go to Roadmap
          </Link>
          <button
            onClick={startTargetedReassessment}
            disabled={loadingQuiz}
            className="comic-btn bg-[#FACC15] hover:bg-[#FDE047] text-sm"
          >
            {loadingQuiz ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Preparing Quiz...
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4" /> Assess Me Again
              </>
            )}
          </button>
        </div>
      </div>

      {justUpdated && (
        <div className="comic-card p-4 bg-[#ECFDF5] flex items-center gap-2 font-bold text-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-700" />
          Demonstrated Proficiency updated to{" "}
          <strong>{activeCareer.latestAssessment.proficiencyScore}%</strong> (
          {activeCareer.latestAssessment.stage})!
        </div>
      )}

      {quizQuestions.length > 0 ? (
        <div className="space-y-4">
          <h2 className="text-xl font-black">
            Targeted Reassessment — Focusing on Your Weakest Gaps
          </h2>
          {quizQuestions.map((q, idx) => (
            <div key={q.id} className="comic-card p-5 bg-white space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-black bg-[#FACC15] border-[1.5px] border-[#111827] px-2 py-0.5 rounded">
                  Q{idx + 1} • {q.skillTested}
                </span>
              </div>
              <p className="font-bold text-base">{q.question}</p>
              <div className="grid sm:grid-cols-2 gap-2">
                {q.options.map((opt, optIdx) => (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() => setAnswers({ ...answers, [q.id]: optIdx })}
                    className={`text-left p-3 rounded-lg border-[2px] border-[#111827] text-sm font-semibold ${
                      answers[q.id] === optIdx
                        ? "bg-[#FACC15] shadow-[3px_3px_0px_#111827]"
                        : "bg-[#FFFDF7] hover:bg-[#FEF9C3]"
                    }`}
                  >
                    <strong className="font-mono mr-2">
                      {String.fromCharCode(65 + optIdx)}.
                    </strong>
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          ))}

          <button
            onClick={handleSubmitReassessment}
            disabled={
              submitting || Object.keys(answers).length < quizQuestions.length
            }
            className="w-full comic-btn bg-[#34D399] py-3 text-base"
          >
            {submitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" /> Updating Proficiency...
              </>
            ) : (
              <>
                Submit Reassessment &amp; Update Dashboard{" "}
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </div>
      ) : (
        /* Default Detailed Gap Matrix */
        <div className="space-y-6">
          <div className="comic-card p-6 bg-white flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="bg-[#FACC15] border-[2px] border-[#111827] p-2.5 rounded-xl">
                <Award className="w-6 h-6" />
              </span>
              <div>
                <div className="text-xs font-mono font-bold text-gray-600">
                  CURRENT STANDING
                </div>
                <div className="text-xl font-black">
                  {activeCareer.latestAssessment.stage} •{" "}
                  {activeCareer.latestAssessment.proficiencyScore}% Proficiency
                </div>
              </div>
            </div>

            <div className="text-xs font-mono font-bold bg-[#FFFDF7] border-[2px] border-[#111827] px-3 py-2 rounded-lg">
              Attempts Recorded: {activeCareer.assessmentHistory.length}
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            {(["existing", "needs_improvement", "missing"] as const).map(
              (tier) => {
                const items = activeCareer.latestAssessment.skills.filter(
                  (s) => s.tier === tier
                );
                const title =
                  tier === "existing"
                    ? "Existing Skills"
                    : tier === "needs_improvement"
                      ? "Needs Improvement"
                      : "Missing Skills";
                const headerBg =
                  tier === "existing"
                    ? "bg-[#A7F3D0]"
                    : tier === "needs_improvement"
                      ? "bg-[#FEF08A]"
                      : "bg-[#FECDD3]";

                return (
                  <div
                    key={tier}
                    className="comic-card bg-white overflow-hidden flex flex-col"
                  >
                    <div
                      className={`${headerBg} border-b-[2px] border-[#111827] px-4 py-3 font-black text-base`}
                    >
                      {title} ({items.length})
                    </div>
                    <div className="p-4 space-y-3 flex-1">
                      {items.length === 0 ? (
                        <p className="text-xs text-gray-500 font-medium">
                          None in this category.
                        </p>
                      ) : (
                        items.map((sk, idx) => (
                          <div
                            key={idx}
                            className="p-3 rounded-lg border-[1.5px] border-[#111827] bg-[#FFFDF7] space-y-1"
                          >
                            <div className="font-black text-sm">{sk.skill}</div>
                            <p className="text-xs text-gray-700">
                              {sk.whyItMatters}
                            </p>
                            <div className="text-[11px] font-mono font-bold text-[#0284C7]">
                              Goal: {sk.targetLevel}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                );
              }
            )}
          </div>
        </div>
      )}
    </div>
  );
}