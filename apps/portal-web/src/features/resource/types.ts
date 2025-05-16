import type { Partner } from "@/features/partner";
import type { ResourceLabel } from "@/features/resource-label";

export interface Resource {
  /**
   * ID
   */
  id: string;
  /**
   * 资源名
   */
  name: string;
  /**
   * 资源内容
   */
  url?: string;
  /**
   * 文件类型
   */
  contentType?: string;
  /**
   * 标签
   */
  labels?: ResourceLabel[];
  /**
   * 创建时间
   */
  createAt?: Date;
  /**
   * 更新时间
   */
  updateAt?: Date;
  partner: Partner;
  key?: string;
  /**
   * 配置
   */
  settings?: string;
}

export interface ListResourceQuery {
  contentTypeStart?: string[];
  contentTypeNotStart?: string[];
  id?: string[];
  key?: string[];
  labelIds?: string[];
  name?: string;
  nameLike?: string;
  limit?: number;
  offset?: number;
  partnerId?: string;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
}

export interface CreateResourceDto {
  partnerId: string;
  name: string;
  url: string;
  contentType?: string;
  labelIds?: string[];
  key?: string;
  settings?: string;
}

export interface UpdateResourceDto {
  name?: string;
  url?: string;
  contentType?: string;
  labelIds?: string[];
  key?: string;
  partnerId?: string;
  settings?: string;
}
