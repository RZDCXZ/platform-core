import {
  Character,
  getCharacter,
  listCharacters,
} from "@haivivi/pal-sdk-ts-fetch";
import {
  DeviceGenRecord,
  DeviceMfr,
  DeviceSeller,
  DeviceSeries,
  getDeviceGenRecord,
  getDeviceMfr,
  getDeviceSeller,
  getDeviceSeries,
  getProduct,
  getReseller,
  listDeviceGenRecords,
  listDeviceMfrs,
  listDeviceSellers,
  listDeviceSeries,
  listProducts,
  listReseller,
  Product,
  Reseller,
} from "@haivivi/pms-sdk-ts-fetch";

import { errCodes } from "src/common";
import { PartnerService } from "src/partner";

import { ResourcePolicyListResult } from "./dto/resource-policy-list-result.dto";
import {
  ResourcePolicyResourceType,
  ResourcePolicyScopeLevel,
} from "./entities/resource-policy.entity";

/**
 * 基础处理器接口
 */
export interface BaseHandler {
  errorCode: string;
  errorMessage: string;
}

/**
 * 资源配置映射接口
 */
export interface ResourceHandler extends BaseHandler {
  getResource: (resourceId: string) => Promise<any>;
  listResource: (resourceIds: string[]) => Promise<any>;
  nameField: string;
  filterBuilder: (resource: any) => string[];
  resultField: keyof ResourcePolicyListResult; // 结果对象中的字段名
}

/**
 * 范围配置映射接口
 */
export interface ScopeHandler extends BaseHandler {
  getScope: (scope: string, partnerService: PartnerService) => Promise<any>;
}

/**
 * 资源处理器配置映射
 */
export const RESOURCE_HANDLERS: Record<
  ResourcePolicyResourceType,
  ResourceHandler
