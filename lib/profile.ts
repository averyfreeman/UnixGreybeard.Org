import fs from "node:fs";
import path from "node:path";

export interface ProfileStats {
  followers: number;
  following: number;
  publicRepositories: number;
}

const DEFAULT_STATS: ProfileStats = {
  followers: 6,
  following: 22,
  publicRepositories: 121,
};

function parseNumericField(raw: string, key: string, fallback: number): number {
  const match = raw.match(new RegExp(`^\\s*${key}:\\s*(\\d+)`, "m"));
  if (!match) return fallback;
  const parsed = Number.parseInt(match[1], 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function getProfileStats(): ProfileStats {
  const attributesPath = path.join(
    process.cwd(),
    "data",
    "user-attributes.yaml",
  );
  if (!fs.existsSync(attributesPath)) return DEFAULT_STATS;

  try {
    const raw = fs.readFileSync(attributesPath, "utf8");
    return {
      followers: parseNumericField(raw, "followers", DEFAULT_STATS.followers),
      following: parseNumericField(raw, "following", DEFAULT_STATS.following),
      publicRepositories: parseNumericField(
        raw,
        "publicRepositories",
        DEFAULT_STATS.publicRepositories,
      ),
    };
  } catch {
    return DEFAULT_STATS;
  }
}
