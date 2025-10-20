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
  | "FG"
  | "EC"
  | "FT"
  | "DA"
  | "BP"
  | "AP"
  | "PM"
  | "PD"
  | "AA";

export interface Material {
  type: MaterialType;
  texture: MaterialTexture;
  color: MaterialColor;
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
  week: number;
  description?: string;
  bom: Array<BomItem>;
  resources: Array<MaterialResource>;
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
}
