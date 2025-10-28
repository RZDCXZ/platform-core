export enum DeviceLogSource {
  /**
   * 用户
   */
  USER = "USER",
  /**
   * AIOT
   */
  AIOT = "AIOT",
  /**
   * 系统
   */
  SYSTEM = "SYSTEM",
}

export enum DeviceLogType {
  /**
   * 物理设备绑定
   */
  VD_BINDING_CHANGED = "VD_BINDING_CHANGED",
  /**
   * 修改虚拟设备
   */
  VD_UPDATED = "VD_UPDATED",
  /**
   * 邀请家庭成员
   */
  VD_INVITATION = "VD_INVITATION",
  /**
   * 新建虚拟设备
   */
  VD_CREATED = "VD_CREATED",
  /**
   * 删除虚拟设备
   */
  VD_DELETED = "VD_DELETED",
  /**
   * 更改聊天模式
   */
  VD_CHANGE_CHAT_MODE = "VD_CHANGE_CHAT_MODE",
  /**
   * 报告生成
   */
  VD_REPORT_CREATED = "VD_REPORT_CREATED",
  /**
   * 多元评分
   */
  VD_MIT_UPDATED = "VD_MIT_UPDATED",

  /**
   * 荣格评分
   */
  VD_JT_UPDATED = "VD_JT_UPDATED",

  /**
   * 称号
   */
  VD_EPITHET_UPDATED = "VD_EPITHET_UPDATED",
  /**
   * 成就更新
   */
  VD_ACHIEVEMENT_UPDATED = "VD_ACHIEVEMENT_UPDATED",
  /**
   * 输入消息
   */
  AIOT_INPUT_MESSAGE = "AIOT_INPUT_MESSAGE",
  /**
   * 输出消息
   */
  AITO_OUTPUT_MESSAGE = "AITO_OUTPUT_MESSAGE",
  /**
   * 输入指令
   */
  AITO_INPUT_COMMAND = "AITO_INPUT_COMMAND",
  /**
   * 输出指令
   */
  AITO_OUTPUT_COMMAND = "AITO_OUTPUT_COMMAND",
  /**
   * 积分增加
   */
  USER_POINT_ADDED = "USER_POINT_ADDED",
  /**
   * 积分减少
   */
  USER_POINT_SUBTRACTED = "USER_POINT_SUBTRACTED",
  /**
   * 兑换F卡
   */
  UFT_OWNERSHIP_CHANED = "UFT_OWNERSHIP_CHANED",
}
