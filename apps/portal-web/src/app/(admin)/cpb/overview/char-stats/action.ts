"use server";

import { GetCharStatsData } from "@/features/daily-dashboard";
import { getCharStatsWithCharacter } from "@/features/daily-dashboard/service";
import { makeAction } from "@/lib/action";
import { permissions } from "@/lib/route";

export type { CharStatsWithCharacter } from "@/features/daily-dashboard";

export const getCharStatsWithCharacterAction = makeAction(
  async (query: GetCharStatsData = {}) => {
    return getCharStatsWithCharacter(query);
  },
  {
    permission: {
      requiredPermissions: [permissions.cpb.overview.view],
    },
  },
);
