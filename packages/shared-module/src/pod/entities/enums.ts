export enum PodType {
  /**
   * 对讲机模式
   */
  INTERCOM = "INTERCOM",

  /**
   * 聊天模式
   */
  CHAT = "CHAT",
}

export enum ApprovalStatus {
  /**
   * 待确认
   */
  PENDING = "PENDING",

  /**
   * 同意
   */
  APPROVED = "APPROVED",

  /**
   * 拒绝
   */
  REJECTED = "REJECTED",
}

export enum MemberStatus {
  /**
   * 加入中
   */
  PENDING_JOIN = "PENDING_JOIN",

  /**
   * 已加入
   */
  JOINED = "JOINED",

  /**
   * 未加入
   */
  NOT_JOINED = "NOT_JOINED",
}

export enum MemberRole {
  /**
   * 群主，拥有者
   */
  OWNER = "OWNER",

  /**
   * 普通成员
   */
  MEMBER = "MEMBER",
}
