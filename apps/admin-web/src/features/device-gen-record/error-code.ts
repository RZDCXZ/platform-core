import { partnerSearchItems } from "src/containers/portal/partner/partner.search";

export const apiErrorMap: { [key: string]: { [key: string]: string } } = {
  PRODUCT_NOT_FOUND: {
    productId: "产品不存在",
  },
  DEVICE_SERIES_NOT_FOUND: {
    seriesId: "系列不存在",
  },
  DEVICE_MANUFACTURE_NOT_FOUND: {
    mfrId: "制造商不存在",
  },
  DEVICE_SELLER_NOT_FOUND: {
    sellerId: "销售渠道不存在",
  },
};
