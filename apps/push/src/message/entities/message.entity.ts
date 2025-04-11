// 消息渠道枚举
export enum MessageChannel {
  APP_PUSH = 'APP_PUSH',
  SMS = 'SMS',
  EMAIL = 'EMAIL',
  INBOX = 'INBOX',
  MKT_SMS = 'MKT_SMS', // 营销短信（营销类短信需要大批量推送，与送达率和费用有关）
  MKT_EMAIL = 'MKT_EMAIL', // 营销邮件（营销类邮件需要大批量推送，与送达率和费用有关）
}
