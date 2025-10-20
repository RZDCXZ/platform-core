import { pms } from "@/lib/sdk";
import { IResponsePaginated } from "@/types/actions";

import { toSupplier } from "./dto";

import type { ListSupplierQuery, Supplier } from "./type";

export async function listSuppliers(
  query: ListSupplierQuery = {}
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
