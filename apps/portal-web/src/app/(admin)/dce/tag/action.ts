"use server";

import { revalidatePath } from "next/cache";

import { tagErrCodes } from "@/constants";
import { createTag, deleteTag, updateTag } from "@/features/tag";
import type { CreateTagDto, UpdateTagDto } from "@/features/tag";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const createTagAction = makeAction(
  async (dto: CreateTagDto) => {
    const created = await createTag(dto);
    revalidatePath(routes.apps.dce.tag.index.path, "layout");
    return created;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.create],
    },
    customErrorCodes: tagErrCodes,
  },
);

export const updateTagAction = makeAction(
  async (id: string, dto: UpdateTagDto) => {
    const updated = await updateTag(id, dto);
    revalidatePath(routes.apps.dce.tag.index.path, "layout");
    return updated;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.edit],
    },
    customErrorCodes: tagErrCodes,
  },
);

export const deleteTagAction = makeAction(
  async (tagId: string) => {
    await deleteTag(tagId);
    revalidatePath(routes.apps.dce.tag.index.path, "layout");
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.delete],
    },
  },
);
