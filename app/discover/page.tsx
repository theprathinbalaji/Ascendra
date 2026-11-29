"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, ArrowRight, CheckCircle2, Loader2, Compass } from "lucide-react";
import { CAREER_TRACKS } from "@/lib/careers";
import { RoleAvatar } from "@/components/RoleAvatar";
import { useCareer } from "@/context/CareerContext";
import { CareerRecommendation, CareerTrackId, DiscoveryAnswers } from "@/types/career";
import { callAI } from "@/lib/aiClient";
import { recommendCareers } from "@/lib/engine";

type Recommendation = CareerRecommendation;

// Matchmaker answer presets that correspond to each track — used to start the
// form from the student's own profile instead of always defaulting to web dev.
const ANSWER_PRESETS: Record<CareerTrackId, DiscoveryAnswers> = {
  fullstack: { workStyle: "Building interactive user-facing products", favoriteSubject: "Programming & Web Technologies", goalPriority: "Shipping real products fast" },
  aiml: { workStyle: "Training AI models & intelligent assistants", favoriteSubject: "Python, Math & Statistics", goalPriority: "Research & intelligent automation" },
  cybersecurity: { workStyle: "Finding security flaws & defending systems", favoriteSubject: "Networking, Linux & OS Internals", goalPriority: "Security audits & system hardening" },
  datascience: { workStyle: "Analyzing data & predicting trends", favoriteSubject: "Python, Math & Statistics", goalPriority: "Research & intelligent automation" },
  "cloud-devops": { workStyle: "Automating cloud servers & deployments", favoriteSubject: "Networking, Linux & OS Internals", goalPriority: "High-reliability backend & cloud infra" },
  sde: { workStyle: "Solving core algorithmic & system puzzles", favoriteSubject: "Data Structures & Algorithms", goalPriority: "High-reliability backend & cloud infra" },
};

