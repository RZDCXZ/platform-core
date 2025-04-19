export interface MyInfo {
  phone?: string;
  avatar?: string;
  intro?: string;
  data?: string;
  email?: string;
  language?: string;
  lastSeenAt?: Date;
  lastLoginIp?: string;
  nickname?: string;
  ns: string;
  phoneEncrypted?: string;
  registerIp?: string;
  registerRegion?: string;
  roles?: string[];
  super?: boolean;
  username?: string;
  scope: string;
  dialingPrefix?: string;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  hasPassword: boolean;
}

export interface SessionWithToken {
  user: MyInfo;
  acl?: Record<string, unknown>;
  expireAt: Date;
  key: string;
  tokenExpiresIn?: string;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  token: string;
  tokenExpireAt: Date;
}

export interface LoginDto {
  scope: string;
  login: string;
  password: string;
}

export interface LoginByEmailDto {
  scope: string;
  email: string;
  password: string;
}

export interface LogoutDto {
  key: string;
}

export interface UpdatePasswordDto {
  oldPassword: string;
  newPassword: string;
}

export interface UpdateProfileDto {
  avatar?: string;
  registerRegion?: string;
  language?: string;
  nickname?: string;
  username?: string;
  intro?: string;
}
