"use server";

import { getCharRank } from "@/features/daily-dashboard";
import { makeAction } from "@/lib/action";
import { permissions } from "@/lib/route";

export interface ListCharRankQuery {
  series?: Array<number>;
}

export const listCharRankAction = makeAction(
  async (query: ListCharRankQuery) => {
    const res = await getCharRank(query);
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.cpb.overview.view],
    },
  },
);
