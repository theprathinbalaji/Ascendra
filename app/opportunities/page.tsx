"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  CheckCircle2,
  Copy,
  Check,
  ExternalLink,
  Code2,
  PlaySquare,
  Award,
} from "lucide-react";
import { useCareer } from "@/context/CareerContext";

export default function OpportunitiesPage() {
  const { isHydrated, activeCareer, toggleProjectBuilt } = useCareer();
  const [difficultyFilter, setDifficultyFilter] = useState<string>("All");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!isHydrated) {
    return (
      <div className="max-w-6xl mx-auto p-12 text-center font-black">
        Loading your projects...
      </div>
    );
  }

  if (!activeCareer) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="comic-card p-8 bg-white space-y-4">
          <h1 className="text-2xl font-black">No Active Career Track</h1>
          <Link href="/discover" className="comic-btn bg-[#FACC15]">
            Choose a Career Path
          </Link>
        </div>
      </div>
    );
  }

  const roleQuery = encodeURIComponent(activeCareer.roleTitle);
  const roleSlug = activeCareer.roleTitle
    .toLowerCase()
    .replace(/\(.*?\)/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  const externalPortals = [
    {
      name: "Unstop Hackathons & Jobs",
      url: `https://unstop.com/all-opportunities?searchTerm=${roleQuery}`,
      color: "bg-[#FACC15]",
    },
    {
      name: "LinkedIn Internships & Roles",
      url: `https://www.linkedin.com/jobs/search/?keywords=${roleQuery}`,
      color: "bg-[#38BDF8]",
    },
    {
      name: "Internshala Openings",
      url: `https://internshala.com/internships/keywords-${roleSlug}/`,
      color: "bg-[#A7F3D0]",
    },
    {
      name: "GitHub Open Source Repos",
      url: `https://github.com/search?q=${roleQuery}+good-first-issues%3A%3E0&type=repositories`,
      color: "bg-white",
    },
    {
      name: "YouTube Project Walkthroughs",
      url: `https://www.youtube.com/results?search_query=${roleQuery}+end+to+end+project`,
      color: "bg-[#FECDD3]",
    },
  ];

  const filteredProjects =
    difficultyFilter === "All"
      ? activeCareer.projects
      : activeCareer.projects.filter((p) => p.difficulty === difficultyFilter);

  const copyBullet = (id: string, text: string) => {
    navigator.clipboard
      ?.writeText(text)
      .then(() => {
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
      })
      .catch((err) => console.error("Copy failed:", err));
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="comic-card p-6 bg-[#FEF9C3]">
        <span className="font-mono text-xs font-black bg-[#111827] text-white px-2.5 py-0.5 rounded">
          PROOF OF WORK &amp; LAUNCHPAD
        </span>
        <h1 className="text-3xl font-black mt-1">
          {activeCareer.roleTitle} — Projects &amp; Opportunities
        </h1>
        <p className="text-sm font-medium text-gray-800 mt-1">
          Build difficulty-tiered projects tailored to close your skill gaps,
          unlock ATS-ready resume bullets, and jump straight into filtered job
          portals.
        </p>
      </div>

      {/* Pre-Filtered Opportunity Launchpad */}
      <div className="comic-card p-6 bg-white space-y-4">
        <div className="flex items-center gap-2">
          <Briefcase className="w-5 h-5" />
          <h2 className="text-xl font-black">
            Direct Role Launchpad (Pre-Filtered for {activeCareer.roleTitle})
          </h2>
        </div>
        <div className="flex flex-wrap gap-3">
          {externalPortals.map((portal) => (
            <a
              key={portal.name}
              href={portal.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`comic-btn ${portal.color} text-xs`}
            >
              {portal.name.includes("YouTube") ? (
                <PlaySquare className="w-4 h-4" />
              ) : (
                <ExternalLink className="w-4 h-4" />
              )}
              {portal.name}
            </a>
          ))}
        </div>
      </div>

      {/* Portfolio Projects Sorted by Difficulty */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-black flex items-center gap-2">
            <Code2 className="w-6 h-6" /> Tailored Portfolio Blueprints
          </h2>
          <div className="flex gap-1.5">
            {["All", "Beginner", "Intermediate", "Advanced"].map((lvl) => (
              <button
                key={lvl}
                onClick={() => setDifficultyFilter(lvl)}
                className={`comic-btn text-xs py-1.5 px-3 ${
                  difficultyFilter === lvl ? "bg-[#FACC15]" : "bg-white"
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {filteredProjects.map((proj) => {
            const diffColor =
              proj.difficulty === "Beginner"
                ? "bg-[#A7F3D0]"
                : proj.difficulty === "Intermediate"
                  ? "bg-[#FEF08A]"
                  : "bg-[#FECDD3]";

            return (
              <div
                key={proj.id}
                className={`p-5 flex flex-col justify-between gap-4 ${
                  proj.built ? "comic-card-completed" : "comic-card"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`${diffColor} border-[1.5px] border-[#111827] px-2.5 py-0.5 rounded text-xs font-mono font-black`}
                    >
                      {proj.difficulty.toUpperCase()}
                    </span>
                    {proj.built && (
                      <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-700">
                        <Award className="w-4 h-4" /> BUILT
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg font-black">{proj.title}</h3>
                  <p className="text-xs text-gray-700 leading-relaxed">
                    {proj.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {proj.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="font-mono text-[11px] font-bold bg-[#F3F4F6] border border-[#111827] px-2 py-0.5 rounded"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="space-y-1 pt-1">
                    <div className="text-[11px] font-mono font-black uppercase text-gray-600">
                      Build Objectives:
                    </div>
                    <ul className="list-disc pl-4 text-xs text-gray-800 space-y-1">
                      {proj.objectives.map((obj, idx) => (
                        <li key={idx}>{obj}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="space-y-3 pt-3 border-t-[2px] border-[#111827]">
                  <button
                    onClick={() => toggleProjectBuilt(proj.id)}
                    className={`w-full comic-btn text-xs ${
                      proj.built ? "bg-[#34D399]" : "bg-[#FACC15]"
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {proj.built
                      ? "Completed! Resume Bullet Unlocked"
                      : "Mark Project Built"}
                  </button>

                  {proj.built && (
                    <div className="speech-bubble space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] font-black uppercase">
                          ATS Resume Impact Bullet
                        </span>
                        <button
                          onClick={() => copyBullet(proj.id, proj.resumeBullet)}
                          className="inline-flex items-center gap-1 text-[11px] font-bold underline"
                        >
                          {copiedId === proj.id ? (
                            <>
                              <Check className="w-3 h-3" /> Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" /> Copy
                            </>
                          )}
                        </button>
                      </div>
                      <p className="text-xs font-semibold text-gray-900">
                        {proj.resumeBullet}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}