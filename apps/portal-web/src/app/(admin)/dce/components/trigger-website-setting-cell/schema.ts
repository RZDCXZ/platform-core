import { z } from "zod";

export const triggerWebsiteSettingsSchema = z
  .object({
    type: z.enum(["H200", "REDIRECT"]),
    h200: z
      .object({
        audioUrl: z.string().optional(),
        buyLink: z.string().optional(),
      })
      .optional(),
    redirectTo: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.type === "REDIRECT" && !data.redirectTo) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "请填写跳转链接",
        path: ["redirectTo"],
      });
    }
  });

export type TriggerWebsiteSettingsSchemaType = z.infer<
  typeof triggerWebsiteSettingsSchema
>;
