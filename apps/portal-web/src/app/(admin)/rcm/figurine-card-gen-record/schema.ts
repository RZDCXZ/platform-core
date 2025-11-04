import { z } from "zod";

export const searchFigurineCardGenRecordSchema = z.object({
  characterId: z.string().optional(),
  description_like: z.string().optional(),
  createAt: z
    .object({
      start: z.date().optional().nullable(),
      end: z.date().optional().nullable(),
    })
    .optional(),
  updateAt: z
    .object({
      start: z.date().optional().nullable(),
      end: z.date().optional().nullable(),
    })
    .optional(),
});

export type SearchFigurineCardGenRecordSchemaType = z.infer<
  typeof searchFigurineCardGenRecordSchema
>;
