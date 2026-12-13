import { AWARDS } from "./awards";
import { EXPERIENCES } from "./experience";
import { PROJECTS } from "./projects";

export function getPortfolioStats() {
  const externalAwards = AWARDS.filter((a) => a.scope === "external");
  const podiumTiers = new Set(["1st", "2nd", "3rd"]);

  const externalPodiums = externalAwards.filter((a) =>
    podiumTiers.has(a.tier)
  ).length;
  const firstPlaces = externalAwards.filter((a) => a.tier === "1st").length;
  const secondPlaces = externalAwards.filter((a) => a.tier === "2nd").length;
  const thirdPlaces = externalAwards.filter((a) => a.tier === "3rd").length;
  const honorableMentions = externalAwards.filter(
    (a) => a.tier === "honorable"
  ).length;
  const externalAwardsTotal = externalPodiums + honorableMentions;

  const flagshipCount = PROJECTS.filter((p) => p.tier === "flagship").length;
  const archiveCount = PROJECTS.filter((p) => p.tier === "archive").length;
  const totalProjects = PROJECTS.length;
  const liveDemoCount = PROJECTS.filter((p) => Boolean(p.links.live)).length;

  const internshipCount = EXPERIENCES.filter(
    (e) => e.track === "industry"
  ).length;
  const teachingCoursesCount = EXPERIENCES.filter(
    (e) => e.track === "teaching"
  ).length;

  return {
    externalPodiums,
    firstPlaces,
    secondPlaces,
    thirdPlaces,
    honorableMentions,
    externalAwardsTotal,
    flagshipCount,
    archiveCount,
    totalProjects,
    liveDemoCount,
    internshipCount,
    teachingCoursesCount,
  };
}

export function getProjectBySlug(slug: string) {
  return PROJECTS.find((p) => p.slug === slug);
}
