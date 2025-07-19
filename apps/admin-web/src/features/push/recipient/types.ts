import { Project } from '@haivivi/push-sdk-ts-fetch';

export interface Notification {
  /**
   * 勿扰开始时间
   */
  doNotDisturbStart?: Date;
  /**
   * 勿扰结束时间
   */
  doNotDisturbEnd?: Date;
  doNotDisturbTimeZone?: string;
  allowedNotificationTags?: string[];
  /**
   * 屏蔽的通知tag
   */
  blockedNotificationTags?: string[];
}

export interface UserPreference {
  notification: Notification;
}
export type Recipient = {
  /**
   * 手机号
   */
  phone?: string;
  /**
   * 用户ID
   */
  userId: string;
  /**
   * 项目
   */
  project: Project;
  /**
   * 电子邮箱
   */
  email?: string;
  /**
   * 语言
   */
  lang?: Array<string>;
  /**
   * Entity id
   */
  id: string;
  /**
   * Entity created at when
   */
  createAt?: Date;
  /**
   * Entity updated at when
   */
  updateAt?: Date;
  /**
   * Entity created by who
   */
  createBy?: string;
  /**
   * Entity updated by who
   */
  updateBy?: string;
  /**
   * Entity deleted at when
   */
  deleteAt?: Date;
  /**
   * Entity deleted by who
   */
  deleteBy?: string;
};

export interface CreateRecipientDto {
  /**
   * 手机号
   */
  phone?: string;
  /**
   * 项目ID
   */
  projectId?: string;
  /**
   * 用户ID
   */
  userId: string;
  /**
   * 电子邮箱
   */
  email?: string;
  /**
   * 语言
   */
  lang?: Array<string>;
}

export interface ListRecipientQuery {
  createAt_gt?: string;
  createAt_gte?: string;
  createAt_lt?: string;
  createAt_lte?: string;
  id?: string[];
  projectId?: string;
  limit?: number;
  offset?: number;
  sort?: 'createAt' | '-createAt' | 'updateAt' | '-updateAt';
}
export type UpdateRecipientDto = {
  phone?: string;
  projectId?: string;
  userId?: string;
  email?: string;
  lang?: Array<string>;
};
