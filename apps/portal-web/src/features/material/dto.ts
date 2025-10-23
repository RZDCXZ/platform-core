import {
  Material as BaseMaterial,
  BomItem as BaseBomItem,
  MaterialResource as BaseMaterialResource,
  MaterialTexture,
  MaterialType,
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

const materialCategoryText: Record<string, string> = {
  "1": "整机及半成品",
  "2": "结构料",
  "3": "电子料",
  "4": "包装料",
  "5": "耗材",
};

const materialTypeText: Record<MaterialType, string> = {
  "1101": "整机（含包装）",
  "1201": "整机（非包装裸机）",
  "1301": "半成品（内部组件）",
  "1401": "Dummy-Set",
  "2101": "硬胶件",
  "2102": "软胶件",
  "2103": "双射件",
  "2104": "Insert件",
  "2201": "冲压件",
  "2202": "机加件",
  "2203": "压铸件",
  "2301": "木质类",
  "2302": "玻璃陶瓷类",
  "2303": "皮草布艺类",
  "2304": "纸质类",
  "2401": "辅料（泡棉双面胶等）",
  "2501": "紧固件类",
  "3101": "PCBA",
  "3102": "PCB",
  "3103": "芯片",
  "3104": "模组",
  "3105": "摄像头类",
  "3201": "电阻",
  "3202": "电容",
  "3203": "电感",
  "3204": "二极管类",
  "3205": "三极管类",
  "3301": "连接器类",
  "3302": "传感器类",
  "3303": "开关按键类",
  "3304": "显示屏类",
  "3305": "电机类",
  "3306": "Speaker,Mic",
  "3307": "天线类",
  "3401": "电池",
  "3501": "整机内导线",
  "4101": "包材",
  "4102": "说明书类",
  "4103": "标签类",
  "4104": "附件类",
  "5101": "耗材",
};

export const toTextureName = (texture: MaterialTexture) => textureName[texture];

// 小类转显示名：并在有大类时加"大类/小类";未定义时回退为原始值
export const toMaterialTypeName = (type: MaterialType | string): string => {
  const key = String(type);
  const small = (materialTypeText as Record<string, string>)[key] ?? key; // 未定义用原值
  const big = materialCategoryText[key.charAt(0)];
  return big ? `${big}/${small}` : small;
};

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

// 从 materialTypeText 自动生成选项，使用 toMaterialTypeName 保持一致性
export const materialTypeOptions = Object.keys(materialTypeText).map(
  (value) => ({
    label: toMaterialTypeName(value as MaterialType),
    value,
  }),
);
