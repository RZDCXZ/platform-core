import { z } from "zod";

export const resourceInfoEditSchema = z
  .object({
    settings: z.string().optional(),
    mimeType: z.string().optional(),
    url: z.string().optional(),
    name: z.string().optional(),
    key: z.string().optional(),
    labelIds: z.array(z.string()).optional(),
    allowSync: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.allowSync && !data.name) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "请输入资源名",
        path: ["name"],
      });
    }
  });

export type ResourceInfoEditSchemaType = z.infer<typeof resourceInfoEditSchema>;
