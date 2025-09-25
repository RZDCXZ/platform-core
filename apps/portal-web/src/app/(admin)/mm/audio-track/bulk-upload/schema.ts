import { z } from "zod";

export const audioTrackToBeCreatedSchema = z.object({
  title: z.string().trim().min(1, { message: "数字内容名称不能为空" }),
});
