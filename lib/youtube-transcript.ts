import {
  YoutubeTranscript,
  YoutubeTranscriptNotAvailableLanguageError,
} from "youtube-transcript";

const MAX_TRANSCRIPT_CHARACTERS = 160_000;

export type TranscriptSegment = {
  text: string;
  offset: number;
  duration: number;
  lang?: string;
};

export type YouTubeTranscript = {
  text: string;
  language: string | null;
  truncated: boolean;
};

function formatTimestamp(offset: number) {
  const totalSeconds = Math.max(0, Math.floor(offset / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return hours > 0
    ? [hours, minutes, seconds]
        .map((part) => String(part).padStart(2, "0"))
        .join(":")
    : [minutes, seconds].map((part) => String(part).padStart(2, "0")).join(":");
}

function transcriptFetch(
  input: Parameters<typeof fetch>[0],
  init?: RequestInit,
) {
  return fetch(input, {
    ...init,
    signal: AbortSignal.timeout(15_000),
  });
}

export async function getYouTubeTranscript(
  videoUrl: string,
): Promise<YouTubeTranscript> {
  let segments: TranscriptSegment[];

  try {
    segments = await YoutubeTranscript.fetchTranscript(videoUrl, {
      lang: "en",
      fetch: transcriptFetch,
    });
  } catch (error) {
    if (!(error instanceof YoutubeTranscriptNotAvailableLanguageError)) {
      throw error;
    }
    segments = await YoutubeTranscript.fetchTranscript(videoUrl, {
      fetch: transcriptFetch,
    });
  }

  const formatted = segments
    .map(
      (segment) => `${formatTimestamp(segment.offset)} ${segment.text.trim()}`,
    )
    .filter((segment) => segment.length > 11)
    .join("\n");

  return {
    text: formatted.slice(0, MAX_TRANSCRIPT_CHARACTERS),
    language: segments[0]?.lang ?? null,
    truncated: formatted.length > MAX_TRANSCRIPT_CHARACTERS,
  };
}
