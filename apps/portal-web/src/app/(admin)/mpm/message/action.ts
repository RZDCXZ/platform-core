"use server";

import type { ListMessagesQuery } from "@/features/message";
import { listMessages } from "@/features/message";
import { makeAction } from "@/lib/action";
import { permissions } from "@/lib/route";

export const listMessagesAction = makeAction(
  async (query: ListMessagesQuery) => {
    return await listMessages(query);
  },
  {
    permission: {
      requiredPermissions: [permissions.mpm.message.view],
    },
  },
);
