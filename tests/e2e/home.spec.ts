import { expect, test } from "@playwright/test";

test("home page shows the title, showcase, and articles link in order", async ({
  page,
}) => {
  await page.goto("/");

  const title = page.getByRole("heading", {
    name: "Anyone who Demonstrates Persistence is Capable of Magic.",
  });
  const showcase = page.getByRole("region", {
    name: "Project Showcase",
    exact: true,
  });
  const articlesLink = page.getByRole("link", {
    name: "Open the articles table of contents",
  });

  await expect(title).toBeInViewport();
  await expect(showcase).toBeVisible();
  await expect(articlesLink.locator("img")).toHaveAttribute(
    "src",
    /coffee-cup-icon/,
  );
  const titleBottom = await title.evaluate(
    (element) => element.getBoundingClientRect().bottom,
  );
  const showcaseBounds = await showcase.evaluate((element) => {
    const { top, bottom } = element.getBoundingClientRect();
    return { top, bottom };
  });
  const linkTop = await articlesLink.evaluate(
    (element) => element.getBoundingClientRect().top,
  );
  expect(showcaseBounds.top).toBeGreaterThan(titleBottom);
  expect(linkTop).toBeGreaterThan(showcaseBounds.bottom);

  await expect(
    page.getByRole("img", { name: "DJ diploma displayed on a desk" }),
  ).toHaveCount(0);
  await expect(
    showcase.getByRole("img", { name: "UnixGreybeard.Org preview" }),
  ).toHaveAttribute("src", "/dj_diploma.webp");
  await expect(
    page.getByRole("complementary", { name: "Profile sidebar" }),
  ).toContainText("アブリーフリーマン");
  await expect(
    page.getByRole("complementary", { name: "Profile sidebar" }),
  ).toContainText("averyfreeman · he/him");

  await showcase.getByRole("button", { name: "Next project" }).first().click();
  await expect(showcase.getByText(/^Slide 2 of /)).toBeVisible();

  await articlesLink.click();
  await expect(page).toHaveURL(/\/articles$/);
  await expect(
    page.getByRole("heading", { name: "Articles", exact: true }),
  ).toBeVisible();
});

test("theme control switches between Catppuccin Mocha and Frappe", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute(
    "data-theme",
    "catppuccin-mocha",
  );

  await page.getByRole("button", { name: "Toggle color mode" }).click();

  await expect(page.locator("html")).toHaveAttribute(
    "data-theme",
    "catppuccin-frappe",
  );
  expect(await page.evaluate(() => localStorage.getItem("theme-mode"))).toBe(
    "light",
  );
});

test("real frontmatter tags filter articles and article navigation works", async ({
  page,
}) => {
  await page.goto("/articles");

  const tagLinks = page.locator(".tag-cloud-list a");
  expect(await tagLinks.count()).toBeGreaterThan(0);
  await tagLinks.first().click();
  await expect(page).toHaveURL(/\/articles\?tag=/);
  await expect(page.getByRole("link", { name: "Clear filter" })).toBeVisible();

  const firstArticle = page.locator(".article-list-item > a").first();
  await firstArticle.click();
  await expect(page.locator(".prose")).not.toBeEmpty();
  await expect(
    page.getByRole("navigation", { name: "Article navigation" }),
  ).toBeVisible();
});

test("projects load five pinned non-fork MDX profiles", async ({ page }) => {
  await page.goto("/projects");

  await expect(page.locator(".project-grid .project-card")).toHaveCount(5);
  await expect(
    page.getByLabel("Geospatial Map of Lobby Funders README preview"),
  ).toContainText("Charting lobby money in WA from outside state");
  await page.locator(".project-grid .card-title a").first().click();
  await expect(
    page
      .locator(".project-readme-content")
      .filter({ hasText: "Charting lobby money in WA from outside state" })
      .first(),
  ).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Expanded project README carousel" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Next project" }),
  ).toBeEnabled();
  await expect(
    page.getByRole("link", { name: /View repository on GitHub/ }).first(),
  ).toBeVisible();
});

test("mobile carousel supports controls, an index dialog, and touch scrolling", async ({
  page,
}) => {
  await page.setViewportSize({ width: 800, height: 900 });
  await page.goto("/projects");

  const carousel = page.locator(".content-carousel");
  await expect(carousel).toBeVisible();
  await expect(page.getByRole("button", { name: "Next slide" })).toBeEnabled();

  const interactionStyles = await carousel.evaluate((element) => {
    const styles = getComputedStyle(element);
    return {
      overflowX: styles.overflowX,
      scrollSnapType: styles.scrollSnapType,
      touchAction: styles.touchAction,
    };
  });
  expect(["auto", "scroll"]).toContain(interactionStyles.overflowX);
  expect(interactionStyles.scrollSnapType).toContain("mandatory");
  expect(interactionStyles.touchAction).toContain("pan-x");

  await page.getByRole("button", { name: "Next slide" }).click();
  await expect(
    page.getByRole("button", { name: "Open slide index" }),
  ).toHaveText("2 / 5");
  await page.getByRole("button", { name: "Open slide index" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("dialog").locator("li")).toHaveCount(5);
});

for (const width of [1024, 800, 640, 400, 320]) {
  test(
    "home layout has no horizontal overflow at " + width + "px",
    async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");

      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <=
            document.documentElement.clientWidth,
        ),
      ).toBe(true);
      await expect(
        page.getByRole("navigation", { name: "Main navigation" }),
      ).toBeVisible();
    },
  );
}
