import { IsNotEmpty } from "class-validator";

import { Acl } from "../entities/jwt.entity";

export interface PassportAuth {
  subject: string;
  ns?: string;
  roles?: string[];
  acl?: Acl;
  super?: boolean;
  clientIp?: string;
  uname?: string; // 用户名
}

export class RequestWithPassport {
  @IsNotEmpty()
  user!: PassportAuth;
}
