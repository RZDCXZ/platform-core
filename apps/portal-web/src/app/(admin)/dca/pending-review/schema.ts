import { z } from "zod";

export const searchPendingReviewListSchema = z.object({
  title_like: z.string().optional(), // 数字内容名称
  type: z.array(z.string()).optional(), // 类型
  status: z.array(z.string()).optional(), // 状态
  author: z.string().optional(), // 作者
  assignTo: z.string().optional(), // 评审人
});

export const editDigitalContentDraftSchema = z.object({
  title: z.string().min(1, "数字内容名称不能为空"),
});

export type SearchPendingReviewListSchemaType = z.infer<
  typeof searchPendingReviewListSchema
>;
export type EditDigitalContentDraftSchemaType = z.infer<
  typeof editDigitalContentDraftSchema
>;
