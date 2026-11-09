import { z } from "zod";

export const referenceCategories = [
  "quote",
  "publication",
  "event",
  "financial_crisis",
  "regulation",
  "executive_statement",
  "other",
] as const;

export const referenceCategorySchema = z.enum(referenceCategories);
export type ReferenceCategory = z.infer<typeof referenceCategorySchema>;

export const granularitySchema = z.enum(["brief", "detailed"]);
export type Granularity = z.infer<typeof granularitySchema>;

export const extractionRequestSchema = z.object({
  videoUrl: z
    .string()
    .trim()
    .url("Enter a valid YouTube URL.")
    .refine((value) => {
      const hostname = new URL(value).hostname.toLowerCase();
      return (
        hostname === "youtu.be" ||
        hostname === "youtube.com" ||
        hostname.endsWith(".youtube.com")
      );
    }, "Only YouTube URLs are supported."),
  granularity: granularitySchema,
  categories: z.array(referenceCategorySchema).min(1),
  includeNotes: z.boolean(),
});

export type ExtractionRequest = z.infer<typeof extractionRequestSchema>;

const timestampPattern = /^(?:\d+:)?\d{1,3}:\d{2}$/;

export const historicalReferenceSchema = z.object({
  title: z.string().min(1),
  category: referenceCategorySchema,
  videoEvidence: z.string().min(1),
  timestamp: z.string().regex(timestampPattern),
  originalSourceUrl: z.string().url().nullable(),
  sourceTitle: z.string().min(1).nullable(),
  confidence: z.enum(["verified", "likely", "uncertain"]),
  notes: z.string().nullable(),
});

export const historicalReferencesSchema = z.object({
  references: z.array(historicalReferenceSchema),
});

export type HistoricalReference = z.infer<typeof historicalReferenceSchema>;
export type HistoricalReferences = z.infer<typeof historicalReferencesSchema>;

export const historicalReferencesResponseSchema = z.object({
  videoUrl: z.string().url(),
  transcriptLanguage: z.string().nullable(),
  transcriptTruncated: z.boolean(),
  references: z.array(historicalReferenceSchema),
});

export const referenceThumbnailRequestSchema = z.object({
  title: z.string().trim().min(1).max(240),
  category: referenceCategorySchema,
  videoEvidence: z.string().trim().min(1).max(1600),
  sourceTitle: z.string().trim().max(240).nullable(),
  notes: z.string().trim().max(1000).nullable(),
});

export const referenceThumbnailResponseSchema = z.object({
  image: z.string().regex(/^data:image\/webp;base64,/),
  model: z.string().min(1),
});

export type HistoricalReferencesResponse = z.infer<
  typeof historicalReferencesResponseSchema
>;

export type ReferenceThumbnailRequest = z.infer<
  typeof referenceThumbnailRequestSchema
>;
