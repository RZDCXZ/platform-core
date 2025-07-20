import { jiguangAppConfigKeys } from "src/provider/constants";

import { AppSendResult, AppSender, AppActionType } from "./app-sender";

// eslint-disable-next-line @typescript-eslint/no-require-imports -- JPush SDK doesn't have TypeScript definitions
const JPush = require("jpush-async");

/**
 * @description: 极光App推送发送服务
 */
export class JiguangAppSender extends AppSender {
  private jpushClient: any;
  private JPush: any;

  constructor(configs: Record<string, any>) {
    super(configs);

    this.JPush = JPush.JPushAsync || JPush.JPush;

    this.jpushClient = this.JPush.buildClient(
      configs[jiguangAppConfigKeys.APP_KEY],
      configs[jiguangAppConfigKeys.MASTER_SECRET],
    );
  }

  async send(
    recipient: string,
    title: string,
    content: string,
    badge?: number,
    action?: AppActionType,
    actionContent?: string,
  ): Promise<AppSendResult> {
    try {
      // 构建推送对象
      const push = this.jpushClient.push();

      // 设置推送平台为全平台
      push.setPlatform("all");

      // 设置推送目标
      push.setAudience(this.JPush.registration_id(recipient));

      // 构建通知内容
      const notification = this.buildNotification(
        title,
        content,
        badge,
        action,
        actionContent,
      );
      push.setNotification(notification);

      // 设置推送选项
      const timeToLive = this.configs[jiguangAppConfigKeys.TIMETOLIVE];
      if (timeToLive) {
        // 设置推送超时时间
        push.setOptions(undefined, timeToLive);
      }

      // 发送推送
      const result = await push.send();

      return {
        success: true,
        code: "SUCCESS",
        message: "推送发送成功",
        providerMsgId: result.msg_id,
      };
    } catch (error: any) {
      return {
        success: false,
        code: "HTTP_ERROR",
        message: error.message || JSON.stringify(error),
      };
    }
  }

  /**
   * 构建通知内容
   */
  private buildNotification(
    title: string,
    content: string,
    badge?: number,
    action?: AppActionType,
    actionContent?: string,
  ): any {
    const notification: any = {
      alert: content,
    };

    // Android平台设置
    notification.android = {
      alert: content,
      title: title,
    };

    // 设置跳转动作
    if (action && actionContent) {
      // 设置跳转intent
      notification.android.intent = {
        url: actionContent,
      };

      // 在extras中保留动作信息供应用内部使用
      notification.android.extras = {
        action_type: action,
        action_content: actionContent,
      };
    }

    // iOS平台设置
    notification.ios = {
      alert: content,
    };
    if (badge !== undefined && badge > 0) {
      notification.ios.badge = badge;
    }

    // iOS平台的跳转处理
    if (action && actionContent) {
      notification.ios.extras = {
        action_type: action,
        action_content: actionContent,
      };
    }

    return notification;
  }
}
