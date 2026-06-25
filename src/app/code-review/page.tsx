"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CODE_REVIEW_DATA,
  REVIEW_META,
  ReviewSeverity,
  ReviewStatus,
} from "@/constants/code-review-data";
import {
  Shield,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Info,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  FileSearch,
  BarChart3,
  Zap,
  Bug,
} from "lucide-react";

// -- Severity Helpers --
const severityConfig: Record<
  ReviewSeverity,
  { bg: string; text: string; border: string; icon: React.ReactNode; glow: string }
> = {
  CRITICAL: {
    bg: "bg-red-500/10",
    text: "text-red-400",
    border: "border-red-500/20",
    icon: <XCircle className="h-4 w-4" />,
    glow: "shadow-red-500/20",
  },
  HIGH: {
    bg: "bg-orange-500/10",
    text: "text-orange-400",
    border: "border-orange-500/20",
    icon: <AlertTriangle className="h-4 w-4" />,
    glow: "shadow-orange-500/20",
  },
  MEDIUM: {
    bg: "bg-amber-500/10",
    text: "text-amber-400",
    border: "border-amber-500/20",
    icon: <Info className="h-4 w-4" />,
    glow: "shadow-amber-500/20",
  },
  LOW: {
    bg: "bg-sky-500/10",
    text: "text-sky-400",
    border: "border-sky-500/20",
    icon: <CheckCircle2 className="h-4 w-4" />,
    glow: "shadow-sky-500/20",
  },
};

const statusConfig: Record<ReviewStatus, { bg: string; text: string; label: string }> = {
  PASS: { bg: "bg-emerald-500/15", text: "text-emerald-400", label: "PASS" },
  FAIL: { bg: "bg-red-500/15", text: "text-red-400", label: "FAIL" },
};

