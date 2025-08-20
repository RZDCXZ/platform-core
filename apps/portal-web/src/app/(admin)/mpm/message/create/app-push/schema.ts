import { z } from "zod";

// Channel配置schema
const channelConfigSchema = z.object({
  channelType: z.literal("APPPUSH"),
  language: z.string(),
  title: z.string(),
  content: z.string(),
  badge: z.number().optional(),
  action: z.enum(["url", "internal"]).optional(),
  actionContent: z.string().optional(),
});

// 统一的推送消息schema，根据publish字段进行条件验证
export const createMessageSchema = z
  .object({
    publish: z.boolean().default(false),
    title: z.string(),
    tags: z.array(z.string()).optional(),
    expiresAt: z.date().optional(),
    recipient: z.enum(["all"]),
    scheduledAt: z.date().optional(),
    channelConfig: z
      .array(channelConfigSchema)
      .min(1, "请至少添加一个语言版本"),
  })
  .superRefine((data, ctx) => {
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

      // channel配置的标题和内容必填
      data.channelConfig.forEach((config, index) => {
        if (!config.title || config.title.trim().length === 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "请输入标题",
            path: ["channelConfig", index, "title"],
          });
        }

        if (!config.content || config.content.trim().length === 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "请输入内容",
            path: ["channelConfig", index, "content"],
          });
        }
      });
    }
  });

export type CreateMessageSchemaType = z.infer<typeof createMessageSchema>;
