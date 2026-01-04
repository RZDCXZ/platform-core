"use server";

import { revalidatePath } from "next/cache";

import { resourceLabelErrCodes } from "@/constants";
import { getPartner } from "@/features/partner";
import type {
  CreateResourceLabelDto,
  UpdateResourceLabelDto,
} from "@/features/resource-label";
import {
  getResourceLabel,
  updateResourceLabel,
  createResourceLabel,
  deleteResourceLabel,
} from "@/features/resource-label";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const getResourceLabelById = makeAction(
  async (id: string) => getResourceLabel(id),
  {
    permission: {
      requiredPermissions: [permissions.resourceLabels.view],
    },
  },
);

export const updateResourceLabelById = makeAction(
  async (
    id: string,
    data: Pick<
      UpdateResourceLabelDto,
      "key" | "name" | "description" | "color"
    >,
  ) => {
    const resourceLabel = await updateResourceLabel(id, data);
    revalidatePath(routes.apps.resource.index.path);
    revalidatePath(routes.apps.resourceLabels.index.path);
    return resourceLabel;
  },
  {
    customErrorCodes: resourceLabelErrCodes,
    permission: {
      requiredPermissions: [permissions.resourceLabels.edit],
    },
  },
);

export const createResourceLabelAction = makeAction(
  async (
    data: Pick<
      CreateResourceLabelDto,
      "key" | "name" | "partnerId" | "color" | "description"
    >,
  ) => {
    const resourceLabel = await createResourceLabel(data);
    revalidatePath(routes.apps.resource.index.path);
    revalidatePath(routes.apps.resourceLabels.index.path);
    return resourceLabel;
  },
  {
    customErrorCodes: resourceLabelErrCodes,
    permission: {
      requiredPermissions: [permissions.resourceLabels.create],
    },
  },
);

export const deleteResourceLabelAction = makeAction(
  async (id: string) => {
    await deleteResourceLabel(id);
    revalidatePath(routes.apps.resource.index.path);
    revalidatePath(routes.apps.resourceLabels.index.path);
  },
  {
    customErrorCodes: resourceLabelErrCodes,
    permission: {
      requiredPermissions: [permissions.resourceLabels.delete],
    },
  },
);

export const getPartnerId = makeAction(
  async (scope: string) => getPartner(`loginNsKey:${scope}`),
  {
    permission: {
      requiredPermissions: [permissions.resourceLabels.view],
    },
  },
);
