"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  Zap,
  Target,
  ArrowRight,
  Plus,
  X,
  UserCheck,
} from "lucide-react";
import { useCareer } from "@/context/CareerContext";
import { CAREER_TRACKS } from "@/lib/careers";
import { CareerTrackId, StudentProfile } from "@/types/career";

export default function LandingPage() {
  const router = useRouter();
  const { state, isHydrated, loadDemoStudent, saveProfile, setActiveSlot, findSavedProfile } = useCareer();

  const [name, setName] = useState("");
  const [degreeYear, setDegreeYear] = useState("B.Tech CSE • 2nd Year");
  const [skillInput, setSkillInput] = useState("");
  const [skills, setSkills] = useState<string[]>(["Python", "HTML/CSS"]);
  const [interests, setInterests] = useState("Web Apps, AI, Problem Solving");
  const [weeklyHours, setWeeklyHours] = useState(10);
  const [targetRole, setTargetRole] = useState<CareerTrackId | "not_sure">("not_sure");

  const applyProfileToForm = (p: StudentProfile) => {
    setName(p.name);
    setDegreeYear(p.degreeYear);
    setSkills(p.existingSkills.length ? p.existingSkills : ["Basic Programming"]);
    setInterests(p.interests.join(", "));
    setWeeklyHours(Math.min(25, Math.max(3, p.weeklyHours)));
    setTargetRole(p.targetRole);
  };

  // Prefill the form with the currently signed-in student (once, after hydration)
  const prefilled = useRef(false);
  useEffect(() => {
    if (!isHydrated || prefilled.current) return;
    prefilled.current = true;
    if (state.profile && state.profile.name !== "Alex Rivera") {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time prefill from saved workspace
      applyProfileToForm(state.profile);
    }
  }, [isHydrated, state.profile]);

  // Returning student: typing a saved name restores their saved profile details
  const handleNameBlur = () => {
    if (state.profile && state.profile.name.toLowerCase() === name.trim().toLowerCase()) return;
    const saved = findSavedProfile(name);
    if (saved) applyProfileToForm(saved);
  };

  const handleDemoStart = () => {
    loadDemoStudent();
    router.push("/dashboard");
  };

  const addSkill = () => {
    const cleaned = skillInput.trim();
    if (cleaned && !skills.includes(cleaned)) {
      setSkills([...skills, cleaned]);
      setSkillInput("");
    }
  };

  const removeSkill = (s: string) => {
    setSkills(skills.filter((item) => item !== s));
  };

  const handleOnboardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const { state: saved } = saveProfile({
      name: name.trim(),
      degreeYear: degreeYear.trim() || "Undergraduate Student",
      existingSkills: skills.length > 0 ? skills : ["Basic Programming"],
      interests: interests
        .split(",")
        .map((i) => i.trim())
        .filter(Boolean),
      weeklyHours,
      targetRole,
    });

    const hasPaths = !!saved.primaryCareer;
    if (targetRole === "not_sure") {
      // returning students go straight back to their saved workspace
      router.push(hasPaths ? "/dashboard" : "/discover");
      return;
    }
    // target already pinned → reopen it instead of re-running the diagnostic
    if (saved.primaryCareer?.trackId === targetRole) {
      setActiveSlot("primary");
      router.push("/dashboard");
    } else if (saved.secondaryCareer?.trackId === targetRole) {
      setActiveSlot("secondary");
      router.push("/dashboard");
    } else {
      router.push(`/assess?track=${targetRole}`);
    }
  };

  return (
    <div className="min-h-screen comic-halftone bg-[#FFFDF7] py-10 px-4">
      <div className="max-w-6xl mx-auto space-y-10">
        {/* Top Comic Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2.5 bg-white border-[2.5px] border-[#111827] px-4 py-2 rounded-xl shadow-[4px_4px_0px_#111827]">
            <span className="bg-[#FACC15] border-[2px] border-[#111827] p-1 rounded-md">
              <Sparkles className="w-5 h-5" />
            </span>
            <span className="font-black text-2xl tracking-tight">
              Ascen<span className="text-[#0284C7]">dra</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            {state.primaryCareer && (
              <button
                onClick={() => router.push("/dashboard")}
                className="comic-btn bg-white text-sm"
              >
                Resume Saved Workspace
              </button>
            )}
            <button
              onClick={handleDemoStart}
              className="comic-btn bg-[#FACC15] hover:bg-[#FDE047] text-sm"
            >
              <Zap className="w-4 h-4" />
              Explore as Demo Student (1-Click)
            </button>
          </div>
        </div>

        {/* Hero + Onboarding Grid */}
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Left Comic Story Panels */}
          <div className="lg:col-span-6 space-y-6">
            <div className="comic-card p-6 md:p-8 bg-white">
              <span className="inline-block bg-[#38BDF8] border-[2px] border-[#111827] px-3 py-1 rounded-md text-xs font-mono font-bold uppercase mb-4">
                AI Career Telemetry & Execution Engine
              </span>
              <h1 className="text-4xl md:text-5xl font-black leading-tight tracking-tight mb-4">
                Discover where you stand.{" "}
                <span className="bg-[#FACC15] px-1.5">Build what you need.</span>{" "}
                Own what comes next.
              </h1>
              <p className="text-base md:text-lg text-gray-700 font-medium leading-relaxed">
                Move beyond scattered playlists and generic roadmaps. Ascendra
                diagnoses your real skill gaps, builds a time-calibrated weekly plan,
                and adapts dynamically whenever you get stuck or level up.
              </p>
            </div>

            {/* 3 Comic Story Beats */}
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="comic-card p-4 bg-[#FEF9C3]">
                <div className="font-mono text-xs font-black bg-[#111827] text-white inline-block px-2 py-0.5 rounded mb-2">
                  01 • STAND
                </div>
                <div className="flex items-center gap-1.5 font-extrabold text-sm mb-1">
                  <Target className="w-4 h-4" /> Real Skill Audit
                </div>
                <p className="text-xs text-gray-800 font-medium">
                  5-question role diagnostics separate verified strengths from gaps.
                </p>
              </div>

              <div className="comic-card p-4 bg-[#E0F2FE]">
                <div className="font-mono text-xs font-black bg-[#111827] text-white inline-block px-2 py-0.5 rounded mb-2">
                  02 • NEED
                </div>
                <div className="flex items-center gap-1.5 font-extrabold text-sm mb-1">
                  <UserCheck className="w-4 h-4" /> Explainable Gaps
                </div>
                <p className="text-xs text-gray-800 font-medium">
                  See why each missing skill matters and what level to reach.
                </p>
              </div>

              <div className="comic-card p-4 bg-[#ECFDF5]">
                <div className="font-mono text-xs font-black bg-[#111827] text-white inline-block px-2 py-0.5 rounded mb-2">
                  03 • NEXT
                </div>
                <div className="flex items-center gap-1.5 font-extrabold text-sm mb-1">
                   Adaptive Roadmap
                </div>
                <p className="text-xs text-gray-800 font-medium">
                  Built around your real weekly hours with live AI recalibration.
                </p>
              </div>
            </div>
          </div>

          {/* Right Onboarding Panel */}
          <form
            onSubmit={handleOnboardSubmit}
            className="lg:col-span-6 comic-card p-6 md:p-8 bg-white space-y-5"
          >
            <div className="flex items-center justify-between border-b-[2px] border-[#111827] pb-3">
              <div>
                <h2 className="text-2xl font-black">Create Student Profile</h2>
                <p className="text-xs text-gray-600 font-medium">
                  Or click &ldquo;Explore as Demo Student&rdquo; above for instant access
                </p>
              </div>
              <span className="font-mono text-xs font-bold bg-[#FACC15] border-[2px] border-[#111827] px-2.5 py-1 rounded">
                STEP 1
              </span>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-black uppercase mb-1">
                  Your Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Prathin Balaji"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onBlur={handleNameBlur}
                  className="w-full border-[2px] border-[#111827] rounded-lg px-3 py-2 text-sm font-semibold focus:outline-none focus:bg-[#FEF9C3]"
                />
              </div>

              <div>
                <label className="block text-xs font-black uppercase mb-1">
                  Education & Year
                </label>
                <input
                  type="text"
                  placeholder="e.g., B.Tech CSE • 2nd Year"
                  value={degreeYear}
                  onChange={(e) => setDegreeYear(e.target.value)}
                  className="w-full border-[2px] border-[#111827] rounded-lg px-3 py-2 text-sm font-semibold focus:outline-none focus:bg-[#FEF9C3]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-black uppercase mb-1">
                Existing Skills (Press Enter or + to add)
              </label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  placeholder="e.g., JavaScript, SQL, Linux..."
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addSkill();
                    }
                  }}
                  className="flex-1 border-[2px] border-[#111827] rounded-lg px-3 py-2 text-sm font-semibold focus:outline-none focus:bg-[#FEF9C3]"
                />
                <button
                  type="button"
                  onClick={addSkill}
                  className="comic-btn bg-[#38BDF8] px-3 py-2"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {skills.map((s) => (
                  <span
                    key={s}
                    className="inline-flex items-center gap-1 bg-[#F3F4F6] border-[2px] border-[#111827] px-2.5 py-0.5 rounded-md text-xs font-mono font-bold"
                  >
                    {s}
                    <button type="button" onClick={() => removeSkill(s)}>
                      <X className="w-3 h-3 hover:text-red-600" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-black uppercase mb-1">
                Interests & Strengths
              </label>
              <input
                type="text"
                value={interests}
                onChange={(e) => setInterests(e.target.value)}
                placeholder="e.g., Building apps, Security, Data analysis"
                className="w-full border-[2px] border-[#111827] rounded-lg px-3 py-2 text-sm font-semibold focus:outline-none focus:bg-[#FEF9C3]"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4 items-center">
              <div>
                <label className="block text-xs font-black uppercase mb-1">
                  Real Weekly Study Time:{" "}
                  <span className="text-[#0284C7]">{weeklyHours} hrs/week</span>
                </label>
                <input
                  type="range"
                  min={3}
                  max={25}
                  value={weeklyHours}
                  onChange={(e) => setWeeklyHours(Number(e.target.value))}
                  className="w-full accent-[#111827] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] font-mono text-gray-500">
                  <span>3 hrs</span>
                  <span>12 hrs</span>
                  <span>25 hrs</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-black uppercase mb-1">
                  Target Career Goal
                </label>
                <select
                  value={targetRole}
                  onChange={(e) =>
                    setTargetRole(e.target.value as CareerTrackId | "not_sure")
                  }
                  className="w-full border-[2px] border-[#111827] rounded-lg px-3 py-2 text-sm font-bold bg-white"
                >
                  <option value="not_sure">Not Sure — Help Me Discover!</option>
                  {CAREER_TRACKS.map((track) => (
                    <option key={track.id} value={track.id}>
                      {track.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full comic-btn bg-[#FACC15] hover:bg-[#FDE047] text-base py-3"
            >
              Launch My Career Journey
              <ArrowRight className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}