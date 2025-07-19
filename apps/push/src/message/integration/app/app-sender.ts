/**
 * App推送动作类型枚举
 */
export enum AppActionType {
  URL = "url",
  INTERNAL = "internal",
}

export interface AppSendResult {
  success: boolean;
  code?: string;
  message?: string;
  providerMsgId?: string;
}

/**
 * App 推送发送器抽象类
 */
export abstract class AppSender {
  protected configs: Record<string, any>;

  constructor(configs: Record<string, any>) {
    this.configs = configs;
  }

  /**
   * @description: 发送App推送
   * @param {string} recipient 收件人ID
   * @param {string} title 推送标题
   * @param {string} content 推送内容
   * @param {number} badge 角标数(正整数)
   * @param {AppActionType} action 动作类型
   * @param {string} actionContent 动作内容：URL地址或内部动作标识
   * @return {AppSendResult}
   */
  abstract send(
    recipient: string,
    title: string,
    content: string,
    badge?: number,
    action?: AppActionType,
    actionContent?: string,
  ): Promise<AppSendResult>;
}
