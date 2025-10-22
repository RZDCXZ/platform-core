import {
  Material as BaseMaterial,
  BomItem as BaseBomItem,
  MaterialResource as BaseMaterialResource,
  MaterialTexture,
} from "@haivivi/pms-sdk-ts-fetch";

import { toSupplier } from "@/features/supplier";

import { Material, BomItem, MaterialResource } from "./type";

const textureName: Record<MaterialTexture, string> = {
  AAA: "未指定",
  ABS: "ABS塑料",
  PES: "聚酯纤维布",
  PPC: "PP棉",
  LIB: "锂电池",
  ALM: "铝合金",
  SLC: "硅胶",
  NLP: "无铅涂料",
  NYL: "尼龙材料",
  PVC: "PVC包装膜",
  PPR: "纸",
  STK: "贴纸",
};

export const toTextureName = (texture: MaterialTexture) => textureName[texture];

export function toBomItem(bomItem: BaseBomItem): BomItem {
  return {
    material: toMaterial(bomItem.material),
    quantity: bomItem.quantity,
  };
}

export function toMaterialResource(
  materialResource: BaseMaterialResource,
): MaterialResource {
  return {
    id: materialResource.id,
    url: materialResource.url,
    createAt: materialResource.createAt,
    updateAt: materialResource.updateAt,
    createBy: materialResource.createBy,
    updateBy: materialResource.updateBy,
    name: materialResource.name,
  };
}

export function toMaterial(material: BaseMaterial): Material {
  return {
    type: material.type,
    texture: material.texture,
    color: material.color,
    id: material.id,
    createAt: material.createAt,
    updateAt: material.updateAt,
    createBy: material.createBy,
    updateBy: material.updateBy,
    archived: material.archived,
    archiveAt: material.archiveAt,
    picture: material.picture,
    name: material.name,
    code: material.code,
    week: material.week,
    description: material.description,
    remark: material.remark,
    bom: material.bom?.map(toBomItem) ?? [],
    resources: material.resources?.map(toMaterialResource) ?? [],
    suppliers: material.suppliers?.map(toSupplier),
  };
}

export const textureOptions = [
  { label: toTextureName("AAA"), value: "AAA" },
  { label: toTextureName("ABS"), value: "ABS" },
  { label: toTextureName("PES"), value: "PES" },
  { label: toTextureName("PPC"), value: "PPC" },
  { label: toTextureName("LIB"), value: "LIB" },
  { label: toTextureName("ALM"), value: "ALM" },
  { label: toTextureName("SLC"), value: "SLC" },
  { label: toTextureName("NLP"), value: "NLP" },
  { label: toTextureName("NYL"), value: "NYL" },
  { label: toTextureName("PVC"), value: "PVC" },
  { label: toTextureName("PPR"), value: "PPR" },
  { label: toTextureName("STK"), value: "STK" },
];
