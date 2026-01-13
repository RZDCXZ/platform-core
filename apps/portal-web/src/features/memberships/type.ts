export interface Membership {
  active: boolean;
  expireAt: Date;
  uid: string;
  userScope?: string;
  gtmLabels?: string[];
  id: string;
  palId?: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
}

export interface GetMembershipByUserDto {
  uid: string;
}

export interface GetMembershipByUserData {
  body: GetMembershipByUserDto;
}

export type RedeemByCodeDto = {
  uid: string;
  code: string;
};

export type RedeemByGicCodeDto = {
  uid: string;
  code: string;
};

export interface ListMembershipsQuery {
  count?: boolean;
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  createAt_gt?: Date;
  createAt_gte?: Date;
  createAt_lt?: Date;
  createAt_lte?: Date;
  expireAt_gt?: string;
  expireAt_gte?: string;
  expireAt_lt?: string;
  expireAt_lte?: string;
  id?: Array<string>;
  uid?: string;
  updateAt_gt?: Date;
  updateAt_gte?: Date;
  updateAt_lt?: Date;
  updateAt_lte?: Date;
  userScope?: string;
}
