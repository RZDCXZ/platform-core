import type { Material } from "@/features/material";

/**
 * BOM 选项类型
 */
export interface BomOption {
  label: string;
  value: string;
}

/**
 * 构建 childId -> Set<parentId> 的映射关系
 * 用于高效向上查找祖先
 */
export function buildChildToParentsMap(
  materials: Material[],
): Map<string, Set<string>> {
  const map = new Map<string, Set<string>>();
  for (const m of materials) {
    const bomList = m.bom || [];
    for (const b of bomList) {
      const childId = b.material.id;
      if (!map.has(childId)) map.set(childId, new Set());
      map.get(childId)!.add(m.id);
    }
  }
  return map;
}

/**
 * 递归检查物料是否在指定物料的所有子物料中（包括子子物料）
 */
export function isMaterialInBomTree(
  targetMaterialId: string,
  bomList: Material["bom"],
  visited = new Set<string>(),
): boolean {
  if (!bomList || bomList.length === 0) return false;

  for (const bomItem of bomList) {
    const id = bomItem.material.id;
    if (visited.has(id)) continue;
    visited.add(id);
    if (id === targetMaterialId) return true;
    if (bomItem.material.bom && bomItem.material.bom.length > 0) {
      if (
        isMaterialInBomTree(
          targetMaterialId,
          bomItem.material.bom,
          new Set(visited),
        )
      ) {
        return true;
      }
    }
  }
  return false;
}

/**
 * 获取某物料的所有祖先 id（向上遍历，查找所有包含该物料为子项的物料）
 */
export function getAllAncestors(
  startId: string,
  childToParents: Map<string, Set<string>>,
): Set<string> {
  const ancestors = new Set<string>();
  const stack: string[] = [startId];
  while (stack.length) {
    const cur = stack.pop()!;
    const parents = childToParents.get(cur);
    if (!parents) continue;
    for (const p of Array.from(parents)) {
      if (p === startId) continue; // 不把自身算作祖先
      if (!ancestors.has(p)) {
        ancestors.add(p);
        stack.push(p);
      }
    }
  }
  return ancestors;
}

/**
 * 获取过滤后的 BOM 选项（用于选择子物料）
 * 排除当前物料、已存在的 BOM 和会造成循环依赖的物料
 */
export function getFilteredBomOptionsUtil(
  materialId: string,
  currentBomList: Material["bom"] | undefined,
  bomOptions: BomOption[],
  materialMap: Map<string, Material>,
  childToParents: Map<string, Set<string>>,
): BomOption[] {
  const currentIds = new Set(
    (currentBomList || []).map((item) => item.material.id),
  );
  // 计算当前物料的所有祖先，避免把祖先作为子物料选择
  const ancestorsOfCurrent = getAllAncestors(materialId, childToParents);

  return bomOptions.filter((item) => {
    if (item.value === materialId) return false; // 排除自身
    if (currentIds.has(item.value)) return false; // 排除已选子物料
    if (ancestorsOfCurrent.has(item.value)) return false; // 排除祖先

    const targetMaterial = materialMap.get(item.value);
    if (targetMaterial?.bom?.length) {
      const isInBomTree = isMaterialInBomTree(materialId, targetMaterial.bom);
      if (isInBomTree) {
        return false; // 避免循环依赖和选择祖先物料
      }
    }
    return true;
  });
}
