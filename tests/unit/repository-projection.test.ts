import assert from "node:assert/strict";
import test from "node:test";
import {
  PROJECTED_REPOSITORY_FIELDS,
  projectPublicRepository,
} from "../../scripts/github-sync/repository-projection.mjs";

test("repository projection keeps size and pushed_at for ordering", () => {
  assert.ok(PROJECTED_REPOSITORY_FIELDS.includes("size"));
  assert.ok(PROJECTED_REPOSITORY_FIELDS.includes("pushed_at"));

  const projected = projectPublicRepository({
    id: 1,
    name: "owly-backend",
    full_name: "averyfreeman/owly-backend",
    html_url: "https://github.com/averyfreeman/owly-backend",
    homepage: null,
    description: "Secure personal agent written in Rust",
    language: "Rust",
    topics: ["agent-runtime"],
    stargazers_count: 0,
    forks_count: 0,
    size: 25252,
    pushed_at: "2026-12-13T06:16:17Z",
    updated_at: "2026-12-11T10:44:14Z",
    archived: false,
    fork: false,
    private: false,
  });

  assert.equal(projected?.size, 25252);
  assert.equal(projected?.pushed_at, "2026-12-13T06:16:17Z");
});
