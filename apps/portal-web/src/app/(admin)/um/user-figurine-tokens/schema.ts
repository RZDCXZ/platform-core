import { isMongoId } from "class-validator";
import { z } from "zod";

// 创建 Schema
export const createUftSchema = z.object({
  figurineId: z.string().min(1, "请选择小塑像"),
  owner: z.string().min(1, "请选择用户"),
});

export type CreateUftSchemaType = z.infer<typeof createUftSchema>;

// 编辑 Schema（行内编辑用）
export const editUftSchema = z.object({
  nickname: z.string().optional(),
  state: z.string().optional(),
  transferUnlockAt: z.date().nullable().optional(),
  startTransferAt: z.date().nullable().optional(),
  withdrawableAfter: z.date().nullable().optional(),
});

export type EditUftSchemaType = z.infer<typeof editUftSchema>;

// 转移 UFT Schema
export const transferUftSchema = z.object({
  palId: z.string().min(1, "请选择目标用户"),
});

export type TransferUftSchemaType = z.infer<typeof transferUftSchema>;

// 搜索 Schema
export const searchUftSchema = z.object({
  nickname: z.string().optional(),
  state: z.string().optional(),
  figurineId: z.string().optional(),
  characterId: z.string().optional(),
  owner: z
    .string()
    .optional()
    .refine((val) => !val || isMongoId(val), {
      message: "请输入有效的 ID",
    }),
  transferringTo: z
    .string()
    .optional()
    .refine((val) => !val || isMongoId(val), {
      message: "请输入有效的 ID",
    }),
  isTradable: z.string().optional(), // 是否可以交易
  transferringTo_exists: z.string().optional(), // 是否在交易
  isInProtectionPeriod: z.string().optional(), // 在交易保护期中
  startTransferAt: z
    .object({
      start: z.date().optional().nullable(),
      end: z.date().optional().nullable(),
    })
    .optional(),
  createAt: z
    .object({
      start: z.date().optional().nullable(),
      end: z.date().optional().nullable(),
    })
    .optional(),
});

export type SearchUftSchemaType = z.infer<typeof searchUftSchema>;
