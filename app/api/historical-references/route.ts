import { generateText, Output } from "ai";
import { createOpenAI } from "@ai-sdk/openai";

import {
  extractionRequestSchema,
  historicalReferencesSchema,
} from "@/lib/historical-references";
import { getYouTubeTranscript } from "@/lib/youtube-transcript";

export const maxDuration = 90;

function getOpenAiApiKey() {
  return process.env.OPENAI_API_KEY ?? process.env.OPENAPI_API_KEY;
}

function jsonError(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

function errorMessage(error: unknown) {
  if (!(error instanceof Error))
    return "The transcript could not be retrieved.";

  if (error.name === "TimeoutError") {
    return "YouTube took too long to provide captions. Try again or use a shorter video.";
  }

  if (
    /no transcripts|transcript is disabled|not available/i.test(error.message)
  ) {
    return "This video does not have captions available to the server.";
  }

  if (/too many requests|captcha/i.test(error.message)) {
    return "YouTube temporarily limited caption retrieval. Please try again later.";
  }

  return "The transcript could not be retrieved. Confirm the video is public and has captions.";
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Request body must be valid JSON.", 400);
  }

  const parsedRequest = extractionRequestSchema.safeParse(body);
  if (!parsedRequest.success) {
    return jsonError(
      parsedRequest.error.issues[0]?.message ?? "Invalid request.",
      400,
    );
  }

  const openAiApiKey = getOpenAiApiKey();
  if (!openAiApiKey) {
    return jsonError(
      "The historical reference service is not configured yet.",
      503,
    );
  }

  const input = parsedRequest.data;
  const openai = createOpenAI({ apiKey: openAiApiKey });
  const textModel = process.env.REFERENCE_TEXT_MODEL?.trim() || "gpt-5.5";

  let transcript;
  try {
    transcript = await getYouTubeTranscript(input.videoUrl);
  } catch (error) {
    return jsonError(errorMessage(error), 422);
  }

  if (!transcript.text) {
    return jsonError(
      "No usable spoken captions were found for this video.",
      422,
    );
  }

  try {
    const { output } = await generateText({
      model: openai.responses(textModel),
      instructions: `You are a meticulous historical bibliographer. Work only from the supplied transcript and sources found through web search.

Evidence rules:
- Use transcript lines as evidence for what was said and for timestamps.
- Treat paraphrases as paraphrases; never turn them into exact quotations.
- Search for authoritative primary sources, official archives, publishers, government sites, or reputable institutional sources.
- Never invent citations, URLs, dates, wording, or timestamps. Use null for an unverified source URL and mark confidence as uncertain.
- Deduplicate repeated references and sort the final list by timestamp.
- Return only the requested structured object.

Requested categories: ${input.categories.join(", ")}
Output mode: ${input.granularity}
Include notes: ${input.includeNotes ? "yes" : "no"}`,
      tools: {
        web_search: openai.tools.webSearch({
          externalWebAccess: true,
          searchContextSize: "high",
        }),
      },
      output: Output.object({ schema: historicalReferencesSchema }),
      prompt: `Analyze this YouTube transcript. Find as many supported historical, literary, financial, regulatory, and executive references as possible.

Transcript:
${transcript.text}`,
    });

    if (!output) {
      return jsonError("The model did not return a structured result.", 502);
    }

    return Response.json({
      videoUrl: input.videoUrl,
      transcriptLanguage: transcript.language,
      transcriptTruncated: transcript.truncated,
      references: output.references,
    });
  } catch (error) {
    console.error("Historical reference generation failed", {
      name: error instanceof Error ? error.name : "UnknownError",
      message: error instanceof Error ? error.message : "Unknown error",
    });
    if (
      error instanceof Error &&
      /rate limit|quota|too many requests/i.test(error.message)
    ) {
      return jsonError(
        "The research provider is rate-limited. Please try again later.",
        429,
      );
    }
    return jsonError(
      "The research provider could not complete this analysis.",
      502,
    );
  }
}
