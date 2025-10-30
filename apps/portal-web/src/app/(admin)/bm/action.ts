"use server";

import { revalidatePath } from "next/cache";

import { materialErrCodes } from "@/constants";
import type {
  UpdateMaterialDto,
  AddBomDto,
  CreateMaterialDto,
  UpdateBomDto,
  MaterialType,
} from "@/features/material";
import {
  deleteMaterial,
  updateMaterial,
  updateBom,
  addMaterialBomItem,
  deleteMaterialBomItem,
  addMaterialResource,
  deleteMaterialResource,
  createMaterial,
  suggestCode,
} from "@/features/material";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const createMaterialAction = makeAction(
  async (data: CreateMaterialDto, shouldRevalidate = true) => {
    const created = await createMaterial(data);
    if (shouldRevalidate) {
      revalidatePath(routes.apps.bm.material.path, "layout");
    }
    return created;
  },
  {
    permission: {
      requiredPermissions: [permissions.bm.material.create],
    },
    customErrorCodes: materialErrCodes,
  },
);

export const suggestCodeAction = makeAction(
  async (type: MaterialType) => {
    const code = await suggestCode(type);
    return code;
  },
  {
    permission: {
      requiredPermissions: [permissions.bm.material.create],
    },
    customErrorCodes: materialErrCodes,
  },
);

export const updateMaterialAction = makeAction(
  async (id: string, data: UpdateMaterialDto, shouldRevalidate = true) => {
    const updated = await updateMaterial(id, data);
    if (shouldRevalidate) {
      // Revalidate both material and archived material paths
      revalidatePath(routes.apps.bm.material.path, "layout");
      revalidatePath(routes.apps.bm.materialArchived.path, "layout");
    }
    return updated;
  },
  {
    permission: {
      requiredPermissions: [permissions.bm.material.edit],
    },
  },
);

export const deleteMaterialAction = makeAction(
  async (id: string, shouldRevalidate = true) => {
    await deleteMaterial(id);
    if (shouldRevalidate) {
      // Revalidate both material and archived material paths
      revalidatePath(routes.apps.bm.material.path, "layout");
      revalidatePath(routes.apps.bm.materialArchived.path, "layout");
    }
  },
  {
    permission: {
      requiredPermissions: [permissions.bm.material.delete],
    },
  },
);

export const createMaterialResourceAction = makeAction(
  async (materialId: string, dto: { url: string; name: string }) => {
    const created = await addMaterialResource(materialId, dto);
    revalidatePath(routes.apps.bm.material.path, "layout");
    return created;
  },
  {
    permission: {
      requiredPermissions: [permissions.bm.material.edit],
    },
  },
);
export const addMaterialBomItemAction = makeAction(
  async (materialId: string, dto: AddBomDto) => {
    const created = await addMaterialBomItem(materialId, dto);
    revalidatePath(routes.apps.bm.material.path, "layout");
    return created;
  },
  {
    permission: {
      requiredPermissions: [permissions.bm.material.edit],
    },
  },
);

export const deleteMaterialResourceAction = makeAction(
  async (materialId: string, resourceId: string) => {
    await deleteMaterialResource(materialId, resourceId);
    revalidatePath(routes.apps.bm.material.path, "layout");
    return { success: true };
  },
  {
    permission: {
      requiredPermissions: [permissions.bm.material.edit],
    },
  },
);
export const deleteMaterialBomItemAction = makeAction(
  async (materialId: string, bomItemMid: string) => {
    await deleteMaterialBomItem(materialId, bomItemMid);
    revalidatePath(routes.apps.bm.material.path, "layout");
    return { success: true };
  },
  {
    permission: {
      requiredPermissions: [permissions.bm.material.edit],
    },
  },
);

export const updateBomAction = makeAction(
  async (
    materialId: string,
    bomItemMid: string,
    data: UpdateBomDto,
    shouldRevalidate = true,
  ) => {
    const updated = await updateBom(materialId, bomItemMid, data);
    if (shouldRevalidate) {
      revalidatePath(routes.apps.bm.material.path, "layout");
      revalidatePath(routes.apps.bm.materialArchived.path, "layout");
    }
    return updated;
  },
  {
    permission: {
      requiredPermissions: [permissions.bm.material.edit],
    },
  },
);
