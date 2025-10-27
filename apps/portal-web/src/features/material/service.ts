"use server";

import { pms } from "@/lib/sdk";
import { IResponsePaginated } from "@/types/actions";

import { toMaterial, toMaterialResource } from "./dto";
import {
  ListMaterialQuery,
  Material,
  MaterialResource,
  UpdateMaterialDto,
  AddBomDto,
  BomItem,
  UpdateBomDto,
  CreateMaterialDto,
  MaterialType,
} from "./type";

/**
 * 获取物料列表
 */
export async function listMaterials(
  query: ListMaterialQuery = {},
): Promise<IResponsePaginated<Material>> {
  const { limit, offset, sort, ...filter } = query;
  const res = await pms.listMaterials({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toMaterial),
    total: _total !== null ? Number(_total) : 0,
  };
}

export async function updateMaterial(
  id: string,
  dto: UpdateMaterialDto,
): Promise<Material> {
  const res = await pms.updateMaterial({
    path: {
      materialId: id,
    },
    body: dto,
  });
  return toMaterial(res.data);
}

export async function deleteMaterial(id: string) {
  await pms.deleteMaterial({
    path: {
      materialId: id,
    },
  });
}

/**
 * 添加物料资源
 */
export async function addMaterialResource(
  materialId: string,
  dto: { url: string; name: string },
): Promise<MaterialResource> {
  const res = await pms.addMaterialResource({
    path: {
      materialId,
    },
    body: dto,
  });
  return toMaterialResource(res.data);
}

/**
 * 删除物料资源
 */
export async function deleteMaterialResource(
  materialId: string,
  resourceId: string,
): Promise<void> {
  await pms.deleteMaterialResource({
    path: {
      materialId,
      resourceId,
    },
  });
}

export async function addMaterialBomItem(id: string, dto: AddBomDto) {
  const res = await pms.addMaterialBomItem({
    path: {
      materialId: id,
    },
    body: dto,
  });
  return res.data;
}

export async function deleteMaterialBomItem(
  materialId: string,
  bomItemMid: string,
) {
  await pms.deleteMaterialBomItem({
    path: {
      materialId: materialId,
      bomItemMid: bomItemMid,
    },
  });
}

export async function createMaterial(
  data: CreateMaterialDto,
): Promise<Material> {
  const res = await pms.createMaterial({
    body: data,
  });
  return toMaterial(res.data);
}

/**
 * 更新子物料
 */
export async function updateBom(
  materialId: string,
  bomItemMid: string,
  dto: UpdateBomDto,
): Promise<BomItem> {
  const res = await pms.updateMaterialBomItem({
    path: {
      materialId,
      bomItemMid,
    },
    body: dto,
  });
  return res.data;
}

export async function suggestCode(type: MaterialType): Promise<string> {
  const res = await pms.suggestCode({
    query: {
      type: type,
    },
  });
  return res.data.code;
}
