import { Partner } from '../partner';
import { ResourceLabel } from '../resource-label';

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
  settings?: string;
}

export interface ListResourceQuery {
  contentType?: string;
  id?: Array<string>;
  labelIds?: Array<string>;
  name?: string;
  limit?: number;
  offset?: number;
  sort?: 'createAt' | '-createAt' | 'updateAt' | '-updateAt';
}

export interface CreateResourceDto {
  partnerId: string;
  name: string;
  url: string;
  contentType?: string;
  labelIds?: Array<string>;
  key?: string;
  settings?: string;
}

export interface UpdateResourceDto {
  name?: string;
  url?: string;
  contentType?: string;
  labelIds?: Array<string>;
  key?: string;
  partnerId?: string;
  settings?: string;
}
