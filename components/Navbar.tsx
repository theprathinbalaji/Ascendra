"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Compass,
  LayoutDashboard,
  Map,
  RefreshCw,
  Briefcase,
  Sparkles,
} from "lucide-react";
import { useCareer } from "../context/CareerContext";

export function Navbar() {
  const pathname = usePathname();
  const { state, activeCareer } = useCareer();

  if (pathname === "/") return null;

  const links = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/discover", label: "Discover", icon: Compass },
    { href: "/roadmap", label: "Roadmap", icon: Map },
    { href: "/reassess", label: "Assess Again", icon: RefreshCw },
    { href: "/opportunities", label: "Projects & Jobs", icon: Briefcase },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#FFFDF7]/95 backdrop-blur border-b-[2.5px] border-[#111827]">
      <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <Link href="/dashboard" className="flex items-center gap-2">
          <span className="bg-[#FACC15] border-[2px] border-[#111827] rounded-lg p-1.5 shadow-[2px_2px_0px_#111827]">
            <Sparkles className="w-5 h-5 text-[#111827]" />
          </span>
          <span className="font-black text-xl tracking-tight">
            Ascen<span className="text-[#0284C7]">dra</span>
          </span>
        </Link>

        <nav className="flex flex-wrap items-center gap-1.5">
          {links.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              (item.href === "/discover" && pathname.startsWith("/assess"));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-bold border-[2px] transition-all ${
                  isActive
                    ? "bg-[#FACC15] border-[#111827] shadow-[2px_2px_0px_#111827]"
                    : "bg-white border-transparent hover:border-[#111827]"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-2 text-xs font-mono font-bold">
          {activeCareer && (
            <span className="bg-[#E0F2FE] border-[2px] border-[#111827] px-2.5 py-1 rounded-md">
              {activeCareer.roleTitle}
            </span>
          )}
          {state.profile && (
            <span className="bg-white border-[2px] border-[#111827] px-2.5 py-1 rounded-md">
              {state.profile.name}
            </span>
          )}
        </div>
      </div>
    </header>
  );
}