"use server";

import { revalidatePath } from "next/cache";

import { partnerErrCodes } from "@/constants";
import {
  getNamespace,
  listNamespaces,
  listScopes,
  restrictNsUserRoles,
} from "@/features/namespace";
import type {
  CreatePartnerDto,
  ListPartnerQuery,
  UpdatePartnerDto,
} from "@/features/partner";
import {
  listPartners,
  createPartner,
  updatePartner,
  getPartner,
  deletePartner,
} from "@/features/partner";
import { listProducts } from "@/features/product";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const listAllPartners = makeAction(
  async (query: ListPartnerQuery) => {
    const res = await listPartners(query);
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.partner.view],
    },
  },
);

export const createPartnerWithBaseInfo = makeAction(
  async (
    dto: Pick<CreatePartnerDto, "name" | "loginEmailDomain" | "loginNsKey">,
  ) => {
    const created = await createPartner(dto);
    revalidatePath(routes.apps.partner.index.path);
    return created;
  },
  {
    customErrorCodes: partnerErrCodes,
    permission: {
      requiredPermissions: [permissions.partner.create],
    },
  },
);

export const deletePartnerById = makeAction(
  async (id: string) => {
    await deletePartner(id);
    revalidatePath(routes.apps.partner.index.path);
    return true;
  },
  {
    permission: {
      requiredPermissions: [permissions.partner.delete],
    },
  },
);

export const updqatePartnerById = makeAction(
  async (id: string, dto: UpdatePartnerDto) => {
    const retainRoleRegexes: string[] = ["^biz:.*", "^sys:.*"];
    const updated = await updatePartner(id, dto);

    if (updated?.loginNsKey) {
      const scope = await getNamespace(updated.loginNsKey);
      if (scope) {
        await restrictNsUserRoles(scope.id, {
          roles: dto.acl?.roles || [],
          retainRoleRegexes,
        });
      }
    }
    revalidatePath(routes.apps.partner.index.path);
    return updated;
  },
  {
    customErrorCodes: partnerErrCodes,
    permission: {
      requiredPermissions: [permissions.partner.edit],
    },
  },
);

export const getPartnerById = makeAction(
  async (id: string) => {
    return getPartner(id);
  },
  {
    permission: {
      requiredPermissions: [permissions.partner.view],
    },
  },
);

export const listAllNamespaces = makeAction(
  async () => {
    const res = await listNamespaces({ limit: 1000 });
    return res.result;
  },
  {
    permission: {
      requiredPermissions: [permissions.partner.edit],
    },
  },
);

export const listAllScopes = makeAction(
  async () => {
    const res = await listScopes({ limit: 1000 });
    return res.result;
  },
  {
    permission: {
      requiredPermissions: [permissions.partner.edit],
    },
  },
);

export const listAllProducts = makeAction(
  async () => {
    const res = await listProducts({ limit: 1000 });
    return res.result;
  },
  {
    permission: {
      requiredPermissions: [permissions.partner.edit],
    },
  },
);
