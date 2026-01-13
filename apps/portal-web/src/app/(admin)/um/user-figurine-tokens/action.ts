"use server";

import { revalidatePath } from "next/cache";

import { uftErrCodes } from "@/constants";
import type {
  CreateUserFigurineTokenDto,
  UpdateUserFigurineTokenDto,
} from "@/features/user-figurine-tokens";
import {
  createUserFigurineToken,
  deleteUserFigurineToken,
  getUserFigurineToken,
  openUserFigurineToken,
  transferAndAcceptUserFigurineToken,
  updateUserFigurineToken,
} from "@/features/user-figurine-tokens";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

import type { TransferUftSchemaType } from "./schema";

export const createUftAction = makeAction(
  async (dto: CreateUserFigurineTokenDto) => {
    const created = await createUserFigurineToken(dto);
    revalidatePath(routes.apps.um.uft.path, "layout");
    return created;
  },
  {
    permission: {
      requiredPermissions: [permissions.um.uft.create],
    },
  },
);

export const updateUftAction = makeAction(
  async (id: string, dto: UpdateUserFigurineTokenDto) => {
    const updated = await updateUserFigurineToken(id, dto);
    revalidatePath(routes.apps.um.uft.path, "layout");
    return updated;
  },
  {
    permission: {
      requiredPermissions: [permissions.um.uft.edit],
    },
  },
);

export const deleteUftAction = makeAction(
  async (id: string) => {
    await deleteUserFigurineToken(id);
    revalidatePath(routes.apps.um.uft.path, "layout");
  },
  {
    permission: {
      requiredPermissions: [permissions.um.uft.delete],
    },
  },
);

export const getUftAction = makeAction(
  async (id: string, includeUserExtra?: boolean) => {
    return getUserFigurineToken(id, includeUserExtra);
  },
  {
    permission: {
      requiredPermissions: [permissions.um.uft.view],
    },
  },
);

export const openUftAction = makeAction(
  async (id: string) => {
    const opened = await openUserFigurineToken(id);
    revalidatePath(routes.apps.um.uft.path, "layout");
    return opened;
  },
  {
    permission: {
      requiredPermissions: [permissions.um.uft.open],
    },
  },
);

export const transferAndAcceptUftAction = makeAction(
  async (id: string, data: TransferUftSchemaType) => {
    const result = await transferAndAcceptUserFigurineToken(id, data.palId);
    revalidatePath(routes.apps.um.uft.path, "layout");
    return result;
  },
  {
    permission: {
      requiredPermissions: [permissions.um.uft.transfer],
    },
    customErrorCodes: uftErrCodes,
  },
);
