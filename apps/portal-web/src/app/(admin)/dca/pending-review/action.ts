"use server";

import { revalidatePath } from "next/cache";

import type {
  ListDigitalContentDraftQuery,
  UpdateDigitalContentDraftDto,
} from "@/features/digital-content-draft";
import {
  listDigitalContentDrafts,
  updateDigitalContentDraft,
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

export const updateDigitalContentDraftAction = makeAction(
  async (id: string, dto: UpdateDigitalContentDraftDto) => {
    const updated = await updateDigitalContentDraft(id, dto);
    revalidatePath(routes.apps.dca.index.path, "layout");
    return updated;
  },
  {
    permission: {
      requiredPermissions: [permissions.dca.edit],
    },
  },
);
