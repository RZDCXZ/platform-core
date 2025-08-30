import { z } from "zod";

export const triggerMediaAssetsSchema = z.object({
  character: z
    .object({
      image: z
        .object({
          url: z.string(),
          mimeType: z.string(),
        })
        .optional(),
      mp4: z
        .object({
          url: z.string(),
          mimeType: z.string(),
        })
        .optional(),
      riv: z
        .object({
          url: z.string(),
          mimeType: z.string(),
        })
        .optional(),
      gif: z
        .object({
          url: z.string(),
          mimeType: z.string(),
        })
        .optional(),
    })
    .optional(),
  signature: z
    .object({
      image: z
        .object({
          url: z.string(),
          mimeType: z.string(),
        })
        .optional(),
      mp4: z
        .object({
          url: z.string(),
          mimeType: z.string(),
        })
        .optional(),
      riv: z
        .object({
          url: z.string(),
          mimeType: z.string(),
        })
        .optional(),
      gif: z
        .object({
          url: z.string(),
          mimeType: z.string(),
        })
        .optional(),
    })
    .optional(),
});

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

export type TriggerMediaAssetsSchemaType = z.infer<
  typeof triggerMediaAssetsSchema
>;

export type TriggerWebsiteSettingsSchemaType = z.infer<
  typeof triggerWebsiteSettingsSchema
>;
