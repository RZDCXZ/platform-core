"use server";

import { revalidatePath } from "next/cache";

import type { UpdateMaterialDto } from "@/features/material";
import { deleteMaterial, updateMaterial } from "@/features/material";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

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
