interface Acl {
  /**
   * 角色范围
   */
  roles?: string[];
  /**
   * 报告的用户范围
   */
  namespaces?: string[];
  /**
   * 产品数据范围
   */
  products?: string[];
}

export interface Partner {
  /**
   * ID
   */
  id: string;
  /**
   * 名称
   */
  name: string;
  /**
   * 登录命名空间
   */
  loginNsKey: string;
  /**
   * 登录邮箱域
   */
  loginEmailDomain: string;
  /**
   * 访问控制列表
   */
  acl?: Acl;
  /**
   * 企业全称
   */
  fullName?: string;
  /**
   * 统一社会信用代码
   */
  usciCode?: string;
  /**
   * 企业联系人
   */
  contactName?: string;
  /**
   * 企业联系方式
   */
  contactNum?: string;
  /**
   * 营业执照
   */
  licensePic?: string;
  /**
   * 创建时间
   */
  createAt?: Date;
  /**
   * 更新时间
   */
  updateAt?: Date;
  /**
   * 旺店通委外序列
   */
  syncConfigWdtWeiWaiXuLie?: SyncConfigWdtWeiWaiXuLie;
}
export interface Warehouse {
  type: WarehouseType;
  name: string;
}
export type WarehouseType = "NORMAL" | "AFTER_SALE";

export type OutboundType = "RETAIL" | "WHOLESALE";
export interface Store {
  outboundType: OutboundType;
  name: string;
  reseller: string;
}

export interface SyncConfigWdtWeiWaiXuLie {
  warehouse?: Warehouse[];
  store?: Store[];
}
export interface ListPartnerQuery {
  id?: string[];
  contactName?: string;
  contactNum?: string;
  fullName?: string;
  fullName_like?: string;
  loginEmailDomain?: string;
  loginNsKey?: string;
  name?: string;
  name_like?: string;
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
}

export interface CreatePartnerDto {
  name: string;
  loginNsKey: string;
  loginEmailDomain: string;
  acl?: Acl;
  fullName?: string;
  usciCode?: string;
  contactName?: string;
  contactNum?: string;
  licensePic?: string;
  syncConfigWdtWeiWaiXuLie?: SyncConfigWdtWeiWaiXuLie;
}

export interface UpdatePartnerDto {
  name?: string;
  loginNsKey?: string;
  loginEmailDomain?: string;
  acl?: Acl;
  fullName?: string;
  usciCode?: string;
  contactName?: string;
  contactNum?: string;
  licensePic?: string;
  syncConfigWdtWeiWaiXuLie?: SyncConfigWdtWeiWaiXuLie;
}
