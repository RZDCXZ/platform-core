export interface Identity {
  type?: IdentityType;
  name?: string;
  verifyAt?: Date;
  verified?: boolean;
}
export type IdentityType = "ID";

export interface User {
  password?: string;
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
  identity?: Identity;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  palId?: string;
}

export interface ListUsersQuery {
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  dialingPrefix?: string;
  email?: string;
  id?: string[];
  name_like?: string;
  nickname_like?: string;
  ns?: string[];
  ns_scope?: string[];
  phone?: string;
  registerRegion?: string;
  roles?: string[];
  scope?: string[];
  username?: string;
  username_like?: string;
  includePalId?: boolean;
}

export interface CreateUserDto {
  password?: string;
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
  registerIp?: string;
  registerRegion?: string;
  roles?: string[];
  super?: boolean;
  username?: string;
  dialingPrefix?: string;
}

export interface UpdateUserDto {
  password?: string;
  phone?: string;
  avatar?: string;
  intro?: string;
  data?: string;
  email?: string;
  language?: string;
  lastSeenAt?: Date;
  lastLoginIp?: string;
  nickname?: string;
  ns?: string;
  registerIp?: string;
  registerRegion?: string;
  roles?: string[];
  super?: boolean;
  username?: string;
  dialingPrefix?: string;
}
