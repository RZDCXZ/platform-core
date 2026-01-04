import { isMongoId } from "class-validator";
import { z } from "zod";

export const searchGearSchema = z.object({
  eid: z.string().optional(),
  sn: z.string().optional(),
  id: z
    .string()
    .optional()
    .refine((val) => !val || isMongoId(val), {
      message: "请输入有效的 ID",
    }),
});

export type SearchGearSchemaType = z.infer<typeof searchGearSchema>;

export const editGearSchema = z.object({
  eid: z.string().min(1, { message: "EID 不能为空" }),
  sn: z.string().min(1, { message: "SN 不能为空" }),
  bindTo: z
    .string()
    .optional()
    .refine(
      (val) => {
        if (!val || val.trim() === "") {
          return true;
        }
        return isMongoId(val.trim());
      },
      {
        message: "请输入正确的ID",
      },
    ),
  data: z.string().optional(),
});

export type EditGearSchemaType = z.infer<typeof editGearSchema>;

export const createGearSchema = z.object({
  eid: z.string().min(1, { message: "EID 不能为空" }),
  sn: z.string().min(1, { message: "SN 不能为空" }),
});

export type CreateGearSchemaType = z.infer<typeof createGearSchema>;
