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
