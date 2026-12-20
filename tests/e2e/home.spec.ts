import { expect, test } from "@playwright/test";

test("home page shows the title, developer, policy, terminal, and articles link in order", async ({
  page,
}) => {
  await page.goto("/");

  const title = page.getByRole("heading", {
    name: "Anyone who Demonstrates Persistence is Capable of Magic.",
  });
  const developer = page.getByRole("region", {
    name: "Developer carousel",
  });
  const policy = page.getByRole("region", {
    name: "Policy projects carousel",
  });
  const terminal = page.getByRole("region", {
    name: "Terminal utilities carousel",
  });
  const articlesLink = page.getByRole("link", {
    name: "Open the articles table of contents",
  });

  await expect(
    page.getByText("§ 01 · AI Seeks Cure for Cancer"),
  ).toBeVisible();
  await expect(title).toBeInViewport();
  await expect(developer).toBeVisible();
  await expect(policy).toBeVisible();
  await expect(terminal).toBeVisible();
  await expect(articlesLink.locator("img")).toHaveAttribute(
    "src",
    /coffee-cup-icon/,
  );
  const bounds = await page.evaluate(() => {
    const box = (selector: string) => {
      const element = document.querySelector(selector);
      if (!element) return null;
      const { top, bottom } = element.getBoundingClientRect();
      return { top, bottom };
    };
    return {
      title: box("#hero-title"),
      developer: box("[aria-label='Developer carousel']"),
      policy: box("[aria-label='Policy projects carousel']"),
      terminal: box("[aria-label='Terminal utilities carousel']"),
      articles: box("[aria-label='Open the articles table of contents']"),
    };
  });
  expect(bounds.developer?.top).toBeGreaterThan(bounds.title?.bottom ?? 0);
  expect(bounds.policy?.top).toBeGreaterThan(bounds.developer?.bottom ?? 0);
  expect(bounds.terminal?.top).toBeGreaterThan(bounds.policy?.bottom ?? 0);
  expect(bounds.articles?.top).toBeGreaterThan(bounds.terminal?.bottom ?? 0);

  await expect(
    page.getByRole("complementary", { name: "Profile sidebar" }),
  ).toContainText("アブリーフリーマン");
  await expect(
    page.getByRole("complementary", { name: "Profile sidebar" }),
  ).toContainText("averyfreeman · he/him");

  await expect(
    page.getByRole("heading", {
      name: /AI Infrastructure and Developer Tools/,
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", {
      name: /Public Policy Development Accelerators/,
    }),
  ).toBeVisible();

  await policy.getByRole("button", { name: "Next project" }).first().click();
  await expect(page.getByText(/^Slide 2 of 6/)).toBeVisible();

  await articlesLink.click();
  await expect(page).toHaveURL(/\/articles$/);
  await expect(
    page.getByRole("heading", { name: "Articles", exact: true }),
  ).toBeVisible();
});

test("header navigation lists Developer before Policy", async ({ page }) => {
  await page.goto("/");

  const navLinks = page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link");
  await expect(navLinks).toHaveText([
    "Home",
    "Articles",
    "Developer",
    "Policy",
    "Repos",
    "Archive",
  ]);
});

test("developer page cards link to GitHub repositories", async ({ page }) => {
  await page.goto("/developer");

  await expect(
    page.getByRole("heading", { name: "Developer", exact: true }),
  ).toBeVisible();
  const firstCard = page.locator(".project-card").first();
  await expect(firstCard).toContainText("Owly Backend");
  await expect(firstCard.locator("figure a")).toHaveAttribute(
    "href",
    "https://github.com/averyfreeman/owly-backend",
  );
  await expect(firstCard.getByRole("link", { name: "GitHub ↗" })).toHaveAttribute(
    "href",
    "https://github.com/averyfreeman/owly-backend",
  );
  await expect(page.locator(".project-card")).toHaveCount(15);
});

test("policy page links AI Search Articles to the site and GitHub", async ({
  page,
}) => {
  await page.goto("/policy");

  await expect(
    page.getByRole("heading", {
      name: /Public Policy Development Accelerators/,
    }),
  ).toBeVisible();
  const articlesCard = page
    .locator(".project-card")
    .filter({ hasText: "AI Search Articles" });
  await expect(articlesCard.locator("figure a")).toHaveAttribute(
    "href",
    "/articles",
  );
  await expect(
    articlesCard.getByRole("link", { name: "Open", exact: true }),
  ).toHaveAttribute("href", "/articles");
  await expect(
    articlesCard.getByRole("link", { name: "GitHub ↗" }),
  ).toHaveAttribute(
    "href",
    "https://github.com/averyfreeman/Airflow-AI_Search-to-Blog-Article-Pipeline",
  );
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
  await expect(page).toHaveURL(/\/articles\/tags\//);
  await expect(
    page.getByRole("link", { name: "← Back to all tags" }),
  ).toBeVisible();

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
