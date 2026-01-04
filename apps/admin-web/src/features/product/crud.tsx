import { ListProductsRequest } from "@haivivi/pms-sdk-ts";

import { useQuery } from "src/lib/react-api";
import { pms } from "src/services";

export const productApiErrorMap: { [key: string]: { [key: string]: string } } = {
  DUPLICATE: {
    code: "物料号已存在",
  },
};

/**
 * 获取商品列表
 * @param req 商品列表请求参数
 * @returns [state, listProduct]
 */
export const useProductList = (req: ListProductsRequest = {}) => {
  const [state, listProduct] = useQuery(pms.listProducts, req);
  return [state, listProduct] as const;
};

export const useProduct = (productId: string) => {
  const [state, getProduct] = useQuery(pms.getProduct, { productId });
  return [state, getProduct] as const;
};

export const productCapatibilityUiList = [
  { value: "brightness", text: "亮度" },
  { value: "light_mode", text: "发光模式" },
  { value: "volume", text: "音量" },
];
export const toProductCapatibilityText = (bility: string) =>
  productCapatibilityUiList.find((item) => item.value === bility)?.text || bility;
