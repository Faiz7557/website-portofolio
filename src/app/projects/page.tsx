import type { Metadata } from "next";
import ProjectsClient from "@/components/projects/ProjectsClient";

export const metadata: Metadata = {
  title: "Projects & Systems",
  description:
    "Flagship AI systems, industrial ML & GeoAI projects, national data competition winners, teaching labs, and academic capstones by Faiz Iqbal Itishom.",
};

export default function ProjectsPage() {
  return <ProjectsClient />;
}
