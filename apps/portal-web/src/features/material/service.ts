"use server";

import { pms } from "@/lib/sdk";
import { IResponsePaginated } from "@/types/actions";

import { toMaterial } from "./dto";
import { AddBomDto, CreateMaterialDto, ListMaterialQuery, Material, UpdateMaterialDto } from "./type";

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

export async function addMaterialBomItem(
  id: string,
  dto: AddBomDto,
) {
  await pms.addMaterialBomItem({
    path: {
      materialId: id,
    },
    body: dto,
  });
}

export async function deleteMaterialBomItem(
  materialId: string,
  bomItemMid: string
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
