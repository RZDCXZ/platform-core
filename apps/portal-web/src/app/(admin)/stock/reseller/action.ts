'use server';

import { revalidatePath } from 'next/cache';

import { resellerErrCodes } from '@/constants';
import {
  createReseller,
  deleteReseller,
  getReseller,
  listReseller,
  updateReseller,
} from '@/features/reseller';
import type {
  CreateResellerDto,
  ListResellerQuery,
  UpdateResellerDto,
} from '@/features/reseller';
import { makeAction } from '@/lib/action';
import { permissions, routes } from '@/lib/routes';

export const listResellerByPartner = makeAction(
  async (query: ListResellerQuery) => {
    const res = await listReseller(query);
    return res;
  },
  {
    permission: {
      requiredRoles: permissions.reseller.view,
    },
  },
);

export const createResellerWithBaseInfo = makeAction(
  async (dto: Pick<CreateResellerDto, 'name' | 'bu'>) => {
    const created = await createReseller(dto);
    revalidatePath(routes.apps.stock.reseller.index.path);
    return created;
  },
  {
    customErrorCodes: resellerErrCodes,
    permission: {
      requiredRoles: permissions.reseller.create,
    },
  },
);

export const deleteResellerById = makeAction(
  async (id: string) => {
    await deleteReseller(id);
    revalidatePath(routes.apps.stock.reseller.index.path);
    return true;
  },
  {
    permission: {
      requiredRoles: permissions.reseller.delete,
    },
  },
);

export const updateResellerById = makeAction(
  async (id: string, dto: Pick<UpdateResellerDto, 'name' | 'bu'>) => {
    const updated = await updateReseller(id, dto);
    revalidatePath(routes.apps.stock.reseller.index.path);
    return updated;
  },
  {
    customErrorCodes: resellerErrCodes,
    permission: {
      requiredRoles: permissions.reseller.edit,
    },
  },
);

export const getResellerById = makeAction(
  async (id: string) => {
    return getReseller(id);
  },
  {
    permission: {
      requiredRoles: permissions.reseller.view,
    },
  },
);
