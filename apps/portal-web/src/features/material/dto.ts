import {
  Material as BaseMaterial,
  BomItem as BaseBomItem,
  MaterialResource as BaseMaterialResource,
  MaterialTexture,
  MaterialType,
  MaterialColor,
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

const colorName: Record<MaterialColor, string> = {
  A: "未指定",
  B: "黑色",
  C: "Red(红色)",
  D: "Volcano(橙红)",
  E: "Orange(橙色)",
  F: "Gold(金色)",
  G: "Yellow(黄色)",
  H: "Lime(草绿)",
  I: "Green(绿色)",
  J: "Cyan(青色)",
  K: "Blue(蓝色)",
  L: "Geek Blue(科技蓝)",
  M: "Purple(紫色)",
  N: "Magenta(洋红)",
  W: "白色",
  X: "混合色",
};

const colorValue: Record<MaterialColor, string> = {
  A: "#FFFFFF", // 未指定用白色
  B: "#000000", // 黑色
  C: "#f5222d", // 红色
  D: "#ff7a45", // 橙红
  E: "#fa8c16", // 橙色
  F: "#ffc53d", // 金色
  G: "#ffec3d", // 黄色
  H: "#a0d911", // 草绿
  I: "#389e0d", // 绿色
  J: "#13c2c2", // 青色
  K: "#0958d9", // 蓝色
  L: "#1d39c4", // 科技蓝
  M: "#722ed1", // 紫色
  N: "#c41d7f", // 洋红
  W: "#FFFFFF", // 白色
  X: "linear-gradient(130deg, rgba(255, 127, 227, 1) 19%, rgba(138, 214, 172, 1) 78%)", // 混合色（渐变）
};

const materialCategoryText: Record<string, string> = {
  "1": "整机及半成品",
  "2": "结构料",
  "3": "电子料",
  "4": "包装料",
  "5": "耗材",
};

export const materialTypeText: Record<MaterialType, string> = {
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

/**
 * 物料类型中文名称 → 代码的映射表
 * 例如：硬胶件 → 2101
 */
export const materialTypeNameToCode = new Map(
  Object.entries(materialTypeText).map(([code, name]) => [name, code])
);

export const toTextureName = (texture: MaterialTexture) => textureName[texture];

export const toColorName = (color: MaterialColor) => colorName[color];

export const toColorValue = (color: MaterialColor) => colorValue[color];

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

export const colorOptions = [
  { label: toColorName("A"), value: "A", color: toColorValue("A") },
  { label: toColorName("B"), value: "B", color: toColorValue("B") },
  { label: toColorName("C"), value: "C", color: toColorValue("C") },
  { label: toColorName("D"), value: "D", color: toColorValue("D") },
  { label: toColorName("E"), value: "E", color: toColorValue("E") },
  { label: toColorName("F"), value: "F", color: toColorValue("F") },
  { label: toColorName("G"), value: "G", color: toColorValue("G") },
  { label: toColorName("H"), value: "H", color: toColorValue("H") },
  { label: toColorName("I"), value: "I", color: toColorValue("I") },
  { label: toColorName("J"), value: "J", color: toColorValue("J") },
  { label: toColorName("K"), value: "K", color: toColorValue("K") },
  { label: toColorName("L"), value: "L", color: toColorValue("L") },
  { label: toColorName("M"), value: "M", color: toColorValue("M") },
  { label: toColorName("N"), value: "N", color: toColorValue("N") },
  { label: toColorName("W"), value: "W", color: toColorValue("W") },
  { label: toColorName("X"), value: "X", color: toColorValue("X") },
];

// 从 materialTypeText 自动生成选项，使用 toMaterialTypeName 保持一致性
export const materialTypeOptions = Object.keys(materialTypeText).map(
  (value) => ({
    label: toMaterialTypeName(value as MaterialType),
    value,
  }),
);

// 生成树结构的物料类型
export const getMaterialTypeTreeOptions = () => {
  const treeOptions: Array<{
    label: string;
    value: string;
    children: Array<{ label: string; value: string }>;
  }> = [];
  // 遍历所有大类
Object.entries(materialCategoryText).forEach(
    ([categoryKey, categoryLabel]) => {
      const children: Array<{ label: string; value: string }> = [];
      // 找到属于当前大类的所有小类
   Object.entries(materialTypeText).forEach(([typeKey, typeLabel]) => {
        if (typeKey.startsWith(categoryKey)) {
          children.push({
            label: typeLabel,
            value: typeKey,
          });
        }
      });
      // 只有当存在子项时才添加到大类中
      if (children.length > 0) {
        treeOptions.push({
          label: categoryLabel,
          value: categoryKey,
          children,
        });
      }
    },
  );
  return treeOptions;
};
export const materialTypeTreeOptions = getMaterialTypeTreeOptions();
