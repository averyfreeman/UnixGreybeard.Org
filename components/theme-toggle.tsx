"use client";

type ThemeMode = "dark" | "light";

const THEME_BY_MODE: Record<ThemeMode, string> = {
  dark: "catppuccin-mocha",
  light: "catppuccin-frappe",
};

/** Handles the `ThemeToggle` operation. */
export function ThemeToggle() {
  function toggleMode() {
    const mode: ThemeMode =
      document.documentElement.dataset.theme === THEME_BY_MODE.light
        ? "light"
        : "dark";
    const nextMode: ThemeMode = mode === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = THEME_BY_MODE[nextMode];

    try {
      window.localStorage.setItem("theme-mode", nextMode);
    } catch {
      // Private browsing and hardened browser settings can disable storage.
    }

    window.dispatchEvent(new CustomEvent("themechange", { detail: nextMode }));
  }

  return (
    <button
      type="button"
      className="btn btn-sm theme-toggle"
      data-theme-toggle="true"
      aria-label="Toggle color mode"
      title="Toggle color mode"
      onClick={toggleMode}
    >
      <span className="theme-toggle-icon theme-toggle-sun" aria-hidden="true">
        ☀
      </span>
      <span className="theme-toggle-icon theme-toggle-moon" aria-hidden="true">
        ◐
      </span>
      <span className="theme-toggle-label">Mode</span>
    </button>
  );
}
