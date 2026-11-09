import { generateImage } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createOpenAI } from "@ai-sdk/openai";
import sharp from "sharp";

import {
  referenceThumbnailRequestSchema,
  referenceThumbnailResponseSchema,
} from "@/lib/historical-references";

export const maxDuration = 90;

const MAX_WIDTH = 1024;
const MAX_HEIGHT = 768;

function getOpenAiApiKey() {
  return process.env.OPENAI_API_KEY ?? process.env.OPENAPI_API_KEY;
}

function getGeminiApiKey() {
  return process.env.GOOGLE_GENERATIVE_AI_API_KEY ?? process.env.GEMINI_API_KEY;
}

function jsonError(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Request body must be valid JSON.", 400);
  }

  const parsed = referenceThumbnailRequestSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message ?? "Invalid thumbnail request.",
      400,
    );
  }

  const geminiApiKey = getGeminiApiKey();
  const openAiApiKey = getOpenAiApiKey();
  if (!geminiApiKey && !openAiApiKey) {
    return jsonError(
      "The image generation service is not configured yet.",
      503,
    );
  }

  const configuredModel = process.env.REFERENCE_IMAGE_MODEL?.trim();
  const useGemini = Boolean(geminiApiKey);
  const imageModel =
    configuredModel &&
    (useGemini
      ? configuredModel.startsWith("gemini-")
      : configuredModel.startsWith("gpt-"))
      ? configuredModel
      : useGemini
        ? "gemini-3.1-flash-image"
        : "gpt-image-1";
  const reference = parsed.data;
  const prompt = [
    "Create a historically grounded editorial illustration for a bibliography entry.",
    "Use a documentary museum-exhibit style with period-appropriate objects, architecture, symbols, or landscapes.",
    "Do not depict an exact living person, do not invent a recognizable portrait, and do not include readable words, labels, logos, or watermarks.",
    "Favor a clear single subject with restrained colors and a cinematic 4:3 landscape composition.",
    `Reference title: ${reference.title}`,
    `Reference category: ${reference.category}`,
    `Evidence from the video: ${reference.videoEvidence}`,
    reference.sourceTitle ? `Source: ${reference.sourceTitle}` : "",
    reference.notes ? `Bibliographer note: ${reference.notes}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const { image } = useGemini
      ? await generateImage({
          model: createGoogleGenerativeAI({ apiKey: geminiApiKey! }).image(
            imageModel,
          ),
          prompt,
          aspectRatio: "4:3",
          maxRetries: 1,
        })
      : await generateImage({
          model: createOpenAI({ apiKey: openAiApiKey! }).image(imageModel),
          prompt,
          size: "1536x1024",
          providerOptions: {
            openai: { quality: "low" },
          },
          maxRetries: 1,
        });

    const thumbnail = await sharp(image.uint8Array)
      .resize({
        width: MAX_WIDTH,
        height: MAX_HEIGHT,
        fit: "cover",
        position: "attention",
      })
      .webp({ quality: 82 })
      .toBuffer();

    const response = {
      image: `data:image/webp;base64,${thumbnail.toString("base64")}`,
      model: `${useGemini ? "google" : "openai"}/${imageModel}`,
    };

    return Response.json(referenceThumbnailResponseSchema.parse(response));
  } catch (error) {
    console.error("Reference thumbnail generation failed", error);
    return jsonError(
      "The historical thumbnail could not be generated. Try again later.",
      502,
    );
  }
}
