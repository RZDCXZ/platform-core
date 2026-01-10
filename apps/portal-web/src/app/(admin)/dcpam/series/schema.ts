import { z } from "zod";

export const searchSeriesSchema = z.object({
  seriesCode: z
    .string()
    .optional()
    .refine((val) => !val || /^\d+$/.test(val), {
      message: "请输入有效的数字",
    }),
  depot: z.string().optional(),
});

export type SearchSeriesSchemaType = z.infer<typeof searchSeriesSchema>;

export const editSeriesSchema = z.object({
  seriesCode: z.coerce
    .number({
      invalid_type_error: "设备系列编号不能为空",
    })
    .min(1, "设备系列编号必须大于0"),
  depot: z.string().min(1, "固件仓库不能为空"),
  firmwareMin: z.string().optional(),
  firmwareEdge: z.string().optional(),
});

export type EditSeriesSchemaType = z.infer<typeof editSeriesSchema>;

export const createSeriesSchema = z.object({
  seriesCode: z
    .number({
      required_error: "设备系列编号不能为空",
    })
    .min(1, "设备系列编号必须大于0"),
  depot: z.string().min(1, "固件仓库不能为空"),
});

export type CreateSeriesSchemaType = z.infer<typeof createSeriesSchema>;
