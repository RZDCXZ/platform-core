"use server";

import { pms } from "@/lib/sdk";
import { IResponsePaginated } from "@/types/actions";

import { toSupplier } from "./dto";

import type {
  ListSupplierQuery,
  Supplier,
  CreateSupplierDto,
  UpdateSupplierDto,
} from "./type";

export async function listSuppliers(
  query: ListSupplierQuery = {},
): Promise<IResponsePaginated<Supplier>> {
  const { limit, offset, sort, ...filter } = query;
  const res = await pms.listSupplier({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toSupplier),
    total: _total !== null ? Number(_total) : 0,
  };
}

export async function deleteSupplier(id: string): Promise<void> {
  const res = await pms.deleteSupplier({
    path: {
      supplierId: id,
    },
  });
  return res.data;
}

export async function createSupplier(
  supplier: CreateSupplierDto,
): Promise<Supplier> {
  const res = await pms.createSupplier({
    body: supplier,
  });
  return toSupplier(res.data);
}

export async function updateSupplier(
  id: string,
  supplier: UpdateSupplierDto,
): Promise<Supplier> {
  const res = await pms.updateSupplier({
    path: {
      supplierId: id,
    },
    body: supplier,
  });
  return res.data;
}
