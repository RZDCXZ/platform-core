"use server";

import { revalidatePath } from "next/cache";

import { createPlan, deletePlan, updatePlan } from "@/features/plan/service";
import type { CreatePlanDto, UpdatePlanDto } from "@/features/plan/type";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const createPlanAction = makeAction(
  async (dto: CreatePlanDto) => {
    const created = await createPlan(dto);
    revalidatePath(routes.apps.rcm.plan.path, "layout");
    return created;
  },
  {
    permission: {
      requiredPermissions: [permissions.rcm.plan.create],
    },
  },
);

export const updatePlanAction = makeAction(
  async (id: string, dto: UpdatePlanDto) => {
    const updated = await updatePlan(id, dto);
    revalidatePath(routes.apps.rcm.plan.path, "layout");
    return updated;
  },
  {
    permission: {
      requiredPermissions: [permissions.rcm.plan.edit],
    },
  },
);

export const deletePlanAction = makeAction(
  async (planId: string) => {
    await deletePlan(planId);
    revalidatePath(routes.apps.rcm.plan.path, "layout");
  },
  {
    permission: {
      requiredPermissions: [permissions.rcm.plan.delete],
    },
  },
);
