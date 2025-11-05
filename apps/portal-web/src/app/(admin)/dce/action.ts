"use server";

import {
  getTrigger,
} from "@/features/trigger";
import { makeAction } from "@/lib/action";
import { permissions } from "@/lib/route";

export const getTriggerAction = makeAction(
  async (id: string) => {
    const res = await getTrigger(id);
    return res;
  },
  { permission: { requiredPermissions: [permissions.dce.view] } },
);
