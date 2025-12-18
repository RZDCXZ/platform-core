import { z } from "zod";

export const searchDeviceSeriesSchema = z.object({
  seriesName: z.string().optional(),
  seriesNo: z.string().optional(),
  bu: z.string().optional(),
  id: z.string().optional(),
});

export type SearchDeviceSeriesSchemaType = z.infer<
  typeof searchDeviceSeriesSchema
>;

const baseDeviceSeriesSchemaObject = {
  seriesName: z.string().trim().min(1, { message: "设备系列名称不能为空" }),
  bu: z.string().trim().min(1, { message: "商业单位BU不能为空" }),
};

export const editDeviceSeriesSchema = z.object({
  ...baseDeviceSeriesSchemaObject,
});

export type EditDeviceSeriesSchemaType = z.infer<typeof editDeviceSeriesSchema>;

export const createDeviceSeriesSchema = z.object({
  ...baseDeviceSeriesSchemaObject,
});

export type CreateDeviceSeriesSchemaType = z.infer<
  typeof createDeviceSeriesSchema
>;