export default function CodeReviewPage() {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filterSeverity, setFilterSeverity] = useState<ReviewSeverity | "ALL">("ALL");
  const [filterStatus, setFilterStatus] = useState<ReviewStatus | "ALL">("ALL");

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  // Summary Counts
  const totalFindings = CODE_REVIEW_DATA.length;
  const passCount = CODE_REVIEW_DATA.filter((f) => f.status === "PASS").length;
  const failCount = CODE_REVIEW_DATA.filter((f) => f.status === "FAIL").length;
  const criticalCount = CODE_REVIEW_DATA.filter((f) => f.severity === "CRITICAL").length;
  const highCount = CODE_REVIEW_DATA.filter((f) => f.severity === "HIGH").length;
  const mediumCount = CODE_REVIEW_DATA.filter((f) => f.severity === "MEDIUM").length;
  const lowCount = CODE_REVIEW_DATA.filter((f) => f.severity === "LOW").length;
  const healthScore = Math.round((passCount / totalFindings) * 100);

  // Filter
  const filtered = CODE_REVIEW_DATA.filter((f) => {
    if (filterSeverity !== "ALL" && f.severity !== filterSeverity) return false;
    if (filterStatus !== "ALL" && f.status !== filterStatus) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Hero Header */}
      <header className="relative overflow-hidden border-b border-white/5">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-900/20 via-transparent to-indigo-900/20" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 h-[500px] w-[800px] bg-gradient-to-b from-violet-500/10 to-transparent rounded-full blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow-xl shadow-violet-500/25">
              <FileSearch className="h-8 w-8 text-white" />
            </div>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              <span className="bg-gradient-to-r from-white via-violet-200 to-violet-400 bg-clip-text text-transparent">
                Code Review Dashboard
              </span>
            </h1>
            <p className="mt-3 max-w-2xl text-sm text-gray-400 sm:text-base">
              Comprehensive review report for{" "}
              <span className="font-semibold text-violet-300">
                {REVIEW_META.application}
              </span>
            </p>

            {/* Meta Info */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs text-gray-500">
              <span>
                Reviewer:{" "}
                <span className="text-gray-300">{REVIEW_META.reviewer}</span>
              </span>
              <span className="hidden sm:inline">•</span>
              <span>
                Date:{" "}
                <span className="text-gray-300">{REVIEW_META.reviewDate}</span>
              </span>
              <span className="hidden sm:inline">•</span>
              <span>
                Version:{" "}
                <span className="text-gray-300">{REVIEW_META.version}</span>
              </span>
            </div>

            {/* Final Verdict Badge */}
            <div className="mt-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-5 py-2 text-sm font-semibold text-emerald-400 shadow-lg shadow-emerald-500/10">
                <CheckCircle2 className="h-4 w-4" />
                {REVIEW_META.finalRecommendation}
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
        {/* Summary Cards */}
        <section className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {/* Health Score */}
          <div className="col-span-2 sm:col-span-1 rounded-2xl border border-white/10 bg-gradient-to-br from-gray-900 to-gray-900/50 p-5 shadow-xl">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/15">
                <BarChart3 className="h-5 w-5 text-violet-400" />
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Health</p>
                <p className="text-2xl font-bold text-violet-400">{healthScore}%</p>
              </div>
            </div>
          </div>

          {/* Total */}
          <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-gray-900 to-gray-900/50 p-5 shadow-xl">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5">
                <FileSearch className="h-5 w-5 text-gray-400" />
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Total</p>
                <p className="text-2xl font-bold text-white">{totalFindings}</p>
              </div>
            </div>
          </div>

          {/* Pass */}
          <div className="rounded-2xl border border-emerald-500/10 bg-gradient-to-br from-gray-900 to-gray-900/50 p-5 shadow-xl">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15">
                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Pass</p>
                <p className="text-2xl font-bold text-emerald-400">{passCount}</p>
              </div>
            </div>
          </div>

          {/* Fail */}
          <div className="rounded-2xl border border-red-500/10 bg-gradient-to-br from-gray-900 to-gray-900/50 p-5 shadow-xl">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/15">
                <XCircle className="h-5 w-5 text-red-400" />
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Fail</p>
                <p className="text-2xl font-bold text-red-400">{failCount}</p>
              </div>
            </div>
          </div>

          {/* High Issues */}
          <div className="rounded-2xl border border-orange-500/10 bg-gradient-to-br from-gray-900 to-gray-900/50 p-5 shadow-xl">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/15">
                <AlertTriangle className="h-5 w-5 text-orange-400" />
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">High</p>
                <p className="text-2xl font-bold text-orange-400">{highCount}</p>
              </div>
            </div>
          </div>

          {/* Medium Issues */}
          <div className="rounded-2xl border border-amber-500/10 bg-gradient-to-br from-gray-900 to-gray-900/50 p-5 shadow-xl">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15">
                <Bug className="h-5 w-5 text-amber-400" />
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Medium</p>
                <p className="text-2xl font-bold text-amber-400">{mediumCount}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Severity Distribution Bar */}
        <section className="rounded-2xl border border-white/10 bg-gradient-to-br from-gray-900 to-gray-900/50 p-6 shadow-xl">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gray-400">
            Severity Distribution
          </h2>
          <div className="flex h-4 w-full overflow-hidden rounded-full bg-white/5">
            {criticalCount > 0 && (
              <div
                className="bg-red-500 transition-all duration-500"
                style={{ width: `${(criticalCount / totalFindings) * 100}%` }}
                title={`Critical: ${criticalCount}`}
              />
            )}
            {highCount > 0 && (
              <div
                className="bg-orange-500 transition-all duration-500"
                style={{ width: `${(highCount / totalFindings) * 100}%` }}
                title={`High: ${highCount}`}
              />
            )}
            {mediumCount > 0 && (
              <div
                className="bg-amber-500 transition-all duration-500"
                style={{ width: `${(mediumCount / totalFindings) * 100}%` }}
                title={`Medium: ${mediumCount}`}
              />
            )}
            {lowCount > 0 && (
              <div
                className="bg-sky-500 transition-all duration-500"
                style={{ width: `${(lowCount / totalFindings) * 100}%` }}
                title={`Low: ${lowCount}`}
              />
            )}
          </div>
          <div className="mt-3 flex flex-wrap gap-4 text-xs text-gray-400">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-red-500" /> Critical ({criticalCount})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-orange-500" /> High ({highCount})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-amber-500" /> Medium ({mediumCount})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-sky-500" /> Low ({lowCount})
            </span>
          </div>
        </section>

        {/* Filter Controls */}
        <section className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Filter:</span>

          {/* Status Filters */}
          {(["ALL", "PASS", "FAIL"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-200 ${
                filterStatus === s
                  ? "bg-violet-500/20 text-violet-300 ring-1 ring-violet-500/30"
                  : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white"
              }`}
            >
              {s === "ALL" ? "All Status" : s}
            </button>
          ))}

          <span className="text-gray-700">|</span>

          {/* Severity Filters */}
          {(["ALL", "CRITICAL", "HIGH", "MEDIUM", "LOW"] as const).map((s) => {
            const config = s !== "ALL" ? severityConfig[s] : null;
            return (
              <button
                key={s}
                onClick={() => setFilterSeverity(s)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-200 ${
                  filterSeverity === s
                    ? config
                      ? `${config.bg} ${config.text} ring-1 ${config.border}`
                      : "bg-violet-500/20 text-violet-300 ring-1 ring-violet-500/30"
                    : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white"
                }`}
              >
                {s === "ALL" ? "All Severity" : s}
              </button>
            );
          })}
        </section>

        {/* Findings List */}
        <section className="space-y-3">
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-gray-900/50 px-6 py-12 text-center">
              <p className="text-gray-500">No findings match the current filter.</p>
            </div>
          ) : (
            filtered.map((finding) => {
              const sev = severityConfig[finding.severity];
              const stat = statusConfig[finding.status];
              const isExpanded = expandedId === finding.id;

              return (
                <div
                  key={finding.id}
                  className={`group rounded-2xl border bg-gradient-to-br from-gray-900 to-gray-900/50 shadow-lg transition-all duration-300 ${
                    isExpanded ? `${sev.border} shadow-xl ${sev.glow}` : "border-white/10 hover:border-white/20"
                  }`}
                >
                  {/* Header Row */}
                  <button
                    onClick={() => toggleExpand(finding.id)}
                    className="flex w-full items-center gap-4 px-5 py-4 text-left"
                  >
                    {/* Status Badge */}
                    <span
                      className={`inline-flex shrink-0 items-center rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${stat.bg} ${stat.text}`}
                    >
                      {stat.label}
                    </span>

                    {/* Severity Badge */}
                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${sev.bg} ${sev.text} ${sev.border}`}
                    >
                      {sev.icon}
                      {finding.severity}
                    </span>

                    {/* Area Name */}
                    <span className="flex-1 text-sm font-medium text-white truncate">
                      {finding.area}
                    </span>

                    {/* ID */}
                    <span className="hidden text-xs font-mono text-gray-600 sm:block">
                      {finding.id}
                    </span>

                    {/* Chevron */}
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4 shrink-0 text-gray-500" />
                    ) : (
                      <ChevronDown className="h-4 w-4 shrink-0 text-gray-500" />
                    )}
                  </button>

                  {/* Expanded Content */}
                  {isExpanded && (
                    <div className="border-t border-white/5 px-5 pb-5 pt-4 space-y-4">
                      <div>
                        <h4 className="mb-1 text-xs font-semibold uppercase tracking-wider text-gray-500">
                          Finding
                        </h4>
                        <p className="text-sm leading-relaxed text-gray-300">
                          {finding.finding}
                        </p>
                      </div>
                      <div>
                        <h4 className="mb-1 text-xs font-semibold uppercase tracking-wider text-gray-500">
                          Recommendation
                        </h4>
                        <p className="text-sm leading-relaxed text-violet-300/80">
                          {finding.recommendation}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </section>

        {/* CTA to Login */}
        <section className="flex justify-center py-6">
          <Link
            href="/login"
            className="group flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-8 py-3 text-sm font-semibold text-white shadow-xl shadow-violet-500/25 transition-all duration-300 hover:from-violet-500 hover:to-indigo-500 hover:shadow-violet-500/40 hover:scale-105"
          >
            <Zap className="h-4 w-4" />
            Login to Employee Leave System
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 text-center text-xs text-gray-600">
        <p>
          {REVIEW_META.application} &bull; v{REVIEW_META.version} &bull; Reviewed by{" "}
          {REVIEW_META.reviewer}
        </p>
      </footer>
    </div>
  );
}
