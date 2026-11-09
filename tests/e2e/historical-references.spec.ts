import { expect, test } from "@playwright/test";

test("historical references page exposes the extractor controls", async ({
  page,
}) => {
  await page.goto("/historical-references");

  await expect(
    page.getByRole("heading", {
      name: "Find the references hiding in the conversation.",
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Video Bibliographer" }),
  ).toHaveClass(/active/);
  await expect(page.getByLabel("YouTube URL")).toBeVisible();
  await expect(page.getByRole("radio", { name: "Compact list" })).toBeVisible();
  await expect(
    page.getByRole("radio", { name: "Detailed notes" }),
  ).toBeChecked();
  await expect(
    page.getByRole("button", { name: "Find references" }),
  ).toBeVisible();
});

test("renders generated historical thumbnails beside references", async ({
  page,
}) => {
  await page.route("**/api/historical-references", async (route) => {
    await route.fulfill({
      json: {
        videoUrl: "https://www.youtube.com/watch?v=example",
        transcriptLanguage: "en",
        transcriptTruncated: false,
        references: [
          {
            title: "The Federalist Papers",
            category: "publication",
            videoEvidence: "The speaker discusses the Federalist Papers.",
            timestamp: "0:42",
            originalSourceUrl: "https://example.com/federalist-papers",
            sourceTitle: "Library of Congress",
            confidence: "verified",
            notes: "A primary source collection.",
          },
        ],
      },
    });
  });
  await page.route("**/api/reference-thumbnail", async (route) => {
    await route.fulfill({
      json: {
        image: "data:image/webp;base64,thumbnail",
        model: "google/gemini-3.1-flash-image",
      },
    });
  });

  await page.goto("/historical-references");
  await page
    .getByLabel("YouTube URL")
    .fill("https://www.youtube.com/watch?v=example");
  await page.getByRole("button", { name: "Find references" }).click();

  await expect(
    page.getByRole("heading", { name: "1 reference" }),
  ).toBeVisible();
  await expect(
    page.getByAltText("Historical illustration for The Federalist Papers"),
  ).toBeVisible();
});
