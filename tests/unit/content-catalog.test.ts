import assert from "node:assert/strict";
import test from "node:test";

import {
  createContentCatalog,
  createMemoryAdapter,
  isSafeContentSlug,
  parseMarkdownDocument,
  slugifyTag,
  toIsoDateString,
  type ContentSourceAdapter,
} from "../../lib/content-catalog.ts";

test("slugifyTag normalizes display names into URL-safe slugs", () => {
  assert.equal(slugifyTag("Software Development"), "software-development");
  assert.equal(slugifyTag("  AI & Systems / Linux  "), "ai-systems-linux");
});

test("isSafeContentSlug rejects traversal and excluded paths", () => {
  assert.equal(isSafeContentSlug("../secret"), false);
  assert.equal(isSafeContentSlug("foo/../bar"), false);
  assert.equal(isSafeContentSlug("ok/nested/slug"), true);
  assert.equal(
    isSafeContentSlug("_article_pipeline/temp", {
      excludedDirectories: new Set(["_article_pipeline"]),
    }),
    false,
  );
});

test("parseMarkdownDocument normalizes capitalized YAML keys", () => {
  const raw = `---
Title: "TV Models for Computer Usage"
Date: "2026-07-04_15_00"
Tags:
  - Sports and Entertainment
---
Body.`;
  const doc = parseMarkdownDocument(raw);
  assert.equal(doc.data.title, "TV Models for Computer Usage");
  assert.equal(doc.data.date, "2026-07-04_15_00");
  assert.deepEqual(doc.data.tags, ["Sports and Entertainment"]);
});

test("parseMarkdownDocument falls back gracefully on unescaped colons in YAML", () => {
  const raw = `---
title: How to fix: unescaped colons in titles
date: 2026-05-01
tags:
  - Software Development
  - Linux
---
# Heading

Body text.`;

  const doc = parseMarkdownDocument(raw);
  assert.equal(doc.data.title, "How to fix: unescaped colons in titles");
  assert.deepEqual(doc.data.tags, ["Software Development", "Linux"]);
  assert.match(doc.content, /Body text\./);
});

test("createContentCatalog memoizes reads across summaries, tags, and neighbors", () => {
  const baseAdapter = createMemoryAdapter({
    "topic/a": `---\ntitle: Alpha\ndate: 2026-01-01\ntags: [Software Development]\n---\nAlpha body`,
    "topic/b": `---\ntitle: Beta\ndate: 2026-02-01\ntags: [Software Development, Linux]\n---\nBeta body`,
  });

  let readCalls = 0;
  let listCalls = 0;
  const countingAdapter: ContentSourceAdapter = {
    listSlugs() {
      listCalls += 1;
      return baseAdapter.listSlugs();
    },
    readRaw(slug) {
      readCalls += 1;
      return baseAdapter.readRaw(slug);
    },
  };

  type Item = { slug: string; title: string; date: string; tags: string[]; content: string };
  type Summary = Omit<Item, "content">;

  const catalog = createContentCatalog<Item, Summary>({
    adapter: countingAdapter,
    parse(slug, { data, content }) {
      return {
        slug,
        title: String(data.title ?? slug),
        date: toIsoDateString(data.date),
        tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
        content: content.trim(),
      };
    },
    toSummary({ slug, title, date, tags }) {
      return { slug, title, date, tags };
    },
    compare: (a, b) => b.date.localeCompare(a.date),
    getTags: (s) => s.tags,
  });

  const summaries = catalog.listSummaries();
  assert.equal(summaries.length, 2);
  assert.equal(summaries[0].slug, "topic/b");

  const tags = catalog.getTags();
  assert.equal(tags[0].slug, "software-development");
  assert.equal(tags[0].count, 2);

  const section = catalog.getTagSection("software-development");
  assert.equal(section?.items.length, 2);

  const neighbors = catalog.getNeighbors("topic/b", "descending");
  assert.equal(neighbors.previous?.slug, "topic/a");
  assert.equal(neighbors.next, null);

  // Proves memoization: only 1 list call and 2 readRaw calls total across all 4 operations.
  assert.equal(listCalls, 1);
  assert.equal(readCalls, 2);
});
