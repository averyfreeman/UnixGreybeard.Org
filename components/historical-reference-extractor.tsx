"use client";

import Image from "next/image";
import { FormEvent, useState } from "react";
import { useEffect } from "react";

import {
  historicalReferencesResponseSchema,
  referenceThumbnailResponseSchema,
  referenceCategories,
  type Granularity,
  type ReferenceCategory,
} from "@/lib/historical-references";
import { Reveal } from "@/components/reveal";

const categoryLabels: Record<ReferenceCategory, string> = {
  quote: "Quotes",
  publication: "Books and publications",
  event: "Historical events",
  financial_crisis: "Financial history",
  regulation: "Regulation and accounting",
  executive_statement: "Executive statements",
  other: "Other references",
};

const defaultCategories: ReferenceCategory[] = [
  "quote",
  "publication",
  "event",
  "financial_crisis",
  "regulation",
  "executive_statement",
];

export function HistoricalReferenceExtractor() {
  const [videoUrl, setVideoUrl] = useState("");
  const [granularity, setGranularity] = useState<Granularity>("detailed");
  const [categories, setCategories] =
    useState<ReferenceCategory[]>(defaultCategories);
  const [includeNotes, setIncludeNotes] = useState(true);
  const [result, setResult] = useState<ReturnType<
    typeof historicalReferencesResponseSchema.parse
  > | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [thumbnailStates, setThumbnailStates] = useState<
    Record<string, { status: "loading" | "ready" | "error"; image?: string }>
  >({});

  function referenceKey(timestamp: string, title: string, index: number) {
    return `${timestamp}-${index}-${title}`;
  }

  useEffect(() => {
    if (!result) return;

    const controller = new AbortController();
    let cancelled = false;
    const references = result.references;

    async function loadThumbnails() {
      let nextIndex = 0;
      async function worker() {
        while (nextIndex < references.length) {
          const index = nextIndex;
          nextIndex += 1;
          const reference = references[index];
          const key = referenceKey(reference.timestamp, reference.title, index);

          try {
            const response = await fetch("/api/reference-thumbnail", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                title: reference.title,
                category: reference.category,
                videoEvidence: reference.videoEvidence,
                sourceTitle: reference.sourceTitle,
                notes: reference.notes,
              }),
              signal: controller.signal,
            });
            const payload: unknown = await response.json();
            const parsed = referenceThumbnailResponseSchema.safeParse(payload);
            if (!response.ok || !parsed.success)
              throw new Error("Thumbnail request failed");
            if (!cancelled) {
              setThumbnailStates((current) => ({
                ...current,
                [key]: { status: "ready", image: parsed.data.image },
              }));
            }
          } catch {
            if (!cancelled) {
              setThumbnailStates((current) => ({
                ...current,
                [key]: { status: "error" },
              }));
            }
          }
        }
      }

      await Promise.all(
        Array.from({ length: Math.min(2, references.length) }, () => worker()),
      );
    }

    void loadThumbnails();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [result]);

  function toggleCategory(category: ReferenceCategory) {
    setCategories((current) =>
      current.includes(category)
        ? current.filter((item) => item !== category)
        : [...current, category],
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setResult(null);
    setIsLoading(true);

    try {
      const response = await fetch("/api/historical-references", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          videoUrl,
          granularity,
          categories,
          includeNotes,
        }),
      });
      const payload: unknown = await response.json();

      if (!response.ok) {
        const message =
          typeof payload === "object" && payload !== null && "error" in payload
            ? payload.error
            : null;
        throw new Error(
          typeof message === "string" ? message : "The request failed.",
        );
      }

      const parsed = historicalReferencesResponseSchema.safeParse(payload);
      if (!parsed.success)
        throw new Error("The server returned an invalid result.");
      setThumbnailStates(
        Object.fromEntries(
          parsed.data.references.map((reference, index) => [
            referenceKey(reference.timestamp, reference.title, index),
            { status: "loading" as const },
          ]),
        ),
      );
      setResult(parsed.data);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "The request failed. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <Reveal parallax={10}>
        <form
          className="card border border-base-300 bg-base-200/60"
          onSubmit={handleSubmit}
        >
          <div className="card-body gap-6">
            <div>
              <p className="mb-2 font-mono text-xs uppercase tracking-[0.2em] text-primary">
                Input
              </p>
              <h2 className="card-title text-2xl">
                Point it at a conversation
              </h2>
              <p className="mt-2 text-base-content/70">
                Public captions are fetched on the server, then checked against
                authoritative sources.
              </p>
            </div>

            <label className="fieldset">
              <span className="fieldset-legend">YouTube URL</span>
              <input
                className="input input-bordered w-full"
                type="url"
                required
                value={videoUrl}
                onChange={(event) => setVideoUrl(event.currentTarget.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                aria-describedby="video-url-help"
              />
              <span id="video-url-help" className="fieldset-label">
                The video must be public and have captions.
              </span>
            </label>

            <fieldset className="fieldset">
              <legend className="fieldset-legend">Output detail</legend>
              <div className="flex flex-wrap gap-4">
                {(["brief", "detailed"] as const).map((option) => (
                  <label key={option} className="label cursor-pointer gap-2">
                    <input
                      className="radio"
                      type="radio"
                      name="granularity"
                      value={option}
                      checked={granularity === option}
                      onChange={() => setGranularity(option)}
                    />
                    <span>
                      {option === "brief" ? "Compact list" : "Detailed notes"}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="fieldset">
              <legend className="fieldset-legend">Reference types</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {referenceCategories.map((category) => (
                  <label
                    key={category}
                    className="label cursor-pointer justify-start gap-3"
                  >
                    <input
                      className="checkbox"
                      type="checkbox"
                      checked={categories.includes(category)}
                      onChange={() => toggleCategory(category)}
                    />
                    <span>{categoryLabels[category]}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <label className="label cursor-pointer justify-start gap-3">
              <input
                className="checkbox"
                type="checkbox"
                checked={includeNotes}
                onChange={(event) =>
                  setIncludeNotes(event.currentTarget.checked)
                }
              />
              <span>Include concise bibliographer notes</span>
            </label>

            <div className="card-actions items-center justify-between gap-4">
              <p className="text-sm text-base-content/60">
                Results are research assistance, not final source verification.
              </p>
              <button
                className="btn"
                type="submit"
                disabled={isLoading || categories.length === 0}
              >
                {isLoading ? "Researching…" : "Find references"}
              </button>
            </div>

            {error ? (
              <div className="alert alert-error" role="alert">
                <span>{error}</span>
              </div>
            ) : null}
          </div>
        </form>
      </Reveal>

      {result ? (
        <section aria-labelledby="historical-reference-results">
          <Reveal>
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="mb-2 font-mono text-xs uppercase tracking-[0.2em] text-primary">
                  Results
                </p>
                <h2 id="historical-reference-results" className="text-3xl">
                  {result.references.length} reference
                  {result.references.length === 1 ? "" : "s"}
                </h2>
              </div>
              <p className="font-mono text-xs text-base-content/60">
                Captions: {result.transcriptLanguage ?? "unspecified"}
              </p>
            </div>
          </Reveal>

          {result.transcriptTruncated ? (
            <Reveal className="mb-4">
              <div className="alert alert-warning" role="status">
                The transcript was long, so the analysis used its first section.
              </div>
            </Reveal>
          ) : null}

          {result.references.length > 0 ? (
            <div className="grid gap-4">
              {result.references.map((reference, index) =>
                (() => {
                  const key = referenceKey(
                    reference.timestamp,
                    reference.title,
                    index,
                  );
                  const thumbnail = thumbnailStates[key];
                  return (
                    <Reveal key={key} delay={index * 45} parallax={6}>
                      <article className="card border border-base-300 bg-base-200/40">
                        <div className="card-body gap-3">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <code className="rounded-selector bg-base-300 px-2 py-1">
                              {reference.timestamp}
                            </code>
                            <span className="badge badge-outline">
                              {categoryLabels[reference.category]}
                            </span>
                            <span className="text-base-content/60">
                              {reference.confidence}
                            </span>
                          </div>
                          <div className="flex items-start justify-between gap-4">
                            <h3 className="card-title text-xl">
                              {reference.title}
                            </h3>
                            <div
                              className="w-40 max-w-[320px] shrink-0 overflow-hidden rounded-box border border-base-300 bg-base-300/40 sm:w-48"
                              aria-busy={thumbnail?.status === "loading"}
                              aria-label={`Historical thumbnail for ${reference.title}`}
                            >
                              {thumbnail?.status === "ready" &&
                              thumbnail.image ? (
                                <Image
                                  src={thumbnail.image}
                                  alt={`Historical illustration for ${reference.title}`}
                                  width={160}
                                  height={120}
                                  unoptimized
                                  className="aspect-[4/3] h-auto w-full object-cover"
                                />
                              ) : (
                                <div className="flex aspect-[4/3] items-center justify-center p-3 text-center font-mono text-[0.65rem] uppercase tracking-[0.12em] text-base-content/50">
                                  {thumbnail?.status === "error"
                                    ? "Thumbnail unavailable"
                                    : "Generating image"}
                                </div>
                              )}
                            </div>
                          </div>
                          <blockquote className="border-s-2 border-primary/60 ps-4 text-base-content/80">
                            {reference.videoEvidence}
                          </blockquote>
                          {reference.sourceTitle ? (
                            <p className="text-sm text-base-content/70">
                              Source: {reference.sourceTitle}
                            </p>
                          ) : null}
                          {reference.notes ? (
                            <p className="text-sm text-base-content/70">
                              {reference.notes}
                            </p>
                          ) : null}
                          {reference.originalSourceUrl ? (
                            <div className="card-actions pt-2">
                              <a
                                className="link link-primary text-sm"
                                href={reference.originalSourceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                Open original source ↗
                              </a>
                            </div>
                          ) : (
                            <p className="text-xs text-warning">
                              No source link was verified.
                            </p>
                          )}
                        </div>
                      </article>
                    </Reveal>
                  );
                })(),
              )}
            </div>
          ) : (
            <Reveal>
              <div className="alert" role="status">
                No supported references were found in the available transcript.
              </div>
            </Reveal>
          )}
        </section>
      ) : null}
    </div>
  );
}
