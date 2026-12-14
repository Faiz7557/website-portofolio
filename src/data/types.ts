export type DomainTag =
  | "Applied ML"
  | "GeoAI & Spatial"
  | "Interactive Systems"
  | "NLP & Graph"
  | "Reinforcement Learning"
  | "Data Engineering"
  | "Data Storytelling";

export type ProjectCategory =
  | "Industry & Thesis"
  | "Competition"
  | "Teaching"
  | "Tooling"
  | "Academic";

export type AwardTier =
  | "1st"
  | "2nd"
  | "3rd"
  | "honorable"
  | "finalist"
  | "semifinalist"
  | "rank"
  | "selection";

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface ProjectGalleryItem {
  src: string;
  alt: string;
  caption?: string;
}

export interface ProjectAwardBadge {
  placement: string;
  event: string;
  host: string;
  tier: AwardTier;
  level: "International" | "National" | "University" | "Internal IRIS";
}

export interface ProjectLinks {
  live?: string;
  liveSecondary?: { label: string; url: string };
  github?: string;
  paper?: string;
}

export type ImageFitMode = "cover-top" | "cover-center" | "contain-mat";

export interface Project {
  slug: string;
  title: string;
  shortTitle?: string;
  subtitle: string;
  tier: "flagship" | "archive";
  featuredOrder?: number;
  category: ProjectCategory;
  domains: DomainTag[];
  year: number;
  period: string;
  summary: string;
  problem: string;
  approach: string;
  impact: string[];
  honestBoundary?: string;
  metrics: ProjectMetric[];
  techStack: string[];
  award?: ProjectAwardBadge;
  links: ProjectLinks;
  coverImage?: string;
  imageFit?: ImageFitMode;
  gallery?: ProjectGalleryItem[];
}

export interface EducationItem {
  school: string;
  degree: string;
  location: string;
  period: string;
  highlights: string[];
}

export interface SocialChannel {
  name: string;
  handle: string;
  url: string;
  external: boolean;
}

export interface ProfileData {
  name: string;
  shortName: string;
  roleTitle: string;
  positioningLine: string;
  heroSummary: string;
  bioParagraphs: string[];
  location: string;
  email: string;
  siteUrl: string;
  availability: string;
  expectedGraduation: string;
  gpa: string;
  portraitDark: string;
  portraitLight: string;
  cutoutDark: string;
  cutoutLight: string;
  resumeUrl: string;
  education: EducationItem[];
  channels: SocialChannel[];
}

export type ExperienceTrack = "industry" | "teaching" | "leadership";

export interface ExperienceItem {
  id: string;
  track: ExperienceTrack;
  role: string;
  org: string;
  shortOrg: string;
  period: string;
  current: boolean;
  logo?: string;
  monogram: string;
  points: string[];
  highlightMetric?: string;
}

export interface AwardItem {
  id: string;
  year: number;
  event: string;
  category: string;
  host: string;
  placement: string;
  tier: AwardTier;
  scope: "external" | "internal";
  level: "International" | "National" | "University" | "Internal IRIS";
  projectSlug?: string;
  highlight?: string;
}

export interface CertificationItem {
  title: string;
  issuer: string;
  meta: string;
  note?: string;
}

export interface SkillItem {
  name: string;
  detail?: string;
  metric?: string;
  tier?: "core" | "production" | "applied";
}

export interface SkillGroup {
  id: string;
  title: string;
  description: string;
  countLabel: string;
  summaryMetric: string;
  domainTag?: DomainTag;
  items: SkillItem[];
}
