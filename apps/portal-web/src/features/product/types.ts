export interface Product {
  name: string;
  spu?: string;
  sku: string;
  code?: string;
  model?: string;
  barcode?: string;
  picture?: string;
  id: string;
  createAt?: Date;
  updateAt?: Date;
}

export interface ListProductQuery {
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  barcode?: string;
  code?: string;
  id?: string[];
  model?: string;
  name?: string;
  name_like?: string;
  sku?: string[];
  spu?: string;
}
