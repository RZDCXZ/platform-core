"use server";

import { revalidatePath } from "next/cache";

import { namespaceErrCodes, userErrCodes } from "@/constants";
import type {
  CreateNamespaceDto,
  UpdateNamespaceDto,
} from "@/features/namespace";
import {
  createNamespace,
  deleteNamespace,
  getNamespace,
  listNamespaces,
  updateNamespace,
} from "@/features/namespace";
import { getPartner, updatePartner } from "@/features/partner";
import type {
  CreateUserDto,
  UpdateUserDto,
  ListUsersQuery,
} from "@/features/user";
import {
  createUser,
  deleteUser,
  getUser,
  listUsers,
  updateUser,
} from "@/features/user";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const listAllUsers = makeAction(
  async (query: ListUsersQuery) => {
    const res = await listUsers(query);
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.partnerProfile.view],
    },
  },
);

export const createUserWithBaseInfo = makeAction(
  async (
    dto: Pick<
      CreateUserDto,
      "nickname" | "password" | "email" | "roles" | "ns"
    >,
  ) => {
    const created = await createUser(dto);
    revalidatePath(routes.apps.partnerProfile.index.path);
    return created;
  },
  {
    customErrorCodes: userErrCodes,
    permission: {
      requiredPermissions: [permissions.partnerProfile.create],
    },
  },
);

export const deleteUserById = makeAction(
  async (id: string) => {
    await deleteUser(id);
    revalidatePath(routes.apps.partnerProfile.index.path);
    return true;
  },
  {
    permission: {
      requiredPermissions: [permissions.partnerProfile.delete],
    },
  },
);

export const updqateUserById = makeAction(
  async (
    id: string,
    dto: Pick<UpdateUserDto, "nickname" | "password" | "email" | "roles">,
  ) => {
    const updated = await updateUser(id, dto);
    revalidatePath(routes.apps.partnerProfile.index.path);
    return updated;
  },
  {
    customErrorCodes: userErrCodes,
    permission: {
      requiredPermissions: [permissions.partnerProfile.edit],
    },
  },
);

export const getUserById = makeAction(
  async (id: string) => {
    return getUser(id);
  },
  {
    permission: {
      requiredPermissions: [permissions.partnerProfile.view],
    },
  },
);

export const listAllNamespaces = makeAction(
  async (parentScope: string) => {
    const res = await listNamespaces({
      limit: 1000,
      parent_scope: [parentScope],
    });
    return res.result;
  },
  {
    permission: {
      requiredPermissions: [permissions.partnerProfile.view],
    },
  },
);

export const deleteNamespaceById = makeAction(
  async (id: string) => {
    await deleteNamespace(id);
    revalidatePath(routes.apps.partnerProfile.index.path);
    return true;
  },
  {
    permission: {
      requiredPermissions: [permissions.partnerProfile.delete],
    },
  },
);

export const updqateNamespaceById = makeAction(
  async (
    id: string,
    dto: Pick<UpdateNamespaceDto, "name" | "registerDefaultRoles">,
  ) => {
    const updated = await updateNamespace(id, dto);
    revalidatePath(routes.apps.partnerProfile.namespace.show.path(id));
    return updated;
  },
  {
    customErrorCodes: namespaceErrCodes,
    permission: {
      requiredPermissions: [permissions.partnerProfile.edit],
    },
  },
);

export const crerateNamespaceWithParent = makeAction(
  async (
    dto: Pick<
      CreateNamespaceDto,
      "name" | "registerDefaultRoles" | "key" | "parent"
    >,
  ) => {
    const updated = await createNamespace(dto);
    revalidatePath(routes.apps.partnerProfile.index.path);
    return updated;
  },
  {
    customErrorCodes: namespaceErrCodes,
    permission: {
      requiredPermissions: [permissions.partnerProfile.create],
    },
  },
);

export const getNamespaceByIdOrNs = makeAction(
  async (IdOrNs: string) => {
    const namespace = await getNamespace(IdOrNs);
    return namespace;
  },
  {
    permission: {
      requiredPermissions: [permissions.partnerProfile.view],
    },
  },
);

export const getwdt = makeAction(
  async (scope: string) => {
    return getPartner(`loginNsKey:${scope}`);
  },
  {
    permission: {
      requiredPermissions: [permissions.wdt.view],
    },
  },
);

export const updateStoreById = makeAction(
  async (id: string, data) => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument -- any
    const res = await updatePartner(id, data);
    revalidatePath(routes.apps.partnerProfile.wdt.store.index.path);
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.wdt.edit],
    },
  },
);
export const updateWarehouseById = makeAction(
  async (id: string, data) => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument -- any
    const res = await updatePartner(id, data);
    revalidatePath(routes.apps.partnerProfile.wdt.warehouse.index.path);
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.wdt.edit],
    },
  },
);

export const getPartnerInfo = makeAction(
  async (scope: string) => {
    return getPartner(`loginNsKey:${scope}`);
  },
  {
    permission: {
      requiredPermissions: [permissions.partnerProfile.view],
    },
  },
);
