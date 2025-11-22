import { z } from "zod";

const baseAccessPolicySchemaObject = {
  scopeLevel: z.enum(
    [
      "USER_SCOPE",
      "USER",
      "VIRTUAL_DEVICE",
      "DEVICE_SERIES_CODE",
      "DEVICE",
      "CHARACTER",
      "ALBUM",
    ],
    { errorMap: () => ({ message: "请选择范围类型" }) },
  ),
  resourceType: z.enum(
    [
      "CHARACTER",
      "VOICE",
      "CHAT_TOPIC",
      "CHARACTER_FIGURINE",
      "PODCAST",
      "AUDIO_TRACK",
      "ALBUM",
    ],
    { errorMap: () => ({ message: "请选择资源类型" }) },
  ),
  displayName: z.string().optional(),
  title: z.string().optional(),
  scope: z.string(),
  resource: z.string(),
  displayOrder: z
    .number({ required_error: "请输入展示顺序" })
    .min(1, "展示顺序必须为正整数"),
  description: z.string().optional(),
  thumbnail: z.string().optional(),
};

export const createAccessPolicySchema = z
  .object({
    ...baseAccessPolicySchemaObject,
  })
  .superRefine((data, ctx) => {
    // 只有当范围类型已选择但范围未选择时，才显示"请选择范围"错误
    if (data.scopeLevel && !data.scope) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "请选择范围",
        path: ["scope"],
      });
    }
    // 只有当资源类型已选择但资源未选择时，才显示"请选择资源"错误
    if (data.resourceType && !data.resource) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "请选择资源",
        path: ["resource"],
      });
    }
  });

export type CreateAccessPolicySchemaType = z.infer<
  typeof createAccessPolicySchema
>;

export const editAccessPolicySchema = createAccessPolicySchema;

export type EditAccessPolicySchemaType = CreateAccessPolicySchemaType;
