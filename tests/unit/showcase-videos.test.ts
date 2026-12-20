import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import path from "node:path";
import test from "node:test";

import { DEVELOPER_ITEMS, POLICY_ITEMS } from "../../lib/showcase.ts";

test("demo videos and posters exist for the recorded showcase items", () => {
  const expected = [
    ["plotly-econ-models", POLICY_ITEMS, "/demos/plotly-econ-models.webm"],
    ["progress-rocket", POLICY_ITEMS, "/demos/progress-rocket.webm"],
    ["chicken-and-waffles", POLICY_ITEMS, "/demos/chicken-and-waffles.webm"],
    ["owly-web", DEVELOPER_ITEMS, "/demos/owly-web.webm"],
  ] as const;

  for (const [slug, items, video] of expected) {
    const item = items.find((entry) => entry.slug === slug);
    assert.ok(item, `Missing item: ${slug}`);
    assert.equal(item.video, video);
    assert.ok(item.poster, `${slug} should have a poster`);
    assert.ok(
      existsSync(path.join(process.cwd(), "public", video)),
      `Missing video file: ${video}`,
    );
    assert.ok(
      existsSync(path.join(process.cwd(), "public", item.poster)),
      `Missing poster file: ${item.poster}`,
    );
  }
});
