import type { Partner } from '@/features/partner';

export interface ResourceLabel {
  /**
   * ID
   */
  id: string;
  /**
   * 标签名
   */
  name: string;
  /**
   * 标签 key
   */
  key?: string;
  /**
   * 标签描述
   */
  description?: string;
  /**
   * 标签颜色
   */
  color?: string;
  /**
   * 资源数量
   */
  resourceCount?: number;
  /**
   * 创建时间
   */
  createAt?: Date;
  /**
   * 更新时间
   */
  updateAt?: Date;
  partner: Partner;
}

export interface ListResourceLabelQuery {
  key?: string[];
  name?: string;
  limit?: number;
  offset?: number;
  partnerId?: string;
  sort?: 'createAt' | '-createAt' | 'updateAt' | '-updateAt';
}

export interface CreateResourceLabelDto {
  /**
   * 标签名
   */
  name: string;
  /**
   * 标签 key
   */
  key?: string;
  /**
   * 标签描述
   */
  description?: string;
  /**
   * 标签颜色
   */
  color?: string;

  partnerId: string;
}

export type UpdateResourceLabelDto = Partial<CreateResourceLabelDto>;
