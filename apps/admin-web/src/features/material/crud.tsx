import {
  AddBomDto,
  ListMaterialsRequest,
  MaterialColor,
  MaterialResource,
  MaterialTexture,
  MaterialType,
} from '@haivivi/pms-sdk-ts';

import { useQuery } from 'src/lib/react-api';
import { pms } from 'src/services';

/**
 * Api Error
 */
export const materialApiErrorMap: { [key: string]: { [key: string]: string } } = {
  DUPLICATE: {
    code: '物料号重复，请重新输入',
  },
};

/**
 * 获取物料列表
 * @param req 物料列表请求参数
 * @returns [state, listMaterials]
 */
export const useMaterialList = (req: ListMaterialsRequest = {}) => {
  const [state, listMaterials] = useQuery(pms.listMaterials, req);
  return [state, listMaterials] as const;
};

/**
 * 获取物料详情
 * @param req 物料详情请求参数
 * @returns [state, getMaterial]
 */
export const useMaterial = (id: string) => {
  const [state, getMaterial] = useQuery(pms.getMaterial, { materialId: id });
  return [state, getMaterial] as const;
};

/**
 * 物料分类
 */
export const materialTypeUiList = [
  { value: MaterialType.AA, text: '未指定' },
  { value: MaterialType.FG, text: '商品成品' },
  { value: MaterialType.EC, text: '电子器件' },
  { value: MaterialType.FT, text: '毛绒材料' },
  { value: MaterialType.DA, text: '装饰配件' },
  { value: MaterialType.BP, text: '电池电源' },
  { value: MaterialType.AP, text: '组装部件' },
  { value: MaterialType.PM, text: '包装材料' },
  { value: MaterialType.PD, text: '产品文档' },
];
export const toMaterialTypeText = (value: MaterialType) => {
  const item = materialTypeUiList.find((item) => item.value === value);
  return item ? item.text : '--';
};
export const toMaterialTypeValue = (text: string) => {
  const item = materialTypeUiList.find((item) => item.text === text);
  return item ? item.value : '';
};
export const materialTypeTextList = materialTypeUiList.map((item) => item.text);

/**
 * 物料材质
 */
export const materialTextureUiList = [
  { value: MaterialTexture.AAA, text: '未指定' },
  { value: MaterialTexture.ABS, text: 'ABS塑料' },
  { value: MaterialTexture.PES, text: '聚酯纤维布' },
  { value: MaterialTexture.PPC, text: 'PP棉' },
  { value: MaterialTexture.LIB, text: '锂电池' },
  { value: MaterialTexture.ALM, text: '铝合金' },
  { value: MaterialTexture.SLC, text: '硅胶' },
  { value: MaterialTexture.NLP, text: '无铅涂料' },
  { value: MaterialTexture.NYL, text: '尼龙材料' },
  { value: MaterialTexture.PVC, text: 'PVC包装膜' },
  { value: MaterialTexture.PPR, text: '纸' },
  { value: MaterialTexture.STK, text: '贴纸' },
];
export const toMaterialTextureText = (value: MaterialTexture) => {
  const item = materialTextureUiList.find((item) => item.value === value);
  return item ? item.text : '--';
};

/**
 * 物料颜色
 */
export const materialColorUiList = [
  { value: MaterialColor.A, text: '未指定', color: '' },
  { value: MaterialColor.B, text: '黑色', color: '#000000' },
  { value: MaterialColor.C, text: 'Red (红色)', color: '#f5222d' },
  { value: MaterialColor.D, text: 'Volcano (橙红)', color: '#ff7a45' },
  { value: MaterialColor.E, text: 'Orange (橙色)', color: '#fa8c16' },
  { value: MaterialColor.F, text: 'Gold (金色)', color: '#ffc53d' },
  { value: MaterialColor.G, text: 'Yellow (黄色)', color: '#ffec3d' },
  { value: MaterialColor.H, text: 'Lime (草绿)', color: '#a0d911' },
  { value: MaterialColor.I, text: 'Green (绿色)', color: '#389e0d' },
  { value: MaterialColor.J, text: 'Cyan (青色)', color: '#13c2c2' },
  { value: MaterialColor.K, text: 'Blue (蓝色)', color: '#0958d9' },
  { value: MaterialColor.L, text: 'Geek Blue (科技蓝)', color: '#1d39c4' },
  { value: MaterialColor.M, text: 'Purple (紫色)', color: '#722ed1' },
  { value: MaterialColor.N, text: 'Magenta (洋红)', color: '#c41d7f' },
  { value: MaterialColor.W, text: '白色', color: '' },
  { value: MaterialColor.X, text: '混合色', color: '' },
];
export const toMaterialColorText = (value: MaterialColor) => {
  const item = materialColorUiList.find((item) => item.value === value);
  return item ? item.text : '--';
};
export const toMaterialColorColor = (value: MaterialColor) => {
  return materialColorUiList.find((item) => item.value === value)?.color;
};

/**
 * 获取子物料列表
 * @param materialId 物料ID
 * @returns [state, listMaterials]
 */
export const useMaterialBomItemList = (materialId: string) => {
  const [state, listMaterialBom] = useQuery(pms.listMaterialBomItems, { materialId });
  return [state, listMaterialBom] as const;
};

/**
 * 批量添加子物料
 * @param materialId 物料ID
 * @param bomList 子物料列表
 * @returns Promise
 */
export const addMaterialBomItemBatch = async (materialId: string, bomList: AddBomDto[]) => {
  return Promise.all(bomList.map((bom) => pms.addMaterialBomItem({ materialId, body: bom })));
};

/**
 * 获取资源列表
 * @param materialId 物料ID
 * @returns [state, listMaterials]
 */
export const useMaterialResourceList = (materialId: string) => {
  const [state, listMaterialResources] = useQuery(pms.listMaterialResources, { materialId });
  return [state, listMaterialResources] as const;
};

/**
 * 批量添加资源
 * @param materialId 物料ID
 * @param resources 资源列表
 * @returns Promise
 */
export const addMaterialResourceBatch = async (materialId: string, resources: MaterialResource[]) => {
  return Promise.all(resources.map((resource) => pms.addMaterialResource({ materialId, body: resource })));
};
