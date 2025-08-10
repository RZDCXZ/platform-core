import {
  applyDecorators,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UseGuards,
} from "@nestjs/common";
import { lodash } from "@repo/ts-utils/lodash";
import { Observable } from "rxjs";

import { PassportAuth } from "@repo/shared-module/auth/dto/passport-request.dto";

import { errCodes } from "./err-code";

export enum Role {
  ADMIN = "ADMIN",
  AIOT_ADMIN = "AIOT_ADMIN",
  GEAR_MANAGER = "GEAR_MANAGER",
}

@Injectable()
class RoleGuard implements CanActivate {
  constructor(private roles: Role[] = []) {
    // ADMIN 和 AUTH_MANAGER 为管理员
    this.roles = lodash.concat(roles, [Role.ADMIN, Role.AIOT_ADMIN]);
  }

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    const userInfo: PassportAuth = request.user;

    // 超级管理员
    if (userInfo.super) return true;

    // 匹配当前用户的角色列表和权限所需的角色列表，有共同的角色
    if (lodash.intersection(this.roles, userInfo.roles).length > 0) {
      return true;
    }

    throw new ForbiddenException({
      message: `Should have any role of: ${this.roles.join(", ")}`,
      code: errCodes.USER_ROLE_REQUIRED,
    });
  }
}

export function WithRoleGuard(...roles: Role[]) {
  return applyDecorators(UseGuards(new RoleGuard(roles)));
}
