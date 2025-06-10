import { PushProject } from '../project';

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
export interface Recipient {
  /**
   * 用户ID
   */
  userId: string;
  /**
   * 项目
   */
  project: PushProject;
  /**
   * 电子邮箱
   */
  email?: string;
  /**
   * 手机号码
   */
  phone?: string;
  /**
   * 主要语言 ['zh-CN', 'en-US'] 按优先级排序
   */
  // language: string[];
  /**
   * 标签
   */
  // tags?: string[];
  /**
   * 偏好设置
   */
  // preferences: UserPreference;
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
}

export interface CreateRecipientDto {
  userId: string;
  projectId: string;
  email?: string;
  phone?: string;
  language: string[];
  tags?: string;
  preferences: UserPreference;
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
  userId?: string;
  email?: string;
  phone?: string;
  language?: Array<string>;
  tags?: Array<string>;
  preferences?: UserPreference;
  projectId?: string;
};
