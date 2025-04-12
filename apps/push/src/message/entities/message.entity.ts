// 消息渠道枚举
export enum MessageChannel {
  APP_PUSH = 'APP_PUSH',
  SMS = 'SMS',
  EMAIL = 'EMAIL',
  INBOX = 'INBOX',
  MKT_SMS = 'MKT_SMS', // 营销短信（营销类短信需要大批量推送，与送达率和费用有关）
  MKT_EMAIL = 'MKT_EMAIL', // 营销邮件（营销类邮件需要大批量推送，与送达率和费用有关）
}

// 消息类型枚举
export enum MessageType {
  SYS_NOTICE = 'SYS_NOTICE', // 系统通知
  SYS_ANNOUNCE = 'SYS_ANNOUNCE', // 系统公告
  SYS_MAINTENANCE = 'SYS_MAINTENANCE', // 系统维护通知
  SYS_ALERT = 'SYS_ALERT', // 系统警告

  ACC_LOGIN = 'ACC_LOGIN', // 登录通知
  ACC_SECURITY = 'ACC_SECURITY', // 账户安全
  ACC_VERIFY = 'ACC_VERIFY', // 验证通知

  BIZ_TASK = 'BIZ_TASK', // 任务相关
  BIZ_WORKFLOW = 'BIZ_WORKFLOW', // 工作流程
  BIZ_APPROVAL = 'BIZ_APPROVAL', // 审批相关

  MKT_CAMPAIGN = 'MKT_CAMPAIGN', // 营销活动
  MKT_PROMOTION = 'MKT_PROMOTION', // 促销信息

  RMD_TASK = 'RMD_TASK', // 任务提醒
  RMD_SCHEDULE = 'RMD_SCHEDULE', // 日程提醒
  RMD_DEADLINE = 'RMD_DEADLINE', // 截止提醒

  SMS_VERIFICATION = 'SMS_VERIFICATION', // 短信验证码
  SMS_NOTIFICATION = 'SMS_NOTIFICATION', // 短信通知
  SMS_MARKETING = 'SMS_MARKETING', // 营销短信
}
