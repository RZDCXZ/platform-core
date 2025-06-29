export interface SmsSendResult {
  success: boolean;
  code?: string;
  message?: string;
  providerMsgId?: string;
}

/**
 * @description: 短信发送
 */
export abstract class SmsSender {
  protected configs: Record<string, any>;
  constructor(configs: Record<string, any>) {
    this.configs = configs;
  }

  /**
   * @description: 发送短信
   * @param {string} phone 手机号
   * @param {string} tempalteId 模板id
   * @param {string} signature 签名
   * @param {string} templateParams 模板参数
   * @return {SmsSendResult}
   */
  abstract send(
    phone: string,
    tempalteId: string,
    signature: string,
    templateParams: string,
  ): Promise<SmsSendResult>;
}
