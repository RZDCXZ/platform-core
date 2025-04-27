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
} from "@/features/resource-label";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const getResourceLabelById = makeAction(
  async (id: string) => {
    return getResourceLabel(id);
  },
  {
    permission: {
      requiredPermissions: [permissions.resourceLabels.view],
    },
  },
);

export const updateResourceLabelById = makeAction(
  async (id: string, data: Pick<UpdateResourceLabelDto, "key">) => {
    const resourceLabel = await updateResourceLabel(id, data);
    revalidatePath(routes.apps.resource.index.path);
    revalidatePath(routes.apps.resourceLabels.show.path(id));
    revalidatePath(routes.apps.resourceLabels.edit.path(id));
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

export const getPartnerId = makeAction(
  async (scope: string) => {
    return getPartner(`loginNsKey:${scope}`);
  },
  {
    permission: {
      requiredPermissions: [permissions.resourceLabels.view],
    },
  },
);
