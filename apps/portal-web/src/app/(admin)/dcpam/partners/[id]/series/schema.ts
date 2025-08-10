import { z } from "zod";

export const searchSeriesSchema = z.object({
  seriesName: z.string().optional(),
  seriesNo: z.string().optional(),
});

export type SearchSeriesSchemaType = z.infer<typeof searchSeriesSchema>;
