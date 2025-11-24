import { z } from "zod";

export const searchAlbumSchema = z.object({
  title_like: z.string().optional(),
});

export const editAlbumSchema = z.object({
  title: z.string().min(1, "专辑名称不能为空"),
  description: z.string().optional(),
});

export type SearchAlbumSchemaType = z.infer<typeof searchAlbumSchema>;

