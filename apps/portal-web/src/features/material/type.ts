import { Supplier } from "@/features/supplier";

export interface MaterialResource {
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  url: string;
  name: string;
}

export interface BomItem {
  material: Material;
  quantity: number;
}

export type MaterialColor =
  | "A"
  | "B"
  | "C"
  | "D"
  | "E"
  | "F"
  | "G"
  | "H"
  | "I"
  | "J"
  | "K"
  | "L"
  | "M"
  | "N"
  | "W"
  | "X";

export type MaterialTexture =
  | "AAA"
  | "ABS"
  | "PES"
  | "PPC"
  | "LIB"
  | "ALM"
  | "SLC"
  | "NLP"
  | "NYL"
  | "PVC"
  | "PPR"
  | "STK";

export type MaterialType =
  | "1101"
  | "1201"
  | "1301"
  | "1401"
  | "2101"
  | "2102"
  | "2103"
  | "2104"
  | "2201"
  | "2202"
  | "2203"
  | "2301"
  | "2302"
  | "2303"
  | "2304"
  | "2401"
  | "2501"
  | "3101"
  | "3102"
  | "3103"
  | "3104"
  | "3105"
  | "3201"
  | "3202"
  | "3203"
  | "3204"
  | "3205"
  | "3301"
  | "3302"
  | "3303"
  | "3304"
  | "3305"
  | "3306"
  | "3307"
  | "3401"
  | "3501"
  | "4101"
  | "4102"
  | "4103"
  | "4104"
  | "5101";

export interface Material {
  type: MaterialType;
  texture?: MaterialTexture | null;
  color?: MaterialColor | null;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  archived?: boolean;
  archiveAt?: Date;
  picture?: string;
  name: string;
  code: string;
  week?: Date;
  description?: string;
  remark?: string;
  bom: Array<BomItem>;
  resources: Array<MaterialResource>;
  suppliers?: Supplier[];
}

// 列表查询参数
export type ListMaterialQuery = {
  count?: boolean;
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  archived?: boolean;
  code?: string;
  createAt_gt?: Date;
  createAt_gte?: Date;
  createAt_lt?: Date;
  createAt_lte?: Date;
  id?: Array<string>;
  name?: string;
  name_like?: string;
  q?: string;
  supplierIds?: Array<string>;
  type?: MaterialType;
  updateAt_gt?: Date;
  updateAt_gte?: Date;
  updateAt_lt?: Date;
  updateAt_lte?: Date;
};

export interface UpdateMaterialDto {
  description?: string;
  name?: string;
  picture?: string;
  archived?: boolean;
  archiveAt?: Date;
  remark?: string;
  texture?: MaterialTexture | null;
  color?: MaterialColor | null;
  supplierIds?: string[];
}

export interface AddBomDto {
  materialId: string;
  quantity: number;
}

export interface CreateMaterialDto {
  name: string;
  type: MaterialType;
  code?: string;
  week?: Date;
}

export interface UpdateBomDto {
  quantity?: number;
}
