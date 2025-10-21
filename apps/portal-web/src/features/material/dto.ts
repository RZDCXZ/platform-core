import {
  Material as BaseMaterial,
  BomItem as BaseBomItem,
  MaterialResource as BaseMaterialResource,
} from "@haivivi/pms-sdk-ts-fetch";

import { Material, BomItem, MaterialResource } from "./type";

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
  };
}
