"use server";

import { revalidatePath } from "next/cache";

import type { UpdateMaterialDto } from "@/features/material";
import { deleteMaterial, updateMaterial } from "@/features/material";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const updateMaterialAction = makeAction(
  async (id: string, data: UpdateMaterialDto) => {
    const updated = await updateMaterial(id, data);
    revalidatePath(routes.apps.bm.material.path, "layout");
    return updated;
  },
  {
    permission: {
      requiredPermissions: [permissions.bm.material.edit],
    },
  },
);

export const deleteMaterialAction = makeAction(
  async (id: string) => {
    await deleteMaterial(id);
    revalidatePath(routes.apps.bm.material.path, "layout");
  },
  {
    permission: {
      requiredPermissions: [permissions.bm.material.delete],
    },
  },
);
