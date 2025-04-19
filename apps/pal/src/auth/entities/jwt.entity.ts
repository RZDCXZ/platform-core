import { JwtPayload as JwtPayloadBase } from "@repo/shared-module/auth/entities/jwt.entity";
export type { Acl } from "@repo/shared-module/auth/entities/jwt.entity";

/**
 * @description JWT Payload
 * 同时支持两种权限模式: ACL/RBAC
 */
export class JwtPayload extends JwtPayloadBase {
  jti: string; // jwt 编号
  iss: string; // 签发人
  sub: string; // 授权主体, user id or device id
  aud: string; // 接收jwt的一方，建议填 namespace
  exp: number; // 过期时间
}
