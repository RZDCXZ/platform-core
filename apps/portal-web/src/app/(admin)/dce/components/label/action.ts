"use server";

import { listLabels } from "@/features/label";
import type { ListLabelQuery } from "@/features/label";
import { makeAction } from "@/lib/action";
import { permissions } from "@/lib/route";

export const listLabelsAction = makeAction(
  async (query: ListLabelQuery = {}) => {
    const res = await listLabels({
      limit: 1000,
      ...query,
    });
    return res.result;
  },
  { permission: { requiredPermissions: [permissions.dce.view] } },
);
