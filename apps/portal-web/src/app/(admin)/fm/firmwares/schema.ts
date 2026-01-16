import { z } from "zod";

export const searchFirmwareSchema = z.object({
  depot: z.string().optional(),
  version: z.string().optional(),
});

export type SearchFirmwareSchemaType = z.infer<typeof searchFirmwareSchema>;

export const editFirmwareSchema = z.object({
  depot: z.string().min(1, "仓库不能为空"),
  version: z.string().min(1, "版本不能为空"),
  imageUrl: z.string().min(1, "镜像不能为空"),
  dataFileUrl: z.string().min(1, "数据文件不能为空"),
});

export type EditFirmwareSchemaType = z.infer<typeof editFirmwareSchema>;

export const createFirmwareSchema = z.object({
  depot: z.string().min(1, "仓库不能为空"),
  version: z.string().min(1, "版本不能为空"),
  imageUrl: z.string().min(1, "镜像不能为空"),
  dataFileUrl: z.string().min(1, "数据文件不能为空"),
  imageMD5: z.string(),
  dataFileMD5: z.string(),
});

export type CreateFirmwareSchemaType = z.infer<typeof createFirmwareSchema>;
