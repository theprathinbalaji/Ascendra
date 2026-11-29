"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  RefreshCw,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Circle,
  TrendingUp,
  Award,
  Briefcase,
  PlusCircle,
  Quote,
} from "lucide-react";
import { useCareer } from "@/context/CareerContext";
import { BUILDER_QUOTES } from "@/lib/careers";
import { RoleAvatar } from "@/components/RoleAvatar";

export default function DashboardPage() {
  const {
    state,
    isHydrated,
    activeCareer,
    learningProgress,
    demonstratedProficiency,
    setActiveSlot,
    deleteCareerPath,
    toggleRoadmapTask,
    loadDemoStudent,
  } = useCareer();

  const [quoteIdx, setQuoteIdx] = useState(0);
  const [confirmDeleteSlot, setConfirmDeleteSlot] = useState<
    "primary" | "secondary" | null
  >(null);

  if (!isHydrated) {
    return (
      <div className="max-w-6xl mx-auto p-12 text-center font-black">
        Loading your career workspace...
      </div>
    );
  }

  if (!activeCareer) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-6">
        <div className="comic-card p-8 bg-white space-y-4">
          <h1 className="text-3xl font-black">No Career Path Pinned Yet!</h1>
          <p className="text-sm text-gray-700 font-medium">
            Pick a tech track and complete the 5-question diagnostic—or load our
            Demo Student workspace to explore right away.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link href="/discover" className="comic-btn bg-[#FACC15]">
              Discover Career Paths
            </Link>
            <button
              onClick={loadDemoStudent}
              className="comic-btn bg-[#38BDF8]"
            >
              Load Demo Student
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Pull current active milestone block (first block with pending tasks, else first block)
  const currentBlock =
    activeCareer.roadmap.find((b) => b.tasks.some((t) => !t.completed)) ||
    activeCareer.roadmap[0];

  // Missing gaps first, then "needs improvement", each by priority
  const priorityGaps = activeCareer.latestAssessment.skills
    .filter((s) => s.tier !== "existing")
    .sort(
      (a, b) =>
        (a.tier === "missing" ? 0 : 1) - (b.tier === "missing" ? 0 : 1) ||
        (a.priority || 3) - (b.priority || 3)
    )
    .slice(0, 3);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      {/* Top Welcome + Rotating Builder Quote Speech Bubble */}
      <div className="grid lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-6 comic-card p-5 bg-white flex items-center gap-4">
          <RoleAvatar trackId={activeCareer.trackId} size={68} />
          <div>
            <span className="font-mono text-xs font-bold bg-[#38BDF8] border-[1.5px] border-[#111827] px-2 py-0.5 rounded">
              {state.profile?.degreeYear || "STUDENT WORKSPACE"}
            </span>
            <h1 className="text-2xl font-black mt-1">
              Welcome back, {state.profile?.name || "Builder"}!
            </h1>
            <p className="text-xs font-bold text-gray-600">
              Study Budget: {state.profile?.weeklyHours || 10} hrs/week • Stage:{" "}
              <span className="text-[#111827]">
                {activeCareer.latestAssessment.stage}
              </span>
            </p>
          </div>
        </div>

        <div className="lg:col-span-6 speech-bubble flex items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1 font-mono text-[11px] font-black uppercase text-gray-700">
              <Quote className="w-3.5 h-3.5" /> Builder Note
            </div>
            <p className="text-sm font-bold text-[#111827] leading-snug">
              &ldquo;{BUILDER_QUOTES[quoteIdx]}&rdquo;
            </p>
          </div>
          <button
            onClick={() =>
              setQuoteIdx((prev) => (prev + 1) % BUILDER_QUOTES.length)
            }
            title="Next quote"
            className="comic-btn bg-white p-2 shrink-0"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Career Workspace Switcher & Delete Control */}
      <div className="comic-card p-4 bg-white flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {state.primaryCareer && (
            <button
              onClick={() => setActiveSlot("primary")}
              className={`comic-btn text-xs ${
                state.activeSlot === "primary" ? "bg-[#FACC15]" : "bg-white"
              }`}
            >
              Primary: {state.primaryCareer.roleTitle}
            </button>
          )}
          {state.secondaryCareer && (
            <button
              onClick={() => setActiveSlot("secondary")}
              className={`comic-btn text-xs ${
                state.activeSlot === "secondary" ? "bg-[#FACC15]" : "bg-white"
              }`}
            >
              Secondary: {state.secondaryCareer.roleTitle}
            </button>
          )}
          <Link href="/discover" className="comic-btn bg-[#E0F2FE] text-xs">
            <PlusCircle className="w-4 h-4" /> Explore / Add Path
          </Link>
        </div>

        <button
          onClick={() => setConfirmDeleteSlot(state.activeSlot)}
          className="comic-btn bg-[#FECDD3] hover:bg-[#FDA4AF] text-xs"
        >
          <Trash2 className="w-4 h-4" /> Delete Current Path
        </button>
      </div>

      {/* Dual Evidence-Based Telemetry Cards */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="comic-card p-6 bg-[#ECFDF5] space-y-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-black text-base">
              <TrendingUp className="w-5 h-5" /> Learning Progress
            </span>
            <span className="font-mono text-2xl font-black">
              {learningProgress}%
            </span>
          </div>
          <div className="w-full h-4 bg-white border-[2px] border-[#111827] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#34D399] transition-all duration-300"
              style={{ width: `${learningProgress}%` }}
            />
          </div>
          <p className="text-xs font-semibold text-gray-700">
            Driven by completed roadmap tasks &amp; weekly milestones.
          </p>
        </div>

        <div className="comic-card p-6 bg-[#E0F2FE] space-y-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-black text-base">
              <Award className="w-5 h-5" /> Demonstrated Proficiency
            </span>
            <span className="font-mono text-2xl font-black">
              {demonstratedProficiency}%
            </span>
          </div>
          <div className="w-full h-4 bg-white border-[2px] border-[#111827] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#38BDF8] transition-all duration-300"
              style={{ width: `${demonstratedProficiency}%` }}
            />
          </div>
          <p className="text-xs font-semibold text-gray-700">
            Verified strictly via diagnostic &amp; reassessment quiz scores (not
            checkboxes alone).
          </p>
        </div>
      </div>

      {/* Main Content Grid: This Week's Focus + Priority Skill Gaps */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* This Week's Focus */}
        <div className="lg:col-span-7 comic-card p-6 bg-white space-y-4">
          <div className="flex items-center justify-between border-b-[2px] border-[#111827] pb-3">
            <div>
              <span className="font-mono text-xs font-black bg-[#FACC15] border-[1.5px] border-[#111827] px-2 py-0.5 rounded">
                {currentBlock?.weekRange || "CURRENT FOCUS"}
              </span>
              <h2 className="text-xl font-black mt-1">
                {currentBlock?.milestoneTitle || "Your Next Milestone"}
              </h2>
            </div>
            <Link href="/roadmap" className="comic-btn bg-white text-xs">
               Full Roadmap
            </Link>
          </div>

          <div className="space-y-3">
            {currentBlock?.tasks.map((task) => (
              <div
                key={task.id}
                onClick={() => toggleRoadmapTask(task.id)}
                className={`p-4 rounded-xl border-[2px] border-[#111827] cursor-pointer transition-all flex items-start gap-3 ${
                  task.completed
                    ? "bg-[#ECFDF5] shadow-[3px_3px_0px_#111827]"
                    : "bg-[#FFFDF7] hover:bg-[#FEF9C3]"
                }`}
              >
                {task.completed ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <Circle className="w-5 h-5 text-gray-500 shrink-0 mt-0.5" />
                )}
                <div className="space-y-1">
                  <div
                    className={`font-bold text-sm ${
                      task.completed ? "line-through text-gray-600" : ""
                    }`}
                  >
                    {task.title}
                  </div>
                  <p className="text-xs text-gray-600">{task.objective}</p>
                  <span className="inline-block font-mono text-[11px] font-bold bg-white border border-[#111827] px-2 py-0.5 rounded">
                    Est. {task.estimatedHours} hrs
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Priority Skill Gaps & Quick Actions */}
        <div className="lg:col-span-5 comic-card p-6 bg-white space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b-[2px] border-[#111827] pb-3">
              <h2 className="text-xl font-black">Priority Skill Gaps</h2>
              <Link href="/reassess" className="comic-btn bg-[#FACC15] text-xs">
                Assess Again
              </Link>
            </div>

            {priorityGaps.length === 0 ? (
              <p className="text-sm font-bold text-emerald-700">
                All core baseline skills verified! Explore intermediate projects
                next.
              </p>
            ) : (
              <div className="space-y-2.5">
                {priorityGaps.map((gap, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-lg border-[2px] border-[#111827] bg-[#FFFDF7] space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-black text-sm">{gap.skill}</span>
                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border border-[#111827] ${
                          gap.tier === "missing"
                            ? "bg-[#FECDD3]"
                            : "bg-[#FEF08A]"
                        }`}
                      >
                        {gap.tier === "missing" ? "MISSING" : "NEEDS DEPTH"}
                      </span>
                    </div>
                    <p className="text-xs text-gray-700">{gap.whyItMatters}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-3 border-t-[2px] border-[#111827]">
            <Link href="/roadmap" className="comic-btn bg-[#38BDF8] text-xs">
               Customize Plan
            </Link>
            <Link
              href="/opportunities"
              className="comic-btn bg-[#34D399] text-xs"
            >
              <Briefcase className="w-4 h-4" /> Build Projects
            </Link>
          </div>
        </div>
      </div>

      {/* Delete Career Confirmation Modal */}
      {confirmDeleteSlot && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="comic-card bg-white p-6 max-w-md w-full space-y-4">
            <div className="flex items-center gap-2 text-rose-600 font-black text-lg">
              <AlertTriangle className="w-6 h-6" /> Delete Career Path?
            </div>
            <p className="text-sm text-gray-700 font-medium">
              Are you sure you want to delete{" "}
              <strong>{activeCareer.roleTitle}</strong>? This will permanently
              erase your roadmap progress and quiz history for this track.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setConfirmDeleteSlot(null)}
                className="comic-btn bg-white text-sm"
              >
                Keep Path
              </button>
              <button
                onClick={() => {
                  // If primary is deleted the secondary is promoted; with no paths
                  // left the dashboard shows its empty state (links to Discover/Demo).
                  deleteCareerPath(confirmDeleteSlot);
                  setConfirmDeleteSlot(null);
                }}
                className="comic-btn bg-[#FB7185] text-sm"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}