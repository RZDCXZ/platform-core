"use server";

import { revalidatePath } from "next/cache";
import pLimit from "p-limit";

import { getPartnerByCurrentUser } from "@/app/(admin)/action";
import { getMyInfo } from "@/features/auth";
import type {
  DigitalContentDraft,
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
  suggestTags,
} from "@/features/digital-content-draft";
import { listUsers, type ListUsersQuery } from "@/features/user";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";
import { checkPermission, getPermissionsByRoles } from "@/lib/route/permission";
import { ValidationError } from "@/types/validation-error";

export interface AssignDraftsToDigitalContentBatchDto {
  email: string;
  count: number;
  query: ListDigitalContentDraftQuery;
}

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
      // Revalidate both paths
      revalidatePath(routes.apps.dca.index.path, "layout");
      revalidatePath(routes.apps.dca.pendingReview.index.path, "layout");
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
      // Revalidate both paths
      revalidatePath(routes.apps.dca.index.path, "layout");
      revalidatePath(routes.apps.dca.pendingReview.index.path, "layout");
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

    // 检查目标用户是否有DCA编辑权限
    const targetUserPermissions = getPermissionsByRoles(targetUser.roles ?? []);
    const hasPermission = checkPermission({
      requiredPermissions: [permissions.dca.edit],
      userPermissions: targetUserPermissions,
    });

    if (!hasPermission) {
      throw new ValidationError("评审人无评审权限", "USER_NO_PERMISSION", [
        {
          message: "评审人无评审权限",
          field: "email",
        },
      ]);
    }

    const updated = await assignDigitalContentDraft(id, targetUser.id);

    if (shouldRevalidate) {
      // Revalidate both paths
      revalidatePath(routes.apps.dca.index.path, "layout");
      revalidatePath(routes.apps.dca.pendingReview.index.path, "layout");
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
  async () => {
    // Revalidate both paths
    revalidatePath(routes.apps.dca.index.path, "layout");
    revalidatePath(routes.apps.dca.pendingReview.index.path, "layout");
  },
  {
    permission: {
      requiredPermissions: [permissions.dca.view],
    },
  },
);

export const assignDraftsToDigitalContentBatchAction = makeAction(
  async (dto: AssignDraftsToDigitalContentBatchDto) => {
    const { email, count, query } = dto;
    const loginUser = await getMyInfo();
    // 校验用户
    const users = await listUsers({
      scope: [loginUser.scope],
      email,
      limit: 1,
    });
    if (!users.result.length) {
      throw new ValidationError("用户不存在", "USER_NOT_FOUND", [
        { message: "用户不存在", field: "email" },
      ]);
    }
    const user = users.result[0];

    // 检查目标用户是否有DCA编辑权限
    const targetUserPermissions = getPermissionsByRoles(user.roles ?? []);
    const hasPermission = checkPermission({
      requiredPermissions: [permissions.dca.edit],
      userPermissions: targetUserPermissions,
    });

    if (!hasPermission) {
      throw new ValidationError("评审人无评审权限", "USER_NO_PERMISSION", [
        {
          message: "评审人无评审权限",
          field: "email",
        },
      ]);
    }

    // 分页查询所有草稿，最多只取 count 条
    let page = 1;
    const limitPerPage = 1000;
    let selectedDrafts: DigitalContentDraft[] = [];
    while (selectedDrafts.length < count) {
      const { result: drafts } = await listDigitalContentDrafts({
        ...query,
        offset: (page - 1) * limitPerPage,
        limit: limitPerPage,
      });
      if (!drafts.length) break;
      const need = count - selectedDrafts.length;
      selectedDrafts = selectedDrafts.concat(drafts.slice(0, need));
      if (drafts.length < limitPerPage) break;
      page++;
    }
    // 3. 校验数量
    if (selectedDrafts.length < count) {
      throw new ValidationError("请勿超过符合条件的任务总数", "INVALID_COUNT", [
        { message: "请勿超过符合条件的任务总数", field: "count" },
      ]);
    }
    // 4. 并发分配
    const limit = pLimit(5);
    await Promise.all(
      selectedDrafts.map((draft) =>
        limit(() =>
          assignDigitalContentDraft(draft.id, user.id).catch((err) => {
            // 这里可以做错误收集
            console.error(`分配失败 draftId=${draft.id}`, err);
          }),
        ),
      ),
    );
    return { success: true, assigned: selectedDrafts.length };
  },
  {
    permission: {
      requiredPermissions: [permissions.dca.edit],
    },
  },
);

export const suggestTagsAction = makeAction(
  async () => {
    const list = await suggestTags();
    return list;
  },
  {
    permission: {
      requiredPermissions: [permissions.dca.view],
    },
  },
);
