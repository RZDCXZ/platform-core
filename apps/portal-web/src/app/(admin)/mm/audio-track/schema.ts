import { z } from "zod";

export const searchAudioTrackSchema = z.object({
  title_like: z.string().optional(),
  artist_like: z.string().optional(),
  tags: z.string().optional(),
  updateAt: z
    .object({
      start: z.date().optional().nullable(),
      end: z.date().optional().nullable(),
    })
    .optional(),
});

export type SearchAudioTrackSchemaType = z.infer<typeof searchAudioTrackSchema>;

export const updateAudioTrackSchema = z.object({
  tags: z.array(z.string()).optional(),
});

export type UpdateAudioTrackSchemaType = z.infer<typeof updateAudioTrackSchema>;
