import fs from "node:fs/promises";
import path from "node:path";

const ARTICLE_ROOT = path.resolve(process.cwd(), "content/articles");

const CONTENT_TYPES: Record<string, string> = {
  ".avif": "image/avif",
  ".csv": "text/csv; charset=utf-8",
  ".gif": "image/gif",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".json": "application/json; charset=utf-8",
  ".mp3": "audio/mpeg",
  ".mp4": "video/mp4",
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webm": "video/webm",
  ".webp": "image/webp",
};

type AssetRouteProps = {
  params: Promise<{ path: string[] }>;
};

/** Handles the `GET` operation. */
export async function GET(_request: Request, { params }: AssetRouteProps) {
  const segments = (await params).path;
  const candidate = path.resolve(ARTICLE_ROOT, ...segments);
  const insideArticleRoot = candidate.startsWith(ARTICLE_ROOT + path.sep);

  if (!insideArticleRoot) return new Response("Not found", { status: 404 });

  try {
    const [contents, stat] = await Promise.all([
      fs.readFile(candidate),
      fs.stat(candidate),
    ]);

    if (!stat.isFile()) return new Response("Not found", { status: 404 });

    const contentType =
      CONTENT_TYPES[path.extname(candidate).toLowerCase()] ??
      "application/octet-stream";

    return new Response(contents, {
      headers: {
        "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
        "Content-Type": contentType,
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
