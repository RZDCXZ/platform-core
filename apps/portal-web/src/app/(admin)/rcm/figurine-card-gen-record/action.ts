"use server";

import { revalidatePath } from "next/cache";

import { generalFigurineCardErrCodes } from "@/constants";
import {
  createFigurineCardGenRecord,
  CreateFigurineCardGenRecordDto,
} from "@/features/figurine-card-gen-record";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const createFcGenRecordAction = makeAction(
  async (data: CreateFigurineCardGenRecordDto) => {
    const res = await createFigurineCardGenRecord(data);
    revalidatePath(routes.apps.rcm.figurineCardGenRecord.path);
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.rcm.figurineCardGenRecord.create],
    },
    customErrorCodes: generalFigurineCardErrCodes,
  },
);
