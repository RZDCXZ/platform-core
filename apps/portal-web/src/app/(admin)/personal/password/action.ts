"use server";

import type { UpdatePasswordDto } from "@/features/auth";
import { updateMyPassword } from "@/features/auth";
import { makeAction } from "@/lib/action";

export const updatePersonalPassword = makeAction(
  async ({ newPassword, oldPassword }: UpdatePasswordDto) =>
    updateMyPassword({
      newPassword,
      oldPassword,
    }),
);
