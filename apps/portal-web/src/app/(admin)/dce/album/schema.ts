import { z } from "zod";

export const searchAlbumSchema = z.object({
  title_like: z.string().optional(),
});

export const createAlbumSchema = z.object({
  title: z.string().min(1, "专辑名称不能为空"),
});

export const editAlbumSchema = z.object({
  title: z.string().min(1, "专辑名称不能为空"),
  description: z.string().optional(),
  shelfToScopes: z.array(z.string()).optional(),
  shelfToDeviceSeries: z.array(z.string()).optional(),
  shelfToCharacters: z.array(z.string()).optional(),
  suitableAge: z.number().optional(),
});

export type SearchAlbumSchemaType = z.infer<typeof searchAlbumSchema>;
export type CreateAlbumSchemaType = z.infer<typeof createAlbumSchema>;
