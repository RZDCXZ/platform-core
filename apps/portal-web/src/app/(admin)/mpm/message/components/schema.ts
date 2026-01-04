import { z } from "zod";

import type { DigitalContentInfo } from "@/features/push/message";

// Schema for MessageBasicSection component fields
export const messageBasicSchema = z.object({
  publish: z.boolean(),
  title: z.string(),
  tags: z.array(z.string()).optional(),
  expiresAt: z.date().nullable().optional(),
  recipient: z.enum(["all"]),
  scheduledAt: z.date().nullable().optional(),
  digitalContents: z
    .array(
      z.object({
        type: z.enum(["CHARACTOR", "CHAT_TOPIC"]),
        resource: z.string(),
      }),
    )
    .optional(),
});

export type MessageBasicSchemaType = z.infer<typeof messageBasicSchema>;

// Validation for basic message fields
export const validateBasicMessage = (
  data: MessageBasicSchemaType,
  ctx: z.RefinementCtx,
) => {
  const now = new Date();

  // 标题必填
  if (!data.title || data.title.trim().length === 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "请输入消息标题",
      path: ["title"],
    });
  }

  if (data.publish) {
    // 过期时间必填
    if (!data.expiresAt) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "请选择过期时间",
        path: ["expiresAt"],
      });
    }

    // 计划发送时间验证（如果提供了计划发送时间）
    if (data.scheduledAt) {
      // 过期时间必须大于当前时间（如果提供了过期时间）
      if (data.expiresAt && data.expiresAt.getTime() <= now.getTime()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "过期时间必须大于当前时间",
          path: ["expiresAt"],
        });
      }

      // 计划发送时间必须大于当前时间
      if (data.scheduledAt.getTime() <= now.getTime()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "计划发送时间必须大于当前时间",
          path: ["scheduledAt"],
        });
      }

      // 计划发送时间必须小于过期时间（如果两者都存在）
      if (
        data.expiresAt &&
        data.scheduledAt.getTime() >= data.expiresAt.getTime()
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "计划发送时间必须小于过期时间",
          path: ["scheduledAt"],
        });
      }
    }
  }
};

export const createDigitalContentSchema = z.object({
  type: z.enum(["CHARACTOR", "CHAT_TOPIC"], {
    errorMap: () => ({ message: "请选择数字内容类型" }),
  }),
  resource: z.string().min(1, "请选择数字内容"),
});

export const createCreateDigitalContentSchema = (
  digitalContentInfos: DigitalContentInfo[] = [],
) => {
  return createDigitalContentSchema.superRefine((data, ctx) => {
    // 检查是否与现有数字内容重复
    const isDuplicate = digitalContentInfos.some(
      (item) => item.type === data.type && item.resource === data.resource,
    );

    if (isDuplicate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "该数字内容已存在",
        path: ["resource"],
      });
    }
  });
};

export type CreateDigitalContentSchemaType = z.infer<
  typeof createDigitalContentSchema
>;
