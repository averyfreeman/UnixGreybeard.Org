import assert from "node:assert/strict";
import test from "node:test";
import { SHOWCASE_ITEMS } from "../../lib/showcase.ts";

function findItem(slug: string) {
  const item = SHOWCASE_ITEMS.find((entry) => entry.slug === slug);
  assert.ok(item, `Missing showcase item: ${slug}`);
  return item;
}

test("showcase items link to production subdomains, blog post, and home", () => {
  assert.equal(
    findItem("plotly-econ-models").href,
    "https://plotly-econ-models.unixgreybeard.org",
  );
  assert.equal(
    findItem("progress-rocket").href,
    "https://progress-rocket.unixgreybeard.org",
  );
  assert.equal(
    findItem("youtube-video-bibliographer").href,
    "https://youtube-video-bibliographer.unixgreybeard.org",
  );
  assert.equal(
    findItem("chicken-and-waffles").href,
    "https://chicken-and-waffles.unixgreybeard.org",
  );
  assert.equal(
    findItem("geospatial-map-of-lobby-funders").href,
    "https://develmonk.com/2024/06/12/graphing-numbers-with-geospatial-boundaries-using-geopandas-and-matplotlib/",
  );
  assert.equal(findItem("unixgreybeard-org").href, "/");
});
