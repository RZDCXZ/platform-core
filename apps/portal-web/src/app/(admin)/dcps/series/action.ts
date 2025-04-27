"use server";

import type { ListDeviceSeriesQuery } from "@/features/device-series";
import { listDeviceSeries } from "@/features/device-series";
import { makeAction } from "@/lib/action";
import { permissions } from "@/lib/route";

export const listDeviceSeriesByPartner = makeAction(
  async (query: ListDeviceSeriesQuery) => {
    const res = await listDeviceSeries(query);
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.dcps.view],
    },
  },
);
