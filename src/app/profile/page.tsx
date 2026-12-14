import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  GraduationCap,
  ShieldCheck,
} from "lucide-react";
import CompetitionPodiumLedger from "@/components/profile/CompetitionPodiumLedger";
import ProfilePortrait from "@/components/profile/ProfilePortrait";
import { SuiseiStarMark } from "@/components/ui/suisei-star-mark";
import { AWARDS } from "@/data/awards";
import { CERTIFICATIONS } from "@/data/certifications";
import { PROFILE } from "@/data/profile";
import { PROJECTS } from "@/data/projects";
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

  const [unairEdu, smknEdu] = PROFILE.education;
  const ukbiCert = CERTIFICATIONS[0];
  const toeflCert = CERTIFICATIONS[1];
  const bnspCert = CERTIFICATIONS[6];
  const trainingCerts = CERTIFICATIONS.slice(2, 6);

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
                <p className="font-display text-[26px] sm:text-[28px] font-medium text-ink tabular-nums leading-none">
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

      {/* 02 / Unified Asymmetric Education & Credentials Bento Grid */}
      <section
        id="education"
        className="scroll-mt-24 pt-12 border-t border-hairline space-y-6"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-muted">
              <GraduationCap
                size={16}
                strokeWidth={1.5}
                className="text-accent"
              />
              <span className="font-mono text-[12px]">
                02 / Education &amp; Credentials
              </span>
            </div>
            <h2 className="font-display text-[28px] md:text-[34px] font-medium text-ink leading-tight">
              Academic background, proficiency &amp;{" "}
              <span className="font-normal text-secondary">
                verified training
              </span>
            </h2>
          </div>
          <span className="font-mono text-[12px] text-muted tabular-nums shrink-0">
            2 Institutions · {CERTIFICATIONS.length} Credentials
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Row 1 Left (7 cols): Universitas Airlangga Celestial Anchor Card */}
          {unairEdu && (
            <div className="lg:col-span-7 relative overflow-hidden rounded-[20px] border border-[#254A7A] bg-[#0A1026] p-6 sm:p-7 text-[#F8F6EE] flex flex-col justify-between gap-6 dark:border-[#D4B06A]/30 dark:bg-[#101B38]">
              <div
                aria-hidden="true"
                className="suisei-tartan-bg pointer-events-none absolute inset-0 opacity-55 [mask-image:radial-gradient(ellipse_90%_70%_at_100%_0%,#000_55%,transparent_100%)]"
              />

              <div className="relative z-10 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#D4B06A]/30 bg-[#142B52] px-2.5 py-1 font-mono text-[11px] font-medium text-[#F0D79A]">
                    <SuiseiStarMark
                      size={10}
                      className="text-[#D4B06A] shrink-0"
                    />
                    <span>B.Sc. Candidate · FTMM</span>
                  </span>
                  <span className="font-mono text-[12px] text-[#C7D2E0] tabular-nums">
                    {unairEdu.period}
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="font-display text-[24px] sm:text-[28px] font-medium leading-tight text-[#F8F6EE]">
                      {unairEdu.school}
                    </h3>
                    <p className="text-[14px] text-[#C7D2E0]">
                      {unairEdu.degree}
                    </p>
                  </div>

                  <div className="rounded-[12px] bg-[#142B52]/90 border border-[#F8F6EE]/12 px-4 py-2.5 shrink-0 w-fit">
                    <p className="font-mono text-[10.5px] text-[#8EA4C4]">
                      Cumulative GPA
                    </p>
                    <p className="font-display text-[26px] font-medium text-[#F0D79A] tabular-nums leading-none mt-1">
                      3.52{" "}
                      <span className="text-[13px] font-normal text-[#C7D2E0]">
                        / 4.00
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              <ul className="relative z-10 pt-4 border-t border-[#F8F6EE]/12 space-y-2.5 text-[13.5px] text-[#C7D2E0]">
                {unairEdu.highlights.map((item) => (
                  <li key={item} className="flex items-baseline gap-2.5">
                    <SuiseiStarMark
                      size={9}
                      className="text-[#D4B06A] shrink-0 translate-y-[1px]"
                    />
                    <span className="tabular-nums">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Row 1 Right (5 cols): Language Proficiency Bento Pair (UKBI & TOEFL) */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
            {ukbiCert && (
              <div className="rounded-[18px] bg-card border border-hairline p-5 flex flex-col justify-between gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <span className="font-mono text-[11px] text-muted block">
                      Language proficiency · Indonesian
                    </span>
                    <h3 className="text-[15.5px] font-medium text-ink leading-snug">
                      {ukbiCert.title}
                    </h3>
                  </div>
                  <span className="shrink-0 rounded-[6px] border border-accent-border bg-accent-soft px-2 py-0.5 font-mono text-[11px] font-medium text-accent">
                    Sangat Unggul
                  </span>
                </div>

                <div className="flex items-end justify-between gap-3 pt-2 border-t border-hairline">
                  <p className="font-display text-[32px] font-medium text-ink tabular-nums leading-none">
                    686
                  </p>
                  <p className="text-[12px] text-secondary text-right">
                    {ukbiCert.issuer}
                  </p>
                </div>
              </div>
            )}

            {toeflCert && (
              <div className="rounded-[18px] bg-card border border-hairline p-5 flex flex-col justify-between gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <span className="font-mono text-[11px] text-muted block">
                      Language proficiency · English
                    </span>
                    <h3 className="text-[15.5px] font-medium text-ink leading-snug">
                      {toeflCert.title}
                    </h3>
                  </div>
                  <span className="shrink-0 rounded-[6px] border border-hairline bg-raised px-2 py-0.5 font-mono text-[11px] text-secondary">
                    Prediction · Oct 2023
                  </span>
                </div>

                <div className="flex items-end justify-between gap-3 pt-2 border-t border-hairline">
                  <p className="font-display text-[32px] font-medium text-ink tabular-nums leading-none">
                    520
                  </p>
                  <p className="text-[12px] text-secondary text-right">
                    {toeflCert.issuer}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Row 2 Left (5 cols): SMKN 3 Surabaya + Integrated BNSP Competency */}
          {smknEdu && (
            <div className="lg:col-span-5 rounded-[18px] bg-card border border-hairline p-6 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-accent">
                    Vocational Foundation
                  </span>
                  <span className="font-mono text-[12px] text-muted tabular-nums">
                    {smknEdu.period}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="font-display text-[20px] font-medium text-ink leading-snug">
                      {smknEdu.school}
                    </h3>
                    <p className="text-[13.5px] text-secondary">
                      {smknEdu.degree}
                    </p>
                  </div>
                  <div className="rounded-[10px] bg-raised border border-hairline px-3 py-2 text-right shrink-0">
                    <p className="font-mono text-[10px] text-muted">Score</p>
                    <p className="font-display text-[19px] font-medium text-ink tabular-nums leading-tight">
                      88.64
                    </p>
                  </div>
                </div>

                <ul className="space-y-2 text-[13px] text-secondary pt-3 border-t border-hairline">
                  {smknEdu.highlights.map((item) => (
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

              {bnspCert && (
                <div className="rounded-[12px] bg-raised/75 border border-hairline p-3.5 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <ShieldCheck
                      size={16}
                      strokeWidth={1.5}
                      className="text-accent shrink-0 mt-0.5"
                    />
                    <div className="min-w-0">
                      <p className="text-[13px] font-medium text-ink leading-snug">
                        {bnspCert.title}
                      </p>
                      <p className="text-[11.5px] text-muted mt-0.5">
                        {bnspCert.issuer}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] text-accent">
                    {bnspCert.meta}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Row 2 Right (7 cols): Bootcamps, Academies & National Programs 2×2 Bento */}
          <div className="lg:col-span-7 rounded-[18px] bg-card border border-hairline p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Award size={16} strokeWidth={1.5} className="text-accent" />
                <h3 className="text-[16px] font-medium text-ink">
                  Intensive training, bootcamps &amp; academies
                </h3>
              </div>
              <span className="font-mono text-[11px] text-muted tabular-nums">
                {trainingCerts.length} Programs
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {trainingCerts.map((cert) => (
                <div
                  key={cert.title}
                  className="rounded-[12px] bg-raised/70 border border-hairline p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <span className="inline-flex rounded-[5px] border border-accent-border bg-accent-soft px-2 py-0.5 font-mono text-[10.5px] text-accent tabular-nums">
                      {cert.meta}
                    </span>
                    <h4 className="text-[14px] font-medium text-ink leading-snug pt-0.5">
                      {cert.title}
                    </h4>
                  </div>

                  <div className="space-y-1 pt-2 border-t border-hairline">
                    <p className="text-[12px] font-medium text-secondary">
                      {cert.issuer}
                    </p>
                    {cert.note && (
                      <p className="text-[11.5px] text-muted leading-snug">
                        {cert.note}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 03 / Verified Honors & Interactive Competition Podium */}
      <section
        id="honors"
        className="scroll-mt-24 pt-12 border-t border-hairline space-y-6"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <span className="font-mono text-[12px] text-muted block">
              03 / Verified Honors Ledger (Updated Dec 2026)
            </span>
            <h2 className="font-display text-[28px] md:text-[34px] font-medium text-ink leading-tight">
              Competition podiums &amp; distinctions
            </h2>
            <p className="text-[14px] text-secondary max-w-2xl">
              Strictly verified from competition certificates and official
              standings: {stats.firstPlaces}× 1st Place, {stats.secondPlaces}×
              2nd Place, and {stats.thirdPlaces}× 3rd Place external podiums —
              plus {stats.honorableMentions} Runner-Up / Honorable Mentions.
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

        <CompetitionPodiumLedger awards={AWARDS} projects={PROJECTS} />
      </section>
    </div>
  );
}
