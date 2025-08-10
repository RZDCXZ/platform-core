export interface Asset {
  mimeType?: string;
  url?: string;
  settings?: string;
}

export interface MediaAssets {
  image?: Asset;
  mp4?: Asset;
  riv?: Asset;
  gif?: Asset;
}

export interface ProductMediaAssets {
  focusIcon?: MediaAssets;
  icon?: MediaAssets;
  greyIcon?: MediaAssets;
  portrait?: MediaAssets;
  portraitAlt?: MediaAssets;
  pairing?: MediaAssets;
}

export interface Product {
  name: string;
  spu?: string;
  sku: string;
  code?: string;
  model?: string;
  barcode?: string;
  picture?: string;
  bu?: string;
  themeCssColor?: string;
  capatibilities?: string[];
  guaranteeDays?: number;
  media?: ProductMediaAssets;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
}

export interface ListProductQuery {
  count?: boolean;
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

export interface CreateProductDto {
  name: string;
  spu?: string;
  sku: string;
  code?: string;
  model?: string;
  barcode?: string;
  picture?: string;
  bu?: string;
  themeCssColor?: string;
  capatibilities?: string[];
  guaranteeDays?: number;
  media?: ProductMediaAssets;
}

export interface UpdateProductDto {
  name?: string;
  spu?: string;
  sku?: string;
  code?: string;
  model?: string;
  barcode?: string;
  picture?: string;
  bu?: string;
  themeCssColor?: string;
  capatibilities?: string[];
  guaranteeDays?: number;
  media?: ProductMediaAssets;
}

export interface ListProductByPolicyQuery extends ListProductQuery {
  scope: string[];
}
