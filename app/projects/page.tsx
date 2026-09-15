import type { Metadata } from "next";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { ContentCarousel } from "@/components/content-carousel";
import {
  getAllProjects,
  resolveProjectReadmeUrl,
} from "@/lib/projects";

/** Shared `metadata` configuration or API value. */
export const metadata: Metadata = {
  title: "Projects | UnixGreybeard Dot Org",
  description: "Five pinned, non-fork GitHub projects from Avery Freeman.",
};

/** Handles the `ProjectsPage` operation. */
export default function ProjectsPage() {
  const projects = getAllProjects();
  const carouselProjects = projects.map((project) => ({
    slug: project.slug,
    title: project.title,
    description: project.description,
    tags: project.topics,
    type: "project" as const,
    url: "/projects/" + project.slug,
  }));

  return (
    <div className="content-panel">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <ul>
          <li>
            <Link href="/">Home</Link>
          </li>
          <li>Projects</li>
        </ul>
      </nav>

      <section aria-labelledby="projects-title">
        <h1 id="projects-title" className="mb-4 text-balance">
          Projects
        </h1>
        <p className="text-base-content/70 mb-6">
          Five pinned repositories that are not forks. Each profile is loaded
          from a Markdown or MDX file in the top-level projects directory.
        </p>

        <ContentCarousel
          items={carouselProjects}
          title="Pinned projects"
          ariaLabel="Pinned projects carousel"
        />

        <div className="project-grid">
          {projects.map((project) => (
            <article key={project.slug} className="card project-card">
              <div className="card-body">
                <div className="project-card-meta">
                  <span className="badge badge-outline">
                    {project.language || "Repository"}
                  </span>
                  <span>
                    ★ {project.stars} · Forks {project.forks}
                  </span>
                </div>
                <h2 className="card-title">
                  <Link href={"/projects/" + project.slug}>
                    {project.title}
                  </Link>
                </h2>
                <p className="text-base-content/75">{project.description}</p>
                <div
                  className="project-readme-preview prose"
                  aria-label={`${project.title} README preview`}
                >
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    urlTransform={(url) =>
                      resolveProjectReadmeUrl(url, project.readmeBaseUrl)
                    }
                  >
                    {project.readmePreview}
                  </ReactMarkdown>
                </div>
                <div className="flex flex-wrap gap-2">
                  {project.topics.map((topic) => (
                    <span key={topic} className="badge badge-sm badge-ghost">
                      {topic}
                    </span>
                  ))}
                </div>
                <div className="card-actions mt-auto justify-between pt-3">
                  <Link
                    href={"/projects/" + project.slug}
                    className="btn btn-sm"
                  >
                    Read profile
                  </Link>
                  <a
                    href={project.url}
                    className="btn btn-ghost btn-sm"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    GitHub ↗
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
