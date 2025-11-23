export type FeedbackType = "APP_WISH_LIST" | "ABUSE_REPORT";

export type Feedback = {
  id: string;
  type: FeedbackType;
  uid: string;
  userScope?: string;
  content: string;
  name?: string;
  animation?: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
};

export type ListFeedbackQuery = {
  count?: boolean;
  type?: FeedbackType;
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  uid?: string;
  userScope?: string;
  createAt_gt?: Date;
  createAt_gte?: Date;
  createAt_lt?: Date;
  createAt_lte?: Date;
  updateAt_gt?: Date;
  updateAt_gte?: Date;
  updateAt_lt?: Date;
  updateAt_lte?: Date;
};
