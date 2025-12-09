import { z } from "zod";

// Schema for MessageBasicSection component fields
export const messageBasicSchema = z.object({
  publish: z.boolean(),
  title: z.string(),
  tags: z.array(z.string()).optional(),
  expiresAt: z.date().nullable().optional(),
  recipient: z.enum(["all"]),
  scheduledAt: z.date().nullable().optional(),
  digitalContents: z.array(z.object({
    type: z.enum(["CHARACTOR", "CHAT_TOPIC"]),
    resource: z.string(),
  })).optional(),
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
