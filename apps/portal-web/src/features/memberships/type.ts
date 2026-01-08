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
