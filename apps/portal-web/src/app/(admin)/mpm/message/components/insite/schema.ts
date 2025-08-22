import { z } from "zod";

import {
  messageBasicSchema,
  validateBasicMessage,
} from "@/app/(admin)/mpm/message/components/schema";

// Channel配置schema for INSITE messages
const insiteChannelConfigSchema = z.object({
  channelType: z.literal("INSITE"),
  language: z.string(),
  title: z.string(),
  content: z.string().optional(),
  html: z.string().optional(),
  markdown: z.string().optional(),
  action: z.enum(["url", "internal"]).optional(),
  actionContent: z.string().optional(),
});

// 统一的站内消息schema，根据publish字段进行条件验证
export const createInsiteMessageSchema = messageBasicSchema
  .extend({
    channelConfig: z
      .array(insiteChannelConfigSchema)
      .min(1, "请至少添加一个语言版本"),
  })
  .superRefine((data, ctx) => {
    validateBasicMessage(data, ctx);

    if (data.publish) {
      data.channelConfig.forEach((config, index) => {
        if (!config.language || config.language.trim().length === 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "请选择语言",
            path: ["channelConfig", index, "language"],
          });
        }

        if (!config.title || config.title.trim().length === 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "请输入标题",
            path: ["channelConfig", index, "title"],
          });
        }

        if (!config.content && !config.html && !config.markdown) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "内容、HTML内容、markdown格式至少填写一项",
            path: ["channelConfig", index, "content"],
          });
        }
      });
    }
  });

export type CreateInsiteMessageSchemaType = z.infer<
  typeof createInsiteMessageSchema
>;
