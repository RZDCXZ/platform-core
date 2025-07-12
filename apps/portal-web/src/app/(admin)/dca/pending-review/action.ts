"use server";

import { revalidatePath } from "next/cache";

import type {
  DigitalContentDraftStatus,
  ListDigitalContentDraftQuery,
  UpdateDigitalContentDraftDto,
} from "@/features/digital-content-draft";
import {
  listDigitalContentDrafts,
  getDigitalContentDraft,
  updateDigitalContentDraft,
  updateDigitalContentDraftStatus,
} from "@/features/digital-content-draft";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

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
  // eslint-disable-next-line @typescript-eslint/require-await -- server action must be async
  async () => {
    revalidatePath(routes.apps.dca.pendingReview.index.path, "layout");
  },
  {
    permission: {
      requiredPermissions: [permissions.dca.view],
    },
  },
);
