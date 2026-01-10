"use server";

import { revalidatePath } from "next/cache";

import { seriesErrCodes } from "@/constants";
import {
  createSeries,
  CreateSeriesDto,
  deleteSeries,
  updateSeries,
  UpdateSeriesDto,
} from "@/features/series";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const createSeriesAction = makeAction(
  async (dto: CreateSeriesDto, isRevalidate = true) => {
    const res = await createSeries(dto);
    if (isRevalidate) {
      revalidatePath(routes.apps.dcpam.series.path);
    }
    return res;
  },
  {
    permission: { requiredPermissions: [permissions.dcpam.series.create] },
    customErrorCodes: seriesErrCodes,
  },
);

export const updateSeriesAction = makeAction(
  async (id: string, dto: UpdateSeriesDto) => {
    const res = await updateSeries(id, dto);
    revalidatePath(routes.apps.dcpam.series.path);
    return res;
  },
  {
    permission: { requiredPermissions: [permissions.dcpam.series.edit] },
    customErrorCodes: seriesErrCodes,
  },
);

export const deleteSeriesAction = makeAction(
  async (id: string) => {
    await deleteSeries(id);
    revalidatePath(routes.apps.dcpam.series.path);
  },
  {
    permission: { requiredPermissions: [permissions.dcpam.series.delete] },
  },
);