export default function DiscoverPage() {
  const router = useRouter();
  const { state, isHydrated } = useCareer();

  const [workStyle, setWorkStyle] = useState("Building interactive user-facing products");
  const [favoriteSubject, setFavoriteSubject] = useState("Programming & Web Technologies");
  const [goalPriority, setGoalPriority] = useState("Shipping real products fast");
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);

  const runMatch = useCallback(
    async (answers: DiscoveryAnswers) => {
      setLoading(true);
      try {
        const data = await callAI<{ recommendations?: Recommendation[] }>("recommend_careers", {
          profile: state.profile,
          discoveryAnswers: answers,
        });
        const valid = (data.recommendations || []).filter((r) => CAREER_TRACKS.some((t) => t.id === r.trackId));
        setRecommendations(valid.length ? valid : recommendCareers(state.profile, answers));
      } catch (err) {
        console.error("Career discovery failed:", err);
        setRecommendations(recommendCareers(state.profile, answers));
      } finally {
        setLoading(false);
      }
    },
    [state.profile]
  );

  // Start the matchmaker from the student's profile (interests, skills, target role);
  // first-time "Not sure" students get their Top 2 suggested automatically.
  const initialised = useRef(false);
  useEffect(() => {
    if (!isHydrated || initialised.current) return;
    initialised.current = true;
    const profile = state.profile;
    if (!profile) return;
    const seedTrack: CareerTrackId =
      profile.targetRole !== "not_sure" ? profile.targetRole : recommendCareers(profile, null)[0]?.trackId || "fullstack";
    const preset = ANSWER_PRESETS[seedTrack];
    /* eslint-disable react-hooks/set-state-in-effect -- one-time seeding from the saved profile */
    setWorkStyle(preset.workStyle);
    setFavoriteSubject(preset.favoriteSubject);
    setGoalPriority(preset.goalPriority);
    /* eslint-enable react-hooks/set-state-in-effect */
    if (profile.targetRole === "not_sure" && !state.primaryCareer) {
      void runMatch(preset);
    }
  }, [isHydrated, state.profile, state.primaryCareer, runMatch]);

  const handleFindMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    await runMatch({ workStyle, favoriteSubject, goalPriority });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="comic-card p-6 bg-[#FEF9C3] flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 font-mono text-xs font-bold bg-[#111827] text-white px-2.5 py-0.5 rounded mb-2">
            <Compass className="w-3.5 h-3.5" /> CAREER EXPLORER
          </div>
          <h1 className="text-3xl font-black">Choose Your Tech Career Path</h1>
          <p className="text-sm font-medium text-gray-800 mt-1">
            Not sure which track fits you? Run the 15-second AI Matchmaker below or pick any role card to start your skill diagnostic.
          </p>
        </div>
      </div>

      {/* Not Sure AI Matchmaker Box */}
      <form onSubmit={handleFindMatch} className="comic-card p-6 bg-white space-y-4">
        <div className="flex items-center gap-2">
          <span className="bg-[#38BDF8] border-[2px] border-[#111827] p-1.5 rounded-lg">
            <Sparkles className="w-4 h-4" />
          </span>
          <h2 className="text-xl font-black">
            Not Sure? Let AI Recommend Your Top 2 Tracks
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-black uppercase mb-1">
              1. What excites you most?
            </label>
            <select
              value={workStyle}
              onChange={(e) => setWorkStyle(e.target.value)}
              className="w-full border-[2px] border-[#111827] rounded-lg px-3 py-2 text-sm font-semibold bg-white"
            >
              <option>Building interactive user-facing products</option>
              <option>Training AI models & intelligent assistants</option>
              <option>Finding security flaws & defending systems</option>
              <option>Analyzing data & predicting trends</option>
              <option>Automating cloud servers & deployments</option>
              <option>Solving core algorithmic & system puzzles</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-black uppercase mb-1">
              2. Strongest comfort zone?
            </label>
            <select
              value={favoriteSubject}
              onChange={(e) => setFavoriteSubject(e.target.value)}
              className="w-full border-[2px] border-[#111827] rounded-lg px-3 py-2 text-sm font-semibold bg-white"
            >
              <option>Programming & Web Technologies</option>
              <option>Python, Math & Statistics</option>
              <option>Networking, Linux & OS Internals</option>
              <option>Data Structures & Algorithms</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-black uppercase mb-1">
              3. Preferred project output?
            </label>
            <select
              value={goalPriority}
              onChange={(e) => setGoalPriority(e.target.value)}
              className="w-full border-[2px] border-[#111827] rounded-lg px-3 py-2 text-sm font-semibold bg-white"
            >
              <option>Shipping real products fast</option>
              <option>Research & intelligent automation</option>
              <option>High-reliability backend & cloud infra</option>
              <option>Security audits & system hardening</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="comic-btn bg-[#38BDF8] hover:bg-[#7DD3FC] text-sm"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Analyzing Your Fit...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" /> Find My Best-Fit Career Paths
            </>
          )}
        </button>

        {recommendations.length > 0 && (
          <div className="grid md:grid-cols-2 gap-4 pt-3 border-t-[2px] border-[#111827]">
            {recommendations.map((rec) => {
              const meta = CAREER_TRACKS.find((t) => t.id === rec.trackId);
              if (!meta) return null;
              return (
                <div
                  key={rec.trackId}
                  className="speech-bubble flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-black text-base">{meta.title}</span>
                      <span className="font-mono text-xs font-black bg-[#34D399] border-[2px] border-[#111827] px-2 py-0.5 rounded">
                        {rec.matchScore}% FIT
                      </span>
                    </div>
                    <p className="text-xs font-medium text-gray-800">{rec.reason}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => router.push(`/assess?track=${rec.trackId}`)}
                    className="comic-btn bg-white text-xs self-start"
                  >
                    Take {meta.title} Diagnostic <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </form>

      {/* 6 Visual Career Cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {CAREER_TRACKS.map((track) => {
          const rec = recommendations.find((r) => r.trackId === track.id);
          return (
            <div
              key={track.id}
              className={`comic-card p-5 flex flex-col justify-between gap-4 hover:-translate-y-1 ${
                rec ? "ring-4 ring-[#FACC15]" : ""
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <RoleAvatar trackId={track.id} size={64} />
                  {rec ? (
                    <span className="inline-flex items-center gap-1 bg-[#FACC15] border-[2px] border-[#111827] px-2.5 py-1 rounded-md text-xs font-black">
                      <CheckCircle2 className="w-3.5 h-3.5" /> BEST MATCH
                    </span>
                  ) : (
                    <span
                      className={`${track.badgeColor} border-[2px] border-[#111827] px-2.5 py-0.5 rounded-md text-[11px] font-mono font-bold`}
                    >
                      TRACK
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="text-xl font-black">{track.title}</h3>
                  <p className="text-xs font-bold text-gray-600 mt-0.5">
                    {track.tagline}
                  </p>
                </div>

                <p className="text-sm text-gray-700 leading-relaxed">
                  {track.description}
                </p>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {track.coreSkills.map((skill) => (
                    <span
                      key={skill}
                      className="text-[11px] font-mono font-bold bg-[#F3F4F6] border-[1.5px] border-[#111827] px-2 py-0.5 rounded"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <button
                onClick={() => router.push(`/assess?track=${track.id}`)}
                className="w-full comic-btn bg-[#FACC15] hover:bg-[#FDE047] text-sm"
              >
                Start Skill Diagnostic
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}