"use server";

import type { ListMessagesQuery } from "@/features/message";
import { listMessages } from "@/features/message";
import { getPortalPushConfig } from "@/features/portal-website-config";
import { makeAction } from "@/lib/action";
import { permissions } from "@/lib/route";

export const listMessagesAction = makeAction(
  async (query: ListMessagesQuery) => {
    const pushConfig = await getPortalPushConfig();
    if (!pushConfig) {
      return { result: [], total: 0 };
    }
    return await listMessages({ ...query, projectId: pushConfig?.projectId });
  },
  {
    permission: {
      requiredPermissions: [permissions.mpm.message.view],
    },
  },
);
