import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ProjectDetailsCarousel } from "@/components/project-details-carousel";
import {
  getProject,
  getProjectBySegments,
  getProjectSlugs,
  getAllProjects,
} from "@/lib/projects";

type ProjectPageProps = {
  params: Promise<{ slug: string[] }>;
};

/** Handles the `generateStaticParams` operation. */
export function generateStaticParams() {
  return getProjectSlugs().map((slug) => ({ slug: slug.split("/") }));
}

/** Handles the `generateMetadata` operation. */
export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const project = getProjectBySegments((await params).slug);

  if (!project) return { title: "Project not found" };

  return {
    title: project.title + " | UnixGreybeard Dot Org",
    description: project.description,
  };
}

/** Handles the `ProjectPage` operation. */
export default async function ProjectPage({ params }: ProjectPageProps) {
  const project = getProjectBySegments((await params).slug);
  if (!project) notFound();

  const projectItems = getAllProjects()
    .map((summary) => summary.slug)
    .map((slug) => getProject(slug))
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .map((item) => ({
      slug: item.slug,
      title: item.title,
      description: item.description,
      language: item.language,
      stars: item.stars,
      forks: item.forks,
      topics: item.topics,
      url: item.url,
      readmeBaseUrl: item.readmeBaseUrl,
      content: item.content,
    }));

  return (
    <div className="content-panel">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <ul>
          <li>
            <Link href="/">Home</Link>
          </li>
          <li>
            <Link href="/projects">Projects</Link>
          </li>
          <li>{project.title}</li>
        </ul>
      </nav>

      <ProjectDetailsCarousel
        items={projectItems}
        initialSlug={project.slug}
      />
    </div>
  );
}
