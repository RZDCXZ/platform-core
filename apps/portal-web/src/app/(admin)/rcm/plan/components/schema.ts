import { z } from "zod";

// 支付渠道项 schema
export const planChannelItemSchema = z
  .object({
    channel: z
      .enum(
        [
          "APP_STORE",
          "WECHAT",
          "ALIPAY",
          "TEST",
          "DISCOUNT_ORDER_TICKET",
          "DEVICE_GIFT_CARD",
          "DEVICE_FIRST_BIND",
          "GIFT_CARD",
        ],
        { message: "请选择支付渠道" },
      )
      .optional(),
    config: z.string().trim().optional(),
  })
  .refine((data) => data.channel !== undefined && data.channel !== null, {
    message: "请选择支付渠道",
    path: ["channel"],
  })
  .refine(
    (data) =>
      data.config !== undefined &&
      data.config !== null &&
      data.config.trim().length > 0,
    {
      message: "请输入商品ID",
      path: ["config"],
    },
  );

// 校验支付渠道重复
export const validateDuplicateChannels = (
  channelItems: Array<{ channel?: string; config?: string }>,
  ctx: z.RefinementCtx,
) => {
  // 检查是否有重复的支付渠道
  const channels = channelItems
    .map((item, index) => ({
      channel: item.channel,
      index,
    }))
    .filter((item) => item.channel !== undefined && item.channel !== null);

  // 检查重复
  const channelMap = new Map<string, number[]>();
  channels.forEach(({ channel, index }) => {
    if (channel) {
      if (!channelMap.has(channel)) {
        channelMap.set(channel, []);
      }
      channelMap.get(channel)!.push(index);
    }
  });

  // 为重复的渠道添加错误
  channelMap.forEach((indices) => {
    if (indices.length > 1) {
      // 为所有重复的项添加错误（除了第一个）
      indices.slice(1).forEach((index) => {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "支付渠道不可重复",
          path: ["channelItems", index, "channel"],
        });
      });
    }
  });
};

// 创建带重复校验的支付渠道 schema（用于编辑支付渠道弹窗）
export const createChannelItemsSchema = () => {
  return z
    .object({
      channelItems: z
        .array(planChannelItemSchema)
        .min(1, { message: "至少填写一个支付渠道" }),
    })
    .superRefine((data, ctx) => {
      validateDuplicateChannels(data.channelItems, ctx);
    });
};

export type CreateChannelItemsSchemaType = z.infer<
  ReturnType<typeof createChannelItemsSchema>
>;
