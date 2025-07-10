import { z } from "zod";

export const searchDcaListSchema = z.object({
  title_like: z.string().optional(), // 数字内容名称
  type: z.array(z.string()).optional(), // 类型
  status: z.array(z.string()).optional(), // 状态
  assignTo: z.string().optional(), // 评审人ID
  author: z.string().optional(), // 作者
});

export const editDigitalContentDraftSchema = z.object({
  title: z.string().min(1, "数字内容名称不能为空"),
});

export type SearchDcaListSchemaType = z.infer<typeof searchDcaListSchema>;
export type EditDigitalContentDraftSchemaType = z.infer<
  typeof editDigitalContentDraftSchema
>;
