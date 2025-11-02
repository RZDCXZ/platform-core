import { Supplier as BaseSupplier } from "@haivivi/pms-sdk-ts-fetch";

import { Supplier } from "./type";

export function toSupplier(supplier: BaseSupplier): Supplier {
  return {
    id: supplier.id,
    createAt: supplier.createAt,
    updateAt: supplier.updateAt,
    createBy: supplier.createBy,
    updateBy: supplier.updateBy,
    name: supplier.name,
  };
}
