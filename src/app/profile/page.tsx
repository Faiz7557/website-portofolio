import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Award, GraduationCap } from "lucide-react";
import ProfilePortrait from "@/components/profile/ProfilePortrait";
import { SuiseiStarMark } from "@/components/ui/suisei-star-mark";
import { AWARDS } from "@/data/awards";
import { CERTIFICATIONS } from "@/data/certifications";
import { PROFILE } from "@/data/profile";
import { getPortfolioStats } from "@/data/stats";

export const metadata: Metadata = {
  title: "Profile & Honors",
  description:
    "Academic background (GPA 3.52/4.00), verified certifications, UKBI 686, and 20 external competition podiums by Faiz Iqbal Itishom.",
};

export default function ProfilePage() {
  const stats = getPortfolioStats();

  const quickStats = [
    { figure: String(stats.externalPodiums), label: "External podiums" },
    { figure: `${stats.firstPlaces}×`, label: "1st place finishes" },
    { figure: "3.52", label: "Current GPA" },
    { figure: String(stats.totalProjects), label: "Verified works" },
  ];

  const firstPlaceAwards = AWARDS.filter(
    (a) => a.scope === "external" && a.tier === "1st"
  );
  const podiumRunnerAwards = AWARDS.filter(
    (a) => a.scope === "external" && (a.tier === "2nd" || a.tier === "3rd")
  );
  const honorableAndFinalists = AWARDS.filter(
    (a) =>
      a.scope === "external" &&
      (a.tier === "honorable" ||
        a.tier === "finalist" ||
        a.tier === "semifinalist" ||
        a.tier === "rank" ||
        a.tier === "selection")
  );
  const internalAwards = AWARDS.filter((a) => a.scope === "internal");

  return (
    <div className="max-w-6xl mx-auto px-6 md:px-10 py-12 md:py-16 space-y-16 animate-enter">
      {/* Header & Bio Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-[12px] text-muted">
              01 / Profile
            </span>
            <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-[6px] bg-card border border-hairline text-[12px] text-secondary">
              <span className="w-1.5 h-1.5 rounded-full bg-positive" />
              {PROFILE.availability}
            </span>
          </div>

          <h1 className="font-display text-[36px] md:text-[52px] font-medium leading-[1.08] tracking-[-0.025em] text-ink">
            AI &amp; Data Systems shaped by{" "}
            <span className="font-normal text-secondary">
              operational evidence
            </span>
          </h1>

          <div className="space-y-4 max-w-2xl text-[15px] md:text-[16px] leading-[1.68] text-secondary">
            {PROFILE.bioParagraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            {quickStats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-[12px] bg-card border border-hairline p-4"
              >
                <p className="font-mono text-[24px] sm:text-[26px] font-medium text-ink tabular-nums leading-none">
                  {stat.figure}
                </p>
                <p className="text-[12px] text-muted mt-2">{stat.label}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/experience"
              className="h-10 px-4 rounded-[8px] bg-ink text-page text-[14px] font-medium inline-flex items-center gap-2 hover:opacity-90 transition-opacity duration-150"
            >
              <span>View experience</span>
              <ArrowUpRight size={15} strokeWidth={1.5} />
            </Link>
            <Link
              href="/projects"
              className="h-10 px-4 rounded-[8px] bg-card border border-strong text-ink text-[14px] font-medium inline-flex items-center gap-2 hover:bg-raised transition-colors duration-150"
            >
              <span>Explore {stats.flagshipCount} flagships</span>
              <ArrowRight size={15} strokeWidth={1.5} className="text-muted" />
            </Link>
            <a
              href={PROFILE.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="h-10 px-4 rounded-[8px] bg-card border border-hairline text-secondary hover:text-ink text-[14px] font-medium inline-flex items-center gap-2 hover:bg-raised transition-colors duration-150"
            >
              <span>Resume PDF</span>
              <ArrowUpRight size={15} strokeWidth={1.5} className="text-muted" />
            </a>
          </div>
        </div>

        {/* Portrait Card */}
        <div className="lg:col-span-5 max-w-[380px] w-full mx-auto lg:mx-0 lg:ml-auto">
          <ProfilePortrait />
        </div>
      </section>

      {/* Education & Credentials */}
      <section
        id="education"
        className="scroll-mt-24 pt-12 border-t border-hairline grid grid-cols-1 lg:grid-cols-2 gap-10"
      >
        {/* Education */}
        <div className="space-y-6">
          <div className="flex items-center gap-2.5">
            <GraduationCap
              size={18}
              strokeWidth={1.5}
              className="text-accent"
            />
            <span className="font-mono text-[12px] text-muted">
              02 / Education
            </span>
          </div>

          <h2 className="font-display text-[28px] md:text-[32px] font-medium text-ink leading-tight">
            Academic background
          </h2>

          <div className="space-y-4">
            {PROFILE.education.map((edu) => (
              <div
                key={edu.school}
                className="rounded-[14px] bg-card border border-hairline p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                  <div>
                    <h3 className="text-[18px] font-medium text-ink">
                      {edu.school}
                    </h3>
                    <p className="text-[14px] text-secondary mt-0.5">
                      {edu.degree}
                    </p>
                  </div>
                  <span className="font-mono text-[12px] text-muted tabular-nums shrink-0">
                    {edu.period}
                  </span>
                </div>

                <ul className="pt-3 border-t border-hairline space-y-2 text-[14px] text-secondary">
                  {edu.highlights.map((item) => (
                    <li key={item} className="flex items-baseline gap-2.5">
                      <SuiseiStarMark
                        size={9}
                        className="text-accent shrink-0 translate-y-[1px]"
                      />
                      <span className="tabular-nums">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Certifications & Language Proficiency */}
        <div className="space-y-6">
          <div className="flex items-center gap-2.5">
            <Award size={18} strokeWidth={1.5} className="text-accent" />
            <span className="font-mono text-[12px] text-muted">
              03 / Credentials &amp; Training
            </span>
          </div>

          <h2 className="font-display text-[28px] md:text-[32px] font-medium text-ink leading-tight">
            Certifications &amp; proficiency
          </h2>

          <div className="rounded-[14px] bg-card border border-hairline p-6">
            <ul className="divide-y divide-hairline">
              {CERTIFICATIONS.map((cert) => (
                <li
                  key={cert.title}
                  className="py-3.5 first:pt-1 last:pb-1 space-y-1"
                >
                  <div className="flex items-center justify-between gap-4 text-[14px]">
                    <span className="font-medium text-ink">{cert.title}</span>
                    <span className="font-mono text-[12px] text-accent tabular-nums shrink-0">
                      {cert.meta}
                    </span>
                  </div>
                  <p className="text-[12.5px] text-muted">
                    {cert.issuer}
                    {cert.note ? ` · ${cert.note}` : ""}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Verified Honors & Competition Ledger */}
      <section id="honors" className="scroll-mt-24 pt-12 border-t border-hairline space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <span className="font-mono text-[12px] text-muted block">
              04 / Verified Honors Ledger (Updated Dec 2026)
            </span>
            <h2 className="font-display text-[28px] md:text-[34px] font-medium text-ink leading-tight">
              Competition podiums &amp; distinctions
            </h2>
            <p className="text-[14px] text-secondary max-w-2xl">
              Strictly verified from competition certificates and official
              standings: {stats.firstPlaces}× 1st Place, {stats.secondPlaces}×
              2nd Place, and {stats.thirdPlaces}× 3rd Place external podiums — plus{" "}
              {stats.honorableMentions} Runner-Up / Honorable Mentions.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 font-mono text-[12px] shrink-0">
            <span className="px-3 py-1.5 rounded-[8px] bg-accent-soft border border-accent-border text-accent font-medium tabular-nums">
              {stats.firstPlaces}× 1st
            </span>
            <span className="px-3 py-1.5 rounded-[8px] bg-card border border-hairline text-ink tabular-nums">
              {stats.secondPlaces}× 2nd
            </span>
            <span className="px-3 py-1.5 rounded-[8px] bg-card border border-hairline text-ink tabular-nums">
              {stats.thirdPlaces}× 3rd
            </span>
            <span className="px-3 py-1.5 rounded-[8px] bg-card border border-hairline text-secondary tabular-nums">
              {stats.honorableMentions}× HM/Harapan
            </span>
          </div>
        </div>

        {/* 1st Place Champions */}
        <div className="space-y-4">
          <h3 className="font-mono text-[12px] text-accent">
            1st place champions ({firstPlaceAwards.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {firstPlaceAwards.map((award) => (
              <div
                id={`award-${award.id}`}
                key={award.id}
                className="award-anchor-target scroll-mt-24 rounded-[12px] bg-card border border-hairline p-4 flex flex-col justify-between gap-2 transition-colors duration-200"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="font-mono text-[11px] text-accent font-medium">
                      1st Place · {award.year} · {award.level}
                    </span>
                    <h4 className="text-[15.5px] font-medium text-ink mt-0.5">
                      {award.event}
                    </h4>
                    <p className="text-[13px] text-secondary">
                      {award.category} — {award.host}
                    </p>
                  </div>
                  {award.projectSlug && (
                    <Link
                      href={`/projects/${award.projectSlug}`}
                      className="text-[12px] font-mono text-accent hover:underline inline-flex items-center gap-1 shrink-0"
                    >
                      <span>Project</span>
                      <ArrowRight size={12} />
                    </Link>
                  )}
                </div>
                {award.highlight && (
                  <p className="text-[12.5px] text-muted pt-2 border-t border-hairline">
                    {award.highlight}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* 2nd & 3rd Place Podiums */}
        <div className="space-y-4">
          <h3 className="font-mono text-[12px] text-muted">
            2nd &amp; 3rd place podiums ({podiumRunnerAwards.length})
          </h3>
          <div className="rounded-[14px] bg-card border border-hairline divide-y divide-hairline overflow-hidden">
            {podiumRunnerAwards.map((award) => (
              <div
                id={`award-${award.id}`}
                key={award.id}
                className="award-anchor-target scroll-mt-24 px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-colors duration-200"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[12px] font-medium text-ink">
                      {award.placement}
                    </span>
                    <span className="text-muted">·</span>
                    <span className="text-[14.5px] font-medium text-ink">
                      {award.event}
                    </span>
                    <span className="font-mono text-[11px] text-muted">
                      ({award.year})
                    </span>
                  </div>
                  <p className="text-[13px] text-secondary">
                    {award.category} — {award.host}
                  </p>
                </div>
                {award.projectSlug && (
                  <Link
                    href={`/projects/${award.projectSlug}`}
                    className="font-mono text-[12px] text-accent hover:underline inline-flex items-center gap-1 shrink-0"
                  >
                    <span>Case study</span>
                    <ArrowRight size={12} />
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Honorable Mentions, Finalists & Internal */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-[14px] bg-card border border-hairline p-5 space-y-3">
            <h3 className="font-mono text-[12px] text-muted">
              Honorable mentions, finalists &amp; top ranks
            </h3>
            <ul className="divide-y divide-hairline text-[13.5px]">
              {honorableAndFinalists.map((award) => (
                <li
                  id={`award-${award.id}`}
                  key={award.id}
                  className="award-anchor-target scroll-mt-24 px-2 -mx-2 rounded-[8px] py-2.5 flex items-start justify-between gap-3 transition-colors duration-200"
                >
                  <div>
                    <p className="font-medium text-ink">
                      {award.event}{" "}
                      <span className="font-mono text-[11.5px] text-accent ml-1">
                        {award.placement}
                      </span>
                    </p>
                    <p className="text-[12.5px] text-secondary">
                      {award.category} · {award.host} ({award.year})
                    </p>
                  </div>
                  {award.projectSlug && (
                    <Link
                      href={`/projects/${award.projectSlug}`}
                      className="font-mono text-[11.5px] text-muted hover:text-ink shrink-0 pt-0.5"
                    >
                      View →
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[14px] bg-card border border-hairline p-5 space-y-3 h-fit">
            <h3 className="font-mono text-[12px] text-muted">
              Internal research distinctions (IRIS Unair)
            </h3>
            <ul className="divide-y divide-hairline text-[13.5px]">
              {internalAwards.map((award) => (
                <li
                  id={`award-${award.id}`}
                  key={award.id}
                  className="award-anchor-target scroll-mt-24 px-2 -mx-2 rounded-[8px] py-2.5 flex items-start justify-between gap-3 transition-colors duration-200"
                >
                  <div>
                    <p className="font-medium text-ink">
                      {award.placement}{" "}
                      <span className="font-mono text-[11.5px] text-muted ml-1">
                        ({award.year})
                      </span>
                    </p>
                    <p className="text-[12.5px] text-secondary">
                      {award.event} — {award.category}
                    </p>
                  </div>
                  {award.projectSlug && (
                    <Link
                      href={`/projects/${award.projectSlug}`}
                      className="font-mono text-[11.5px] text-muted hover:text-ink shrink-0 pt-0.5"
                    >
                      View →
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
