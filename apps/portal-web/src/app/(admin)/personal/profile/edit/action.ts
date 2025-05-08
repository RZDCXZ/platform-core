"use server";

import { revalidatePath } from "next/cache";

import type { UpdateProfileDto } from "@/features/auth";
import { updateMyInfo } from "@/features/auth";
import { makeAction } from "@/lib/action";
import { routes } from "@/lib/route";

export const updateUserProfile = makeAction(
  async ({
    avatar,
    nickname,
  }: Pick<UpdateProfileDto, "avatar" | "nickname">) => {
    const res = await updateMyInfo({
      avatar,
      nickname,
    });
    revalidatePath(routes.apps.personal.profile.index.path);
    return res;
  },
);
