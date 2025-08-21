import { z } from "zod";

import {
  messageBasicSchema,
  validateBasicMessage,
} from "@/app/(admin)/mpm/message/create/components/schema";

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

export const createMessageSchema = messageBasicSchema
  .extend({
    channelConfig: z
      .array(channelConfigSchema)
      .min(1, "请至少添加一个语言版本"),
  })
  .superRefine((data, ctx) => {
    validateBasicMessage(data, ctx);

    if (data.publish) {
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
