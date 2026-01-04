"use server";

import { revalidatePath } from "next/cache";

import { createDgcGenRecordErrCodes } from "@/constants";
import {
  createDgcGenRecord,
  CreateDgcGenRecordDto,
} from "@/features/dgc-gen-record";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const createDgcGenRecordAction = makeAction(
  async (data: CreateDgcGenRecordDto) => {
    const res = await createDgcGenRecord(data);
    revalidatePath(routes.apps.rcm.dgcGenRecord.path);
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.rcm.dgcGenRecord.create],
    },
    customErrorCodes: createDgcGenRecordErrCodes,
  },
);