> = {
  [ResourcePolicyResourceType.CHARACTER]: {
    getResource: async (resourceId: string) => {
      const response = await getCharacter({
        path: { characterId: resourceId },
      });
      return response.data;
    },
    listResource: async (resourceIds: string[]) => {
      const response = await listCharacters({
        query: { id: resourceIds, _limit: resourceIds.length },
      });
      return response;
    },
    errorCode: errCodes.CHARACTER_NOT_FOUND,
    errorMessage: "Character",
    nameField: "name",
    resultField: "character",
    filterBuilder: (resource: Character) => [
      `type:${resource.type}`,
      ...(resource.tags?.map((v: any) => `tagId:${v.id}`) || []),
    ],
  },
  [ResourcePolicyResourceType.DEVICE_SERIES]: {
    getResource: async (resourceId: string) => {
      const response = await getDeviceSeries({
        path: { searchCriteria: resourceId },
      });
      return response.data;
    },
    listResource: async (resourceIds: string[]) => {
      const response = await listDeviceSeries({
        query: { id: resourceIds, _limit: resourceIds.length },
      });
      return response;
    },
    errorCode: errCodes.DEVICE_SERIES_NOT_FOUND,
    errorMessage: "DeviceSeries",
    nameField: "seriesName",
    resultField: "deviceSeries",
    filterBuilder: (resource: DeviceSeries) => {
      const filters: string[] = [];
      if (resource.seriesName)
        filters.push(`seriesName:${resource.seriesName}`);
      if (resource.seriesNo) filters.push(`seriesNo:${resource.seriesNo}`);
      return filters;
    },
  },
  [ResourcePolicyResourceType.PRODUCT]: {
    getResource: async (resourceId: string) => {
      const response = await getProduct({ path: { productId: resourceId } });
      return response.data;
    },
    listResource: async (resourceIds: string[]) => {
      const response = await listProducts({
        query: { id: resourceIds, _limit: resourceIds.length },
      });
      return response;
    },
    errorCode: errCodes.PRODUCT_NOT_FOUND,
    errorMessage: "Product",
    nameField: "name",
    resultField: "product",
    filterBuilder: (resource: Product) => {
      const filters: string[] = [];
      if (resource.name) filters.push(`name:${resource.name}`);
      if (resource.model) filters.push(`model:${resource.model}`);
      if (resource.sku) filters.push(`sku:${resource.sku}`);
      if (resource.barcode) filters.push(`barcode:${resource.barcode}`);
      return filters;
    },
  },
  [ResourcePolicyResourceType.RESELLER]: {
    getResource: async (resourceId: string) => {
      const response = await getReseller({ path: { resellerId: resourceId } });
      return response.data;
    },
    listResource: async (resourceIds: string[]) => {
      const response = await listReseller({
        query: { id: resourceIds, _limit: resourceIds.length },
      });
      return response;
    },
    errorCode: errCodes.RESELLER_NOT_FOUND,
    errorMessage: "Reseller",
    nameField: "name",
    resultField: "reseller",
    filterBuilder: (resource: Reseller) => {
      const filters: string[] = [];
      if (resource.name) filters.push(`name:${resource.name}`);
      return filters;
    },
  },
  [ResourcePolicyResourceType.DEVICE_SELLER]: {
    getResource: async (resourceId: string) => {
      const response = await getDeviceSeller({
        path: { searchCriteria: resourceId },
      });
      return response.data;
    },
    listResource: async (resourceIds: string[]) => {
      const response = await listDeviceSellers({
        query: { id: resourceIds, _limit: resourceIds.length },
      });
      return response;
    },
    errorCode: errCodes.DEVICE_SELLER_NOT_FOUND,
    errorMessage: "DeviceSeller",
    nameField: "sellerName",
    resultField: "deviceSeller",
    filterBuilder: (resource: DeviceSeller) => {
      const filters: string[] = [];
      if (resource.sellerName)
        filters.push(`sellerName:${resource.sellerName}`);
      if (resource.sellerNo) filters.push(`sellerNo:${resource.sellerNo}`);
      return filters;
    },
  },
  [ResourcePolicyResourceType.DEVICE_GEN_RECORD]: {
    getResource: async (resourceId: string) => {
      const response = await getDeviceGenRecord({
        path: { deviceGenRecordId: resourceId },
      });
      return response.data;
    },
    listResource: async (resourceIds: string[]) => {
      const response = await listDeviceGenRecords({
        query: { id: resourceIds, _limit: resourceIds.length },
      });
      return response;
    },
    errorCode: errCodes.DEVICE_GEN_RECORD_NOT_FOUND,
    errorMessage: "DeviceGenRecord",
    nameField: "mfrWeek",
    resultField: "deviceGenRecord",
    filterBuilder: (resource: DeviceGenRecord) => {
      const filters: string[] = [];
      if (resource.mfr?.id) filters.push(`mfrId:${resource.mfr.id}`);
      if (resource.series?.id) filters.push(`seriesId:${resource.series.id}`);
      if (resource.seller?.id) filters.push(`sellerId:${resource.seller.id}`);
      if (resource.sku) filters.push(`sku:${resource.sku}`);
      return filters;
    },
  },
  [ResourcePolicyResourceType.DEVICE_MFR]: {
    getResource: async (resourceId: string) => {
      const response = await getDeviceMfr({
        path: { searchCriteria: resourceId },
      });
      return response.data;
    },
    listResource: async (resourceIds: string[]) => {
      const response = await listDeviceMfrs({
        query: { id: resourceIds, _limit: resourceIds.length },
      });
      return response;
    },
    errorCode: errCodes.DEVICE_MANUFACTURE_NOT_FOUND,
    errorMessage: "DeviceMfr",
    nameField: "mfrName",
    resultField: "deviceMfr",
    filterBuilder: (resource: DeviceMfr) => {
      const filters: string[] = [];
      if (resource.mfrName) filters.push(`mfrName:${resource.mfrName}`);
      if (resource.mfrNo) filters.push(`mfrNo:${resource.mfrNo}`);
      return filters;
    },
  },
};

/**
 * 范围处理器配置映射
 */
export const SCOPE_HANDLERS: Record<ResourcePolicyScopeLevel, ScopeHandler> = {
  [ResourcePolicyScopeLevel.PARTNER]: {
    errorCode: errCodes.PARTNER_NOT_FOUND,
    errorMessage: "Scope",
    getScope: async (scope: string, partnerService: PartnerService) => {
      return await partnerService.get(scope);
    },
  },
};
