"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Circle,
  Sparkles,
  LifeBuoy,
  ExternalLink,
  Loader2,
  Lock,
  Clock,
} from "lucide-react";
import { useCareer } from "@/context/CareerContext";
import { callAI } from "@/lib/aiClient";
import { adaptRoadmapLocally, normalizeRoadmap, splitRoadmap } from "@/lib/engine";

export default function RoadmapPage() {
  const {
    state,
    isHydrated,
    activeCareer,
    learningProgress,
    toggleRoadmapTask,
    updateAdaptedRoadmap,
  } = useCareer();

  const [customPrompt, setCustomPrompt] = useState("");
  const [adapting, setAdapting] = useState(false);
  const [adaptationNote, setAdaptationNote] = useState<string | null>(null);

  const [stuckModalOpen, setStuckModalOpen] = useState(false);
  const [stuckReason, setStuckReason] = useState("Topic feels too difficult right now");
  const [stuckExtra, setStuckExtra] = useState("");

  if (!isHydrated) {
    return (
      <div className="max-w-5xl mx-auto p-12 text-center font-black">
        Loading your roadmap...
      </div>
    );
  }

  if (!activeCareer) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="comic-card p-8 bg-white space-y-4">
          <h1 className="text-2xl font-black">No Active Roadmap</h1>
          <Link href="/discover" className="comic-btn bg-[#FACC15]">
            Choose a Career Path First
          </Link>
        </div>
      </div>
    );
  }

  const runAdaptation = async (
    action: "customize_roadmap" | "recalibrate_roadmap",
    instruction: string
  ) => {
    if (adapting) return;
    setStuckModalOpen(false);

    // Only pending work is sent for restructuring; completed tasks stay locked.
    const { preserved, pending } = splitRoadmap(activeCareer.roadmap);
    if (pending.length === 0) {
      setAdaptationNote(
        "Every task on this roadmap is already completed — there is nothing left to recalibrate. Run Assess Again to measure your progress."
      );
      return;
    }

    setAdapting(true);
    setAdaptationNote(null);
    const weeklyHours = state.profile?.weeklyHours || 10;
    try {
      const data = await callAI<{
        roadmap?: unknown;
        adaptationSummary?: string;
        hoursPerWeek?: number;
      }>(action, {
        trackId: activeCareer.trackId,
        roleTitle: activeCareer.roleTitle,
        weeklyHours,
        pendingRoadmap: pending,
        completedTitles: preserved.flatMap((b) => b.tasks.map((t) => t.title)),
        instruction,
      });

      let revised = normalizeRoadmap(data, `${activeCareer.trackId}-adapt`);
      let summary = data.adaptationSummary;
      let hoursPerWeek = data.hoursPerWeek;
      if (!revised) {
        const local = adaptRoadmapLocally(activeCareer.trackId, pending, instruction, weeklyHours);
        revised = local.roadmap;
        summary = local.adaptationSummary;
        hoursPerWeek = local.hoursPerWeek;
      }

      updateAdaptedRoadmap(revised, hoursPerWeek);
      setAdaptationNote(
        summary || "Roadmap recalibrated! Completed green tasks were preserved untouched."
      );
      setCustomPrompt("");
      setStuckExtra("");
    } catch (err) {
      console.error("Adaptation failed:", err);
      setAdaptationNote("Couldn't adapt the roadmap right now — your plan was left unchanged. Please try again.");
    } finally {
      setAdapting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      {/* Header + Learning Progress */}
      <div className="comic-card p-6 bg-[#FEF9C3] flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono text-xs font-black bg-[#111827] text-white px-2.5 py-0.5 rounded">
            INTERACTIVE EXECUTION TRACK
          </span>
          <h1 className="text-3xl font-black mt-1">
            {activeCareer.roleTitle} Roadmap
          </h1>
          <p className="text-sm font-medium text-gray-800">
            Check off tasks as you finish them—completed milestones lock in
            green even when AI recalibrates upcoming weeks.
          </p>
        </div>

        <div className="comic-card p-4 bg-white text-center min-w-[150px]">
          <div className="text-xs font-mono font-bold">LEARNING PROGRESS</div>
          <div className="text-3xl font-black text-emerald-600">
            {learningProgress}%
          </div>
        </div>
      </div>

      {/* AI Customizer + I'm Stuck Controls */}
      <div className="comic-card p-5 bg-white space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-black text-sm flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#0284C7]" /> AI Roadmap
            Customizer
          </span>
          <button
            type="button"
            onClick={() => setStuckModalOpen(true)}
            disabled={adapting}
            className="comic-btn bg-[#FB7185] hover:bg-[#FDA4AF] text-xs"
          >
            <LifeBuoy className="w-4 h-4" /> I&apos;m Stuck / Recalibrate Plan
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (customPrompt.trim() && !adapting) {
              runAdaptation("customize_roadmap", customPrompt.trim());
            }
          }}
          className="flex flex-col sm:flex-row gap-2.5"
        >
          <input
            type="text"
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
            placeholder='e.g., "Focus more on backend APIs" or "Compress remaining tasks into 4 weeks"'
            className="flex-1 border-[2px] border-[#111827] rounded-lg px-3 py-2 text-sm font-semibold focus:outline-none focus:bg-[#FEF9C3]"
          />
          <button
            type="submit"
            disabled={adapting || !customPrompt.trim()}
            className="comic-btn bg-[#38BDF8] text-sm"
          >
            {adapting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Adapting...
              </>
            ) : (
              "Adapt Roadmap"
            )}
          </button>
        </form>

        {adaptationNote && (
          <div className="speech-bubble text-xs font-bold text-[#111827]">
            {adaptationNote}
          </div>
        )}
      </div>

      {/* Vertical roadmap.sh-style Milestone Track */}
      <div className="relative pl-6 md:pl-10 border-l-[4px] border-[#111827] space-y-8 ml-3">
        {activeCareer.roadmap.map((block) => {
          const allDone =
            block.tasks.length > 0 && block.tasks.every((t) => t.completed);
          return (
            <div key={block.id} className="relative space-y-3">
              {/* Timeline Node Dot */}
              <span
                className={`absolute -left-[35px] md:-left-[51px] top-1 w-5 h-5 rounded-full border-[3px] border-[#111827] ${
                  allDone ? "bg-[#34D399]" : "bg-[#FACC15]"
                }`}
              />

              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-black bg-[#111827] text-white px-2.5 py-1 rounded">
                  {block.weekRange}
                </span>
                <h2 className="text-xl font-black">{block.milestoneTitle}</h2>
                <span className="font-mono text-xs font-bold bg-[#E0F2FE] border-[1.5px] border-[#111827] px-2 py-0.5 rounded">
                  Focus: {block.focusSkill}
                </span>
              </div>

              <div className="space-y-3">
                {block.tasks.map((task) => (
                  <div
                    key={task.id}
                    className={`p-5 transition-all ${
                      task.completed ? "comic-card-completed" : "comic-card"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div
                        onClick={() => toggleRoadmapTask(task.id)}
                        className="flex items-start gap-3 cursor-pointer flex-1"
                      >
                        {task.completed ? (
                          <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="w-6 h-6 text-gray-500 shrink-0 mt-0.5" />
                        )}
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-black text-base">
                              {task.title}
                            </h3>
                            {task.completed && (
                              <span className="inline-flex items-center gap-1 bg-[#34D399] border-[1.5px] border-[#111827] px-2 py-0.5 rounded text-[10px] font-mono font-black">
                                <Lock className="w-3 h-3" /> COMPLETED
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-800">
                            {task.objective}
                          </p>
                          <p className="text-xs font-semibold text-gray-700">
                            <strong>Done when:</strong>{" "}
                            {task.completionCriteria}
                          </p>
                        </div>
                      </div>

                      <span className="inline-flex items-center gap-1 font-mono text-xs font-bold bg-white border-[2px] border-[#111827] px-2.5 py-1 rounded shrink-0">
                        <Clock className="w-3.5 h-3.5" /> {task.estimatedHours}h
                      </span>
                    </div>

                    {/* Curated Learning Resources */}
                    {task.resources && task.resources.length > 0 && (
                      <div className="flex flex-wrap items-center gap-2 mt-4 pt-3 border-t border-gray-300">
                        <span className="text-[11px] font-mono font-black uppercase text-gray-600">
                          Resources:
                        </span>
                        {task.resources.map((res, rIdx) => (
                          <a
                            key={rIdx}
                            href={res.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 bg-white hover:bg-[#FEF9C3] border-[1.5px] border-[#111827] px-2.5 py-1 rounded-md text-xs font-bold"
                          >
                            <span>{res.title}</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* I'm Stuck / Recalibrate Modal */}
      {stuckModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="comic-card bg-white p-6 max-w-lg w-full space-y-4">
            <div className="flex items-center gap-2 font-black text-xl">
              <LifeBuoy className="w-6 h-6 text-rose-600" /> Stuck? Let&apos;s
              Recalibrate Your Plan
            </div>
            <p className="text-xs font-medium text-gray-700">
              Your completed green milestones stay locked. AI will restructure
              only your remaining pending tasks.
            </p>

            <div className="space-y-2">
              {[
                "Topic feels too difficult right now",
                "Fell behind — fewer study hours available this week",
                "Already know these fundamentals — make it more advanced",
              ].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setStuckReason(preset)}
                  className={`w-full text-left p-3 rounded-lg border-[2px] border-[#111827] text-sm font-bold ${
                    stuckReason === preset ? "bg-[#FACC15]" : "bg-[#FFFDF7]"
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>

            <div>
              <label className="block text-xs font-black uppercase mb-1">
                Optional Details
              </label>
              <input
                type="text"
                value={stuckExtra}
                onChange={(e) => setStuckExtra(e.target.value)}
                placeholder="e.g., Struggling with SQL joins, need step-by-step practice"
                className="w-full border-[2px] border-[#111827] rounded-lg px-3 py-2 text-sm font-semibold"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setStuckModalOpen(false)}
                className="comic-btn bg-white text-sm"
              >
                Cancel
              </button>
              <button
                disabled={adapting}
                onClick={() =>
                  runAdaptation(
                    "recalibrate_roadmap",
                    stuckExtra.trim() ? `${stuckReason}. ${stuckExtra.trim()}` : stuckReason
                  )
                }
                className="comic-btn bg-[#34D399] text-sm"
              >
                Recalibrate Remaining Weeks
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}