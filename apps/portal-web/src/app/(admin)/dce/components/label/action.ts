"use server";

import { revalidatePath } from "next/cache";

import { labelErrCodes } from "@/constants";
import {
  listLabels,
  createLabel,
  updateLabel,
  deleteLabel,
} from "@/features/label";
import type {
  ListLabelQuery,
  CreateLabelDto,
  UpdateLabelDto,
} from "@/features/label";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const listLabelsAction = makeAction(
  async (query: ListLabelQuery = {}) => {
    const res = await listLabels({
      limit: 1000,
      ...query,
    });
    return res.result;
  },
  { permission: { requiredPermissions: [permissions.dce.label.view] } },
);

export const createLabelAction = makeAction(
  async (label: CreateLabelDto, isRevalidate = true) => {
    const res = await createLabel(label);
    if (isRevalidate) {
      revalidatePath(routes.apps.dce.index.path, "layout");
    }
    return res;
  },
  {
    permission: { requiredPermissions: [permissions.dce.label.create] },
    customErrorCodes: labelErrCodes,
  },
);

export const updateLabelAction = makeAction(
  async (id: string, label: UpdateLabelDto) => {
    const res = await updateLabel(id, label);
    revalidatePath(routes.apps.dce.index.path, "layout");
    return res;
  },
  {
    permission: { requiredPermissions: [permissions.dce.label.edit] },
    customErrorCodes: labelErrCodes,
  },
);

export const deleteLabelAction = makeAction(
  async (id: string) => {
    await deleteLabel(id);
    revalidatePath(routes.apps.dce.index.path, "layout");
    return { success: true };
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.label.delete],
    },
  },
);
