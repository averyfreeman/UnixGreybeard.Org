import assert from "node:assert/strict";
import test from "node:test";
import {
  DEVELOPER_ITEMS,
  OTHER_DETECTED_PLUGIN_REPOS,
  POLICY_ITEMS,
  TERMINAL_UTILITY_ITEMS,
} from "../../lib/showcase.ts";

function findItem(items: typeof POLICY_ITEMS, slug: string) {
  const item = items.find((entry) => entry.slug === slug);
  assert.ok(item, `Missing item: ${slug}`);
  return item;
}

test("policy items stay policy-only and include the required projects", () => {
  assert.ok(POLICY_ITEMS.length > 0);
  for (const item of POLICY_ITEMS) {
    assert.equal(item.category, "policy", `${item.slug} is not policy`);
  }

  const slugs = POLICY_ITEMS.map((item) => item.slug);
  assert.ok(slugs.includes("youtube-video-bibliographer"));
  assert.ok(slugs.includes("airflow-ai-search-pipeline"));

  const articles = findItem(POLICY_ITEMS, "airflow-ai-search-pipeline");
  assert.equal(articles.href, "/articles");
  assert.equal(
    articles.repoUrl,
    "https://github.com/averyfreeman/Airflow-AI_Search-to-Blog-Article-Pipeline",
  );

  const bibliographer = findItem(POLICY_ITEMS, "youtube-video-bibliographer");
  assert.equal(
    bibliographer.href,
    "https://youtube-video-bibliographer.unixgreybeard.org",
  );
  assert.equal(
    bibliographer.repoUrl,
    "https://github.com/averyfreeman/youtube-video-bibliographer",
  );

  for (const item of POLICY_ITEMS) {
    if (item.repoUrl) {
      assert.ok(item.href, `${item.slug} should have a site/example link`);
    }
  }
});

test("developer items order owly by size, then the four harness plugins and governor", () => {
  const slugs = DEVELOPER_ITEMS.map((item) => item.slug);

  assert.deepEqual(slugs.slice(0, 5), [
    "owly-backend",
    "owly-web",
    "owly-desktop",
    "owly-mobile",
    "owly-prompt-engineer",
  ]);

  assert.equal(
    findItem(DEVELOPER_ITEMS, "owly-prompt-engineer").warning,
    "Warning: unstable",
  );

  assert.deepEqual(slugs.slice(5, 9), [
    "spec-bbq",
    "task-runner",
    "spit-roast",
    "linkedin-manager",
  ]);

  for (const slug of slugs.slice(5, 9)) {
    const item = findItem(DEVELOPER_ITEMS, slug);
    for (const harness of ["Hermes", "Pi", "Codex", "Antigravity"]) {
      assert.match(
        item.tagline,
        new RegExp(harness),
        `${slug} should mention ${harness}`,
      );
    }
  }

  assert.equal(slugs[9], "plugin-governor");
  assert.equal(slugs[10], "git-bbq-hermes");
  assert.equal(findItem(DEVELOPER_ITEMS, "git-bbq-hermes").status, "archived");

  const otherSlugs = OTHER_DETECTED_PLUGIN_REPOS.map((repo) =>
    repo.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
  );
  assert.deepEqual(slugs.slice(10), otherSlugs);

  assert.ok(slugs.includes("mail-rag"));
  assert.ok(slugs.includes("slackermail"));
  assert.ok(!slugs.includes("ai-software-architect"));
  assert.ok(!slugs.includes("astra-watch"));
  assert.ok(!slugs.includes("plugin-audit"));
  assert.ok(!slugs.includes("debian-and-centos-sysadmin-skills"));

  const ubuntu = findItem(DEVELOPER_ITEMS, "codex-mcp-for-ubuntu");
  assert.equal(
    ubuntu.repoUrl,
    "https://github.com/averyfreeman/codex-mcp-for-ubuntu",
  );
  assert.match(ubuntu.tagline, /Recommended for environments/);

  const specKit = findItem(DEVELOPER_ITEMS, "spec-kit-codex-plugin");
  assert.match(specKit.tagline, /Forked for use in the spec-bbq project\.$/);
  const mailRag = findItem(DEVELOPER_ITEMS, "mail-rag");
  assert.equal(
    mailRag.tagline,
    "Imports Gmail into a local archive with PostgreSQL search and embeddings. A backend to cleanup and wrangle an overflowing mailbox.",
  );

  assert.ok(!slugs.includes("iproute-rs"));
  assert.ok(!slugs.includes("nu-plugin-net"));
  assert.ok(!slugs.includes("nu-plugin-ipscan"));
});

test("terminal utilities start with ansipath and zpaqr and include network tools", () => {
  const slugs = TERMINAL_UTILITY_ITEMS.map((item) => item.slug);

  assert.equal(slugs[0], "ansipath");
  assert.equal(slugs[1], "zpaqr");
  assert.ok(slugs.includes("iproute-rs"));
  assert.ok(slugs.includes("nu-plugin-net"));
  assert.ok(slugs.includes("nu-plugin-ipscan"));
});
