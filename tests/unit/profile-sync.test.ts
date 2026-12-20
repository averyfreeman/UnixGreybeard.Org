import assert from "node:assert/strict";
import test from "node:test";

import { mergeMissingGithubFields } from "../../scripts/github-sync/profile-projection.mjs";

test("mergeMissingGithubFields refreshes numeric stats while preserving manual string overrides", () => {
  const existing = {
    username: "averyfreeman",
    bio: "Custom bio override",
    followers: 6,
    following: 18,
    publicRepositories: 57,
  };
  const projected = {
    username: "averyfreeman",
    bio: "GitHub bio",
    followers: 6,
    following: 22,
    publicRepositories: 121,
  };

  const result = mergeMissingGithubFields(existing, projected);

  assert.equal(result.changed, true);
  assert.equal(result.github.bio, "Custom bio override");
  assert.equal(result.github.following, 22);
  assert.equal(result.github.publicRepositories, 121);
  assert.deepEqual(result.updatedFields, ["publicRepositories", "following"]);
});
