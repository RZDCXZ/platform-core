"use server";

import type { ListResourcePolicyQuery } from "@/features/resource-policy";
import { listResourcePolicy as listResourcePolicyService } from "@/features/resource-policy";
import { makeAction } from "@/lib/action";

export const listResourcePolicyAction = makeAction(
  async (query: ListResourcePolicyQuery = {}) => {
    const res = await listResourcePolicyService(query);
    return res;
  },
);

export const createResourcePolicy = makeAction(
  async () => {
    return [];
  },
);

export const deleteResourcePolicy = makeAction(
  async () => {
    return [];
  },
);

export const syncResourcePolicy = makeAction(
  async () => {
    return [];
  },
);
