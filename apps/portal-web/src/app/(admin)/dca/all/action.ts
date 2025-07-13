"use server";

import { revalidatePath } from "next/cache";

import { getPartnerByCurrentUser } from "@/app/(admin)/action";
import { getMyInfo } from "@/features/auth";
import type {
  DigitalContentDraftStatus,
  ListDigitalContentDraftQuery,
  UpdateDigitalContentDraftDto,
} from "@/features/digital-content-draft";
import {
  assignDigitalContentDraft,
  listDigitalContentDrafts,
  getDigitalContentDraft,
  updateDigitalContentDraft,
  updateDigitalContentDraftStatus,
} from "@/features/digital-content-draft";
import { listUsers, type ListUsersQuery } from "@/features/user";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";
import { ValidationError } from "@/types/validation-error";

export const listAllUsersByPartner = makeAction(
  async (query: ListUsersQuery) => {
    const { data: partner } = await getPartnerByCurrentUser();
    const res = await listUsers({
      ...query,
      limit: 1000,
      scope: partner?.loginNsKey ? [partner.loginNsKey] : [],
    });
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.dca.view],
    },
  },
);

export const listDigitalContentDraftsAction = makeAction(
  async (query: ListDigitalContentDraftQuery) => {
    const res = await listDigitalContentDrafts(query);
    return res;
  },
  { permission: { requiredPermissions: [permissions.dca.view] } },
);

export const getDigitalContentDraftAction = makeAction(
  async (id: string) => {
    const res = await getDigitalContentDraft(id);
    return res;
  },
  { permission: { requiredPermissions: [permissions.dca.view] } },
);

export const updateDigitalContentDraftAction = makeAction(
  async (
    id: string,
    dto: UpdateDigitalContentDraftDto,
    shouldRevalidate = true,
  ) => {
    const updated = await updateDigitalContentDraft(id, dto);
    if (shouldRevalidate) {
      revalidatePath(routes.apps.dca.index.path, "layout");
    }
    return updated;
  },
  {
    permission: {
      requiredPermissions: [permissions.dca.edit],
    },
  },
);

export const updateDigitalContentDraftStatusAction = makeAction(
  async (
    id: string,
    status: DigitalContentDraftStatus,
    shouldRevalidate = true,
  ) => {
    const updated = await updateDigitalContentDraftStatus(id, status);
    if (shouldRevalidate) {
      revalidatePath(routes.apps.dca.index.path, "layout");
    }
    return updated;
  },
  {
    permission: {
      requiredPermissions: [permissions.dca.edit],
    },
  },
);

export const assignDigitalContentDraftAction = makeAction(
  async (id: string, email: string, shouldRevalidate = true) => {
    const loginUser = await getMyInfo();

    const users = await listUsers({
      scope: [loginUser.scope],
      email: email,
      limit: 1,
    });

    if (!users.result.length) {
      throw new ValidationError("用户不存在", "USER_NOT_FOUND", [
        {
          message: "用户不存在",
          field: "email",
        },
      ]);
    }

    const targetUser = users.result[0];

    const updated = await assignDigitalContentDraft(id, targetUser.id);

    if (shouldRevalidate) {
      revalidatePath(routes.apps.dca.index.path, "layout");
    }
    return updated;
  },
  {
    permission: {
      requiredPermissions: [permissions.dca.edit],
    },
  },
);

export const revalidateListAction = makeAction(
  // eslint-disable-next-line @typescript-eslint/require-await -- server action must be async
  async () => {
    revalidatePath(routes.apps.dca.index.path, "layout");
  },
  {
    permission: {
      requiredPermissions: [permissions.dca.view],
    },
  },
);
