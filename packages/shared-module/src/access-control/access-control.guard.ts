import fs from "fs";

import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import Debug from "debug";
import { BehaviorSubject, Observable } from "rxjs";

import { AccessControlService } from "./access-control.service";
import { PassportAuth } from "./dto/passport-auth.dto";

const debug = Debug("access-control:guard");

@Injectable()
export class AccessControlGuard implements CanActivate {
  private accessRouteMapSubject: BehaviorSubject<Record<string, string>>;
  private accessRouteFilePath: string;

  constructor(
    private reflector: Reflector,
    private readonly accessControlService: AccessControlService,
    private readonly rootDir: string,
    private readonly isPublicKey: string,
    private readonly accessControlConfig: { watch: boolean; file: string },
  ) {
    const { watch, file } = this.accessControlConfig;
    this.accessRouteFilePath = `${this.rootDir}/${file}`;
    this.accessRouteMapSubject = new BehaviorSubject(
      this.accessControlService.loadAccessRouteMap(this.accessRouteFilePath) ||
        {},
    );
    debug("Access route map: ", this.accessRouteMapSubject.getValue());
    if (watch) {
      this.watchAccessRouteFileChanges();
    }
  }

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    // 放行 Public 接口
    const isPublic = this.reflector.getAllAndOverride<boolean>(
      this.isPublicKey,
      [context.getHandler(), context.getClass()],
    );
    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const userInfo: PassportAuth = request.user;
    // 受限接口会抛出 401
    if (!userInfo) {
      return true;
    }

    // super 用户开放权限
    const { super: isSuperUser = false, roles: userRoles = [] } = userInfo;
    if (isSuperUser) {
      return true;
    }

    const accessRouteMap = this.accessRouteMapSubject.getValue();
    // 路由映射为空，直接放行
    if (!accessRouteMap) {
      return true;
    }
    const accessRouteObj =
      this.accessControlService.getAccessRouteObject(accessRouteMap);

    const route = request.path;
    const method = request.method;
    debug("route: ", route);
    debug("method: ", method);

    // 查找匹配的路由, 找不到则放行
    const matchedRoutes = this.accessControlService.findMatchedRoutes(
      accessRouteObj,
      route,
      method,
    );
    if (!matchedRoutes.length) {
      return true;
    }

    // 判断权限
    let pass = false;
    for (let index = 0; index < matchedRoutes.length; index++) {
      const matchedRoute = matchedRoutes[index];
      const roleList = matchedRoute!.roles;
      const checkResult = this.accessControlService.checkRole(
        roleList,
        userRoles,
      );
      debug("Matched Route rule: ", matchedRoute);
      debug("Role List: ", roleList);
      debug("User Roles: ", userRoles);
      debug("Check Result: ", checkResult);
      if (checkResult != null) {
        pass = checkResult;
        break;
      }
    }
    if (!pass) {
      throw new Error(`No permission to access ${route}`);
    }

    return true;
  }

  private watchAccessRouteFileChanges() {
    fs.watch(this.accessRouteFilePath, (event, filename) => {
      if (event === "change") {
        // eslint-disable-next-line no-console -- for debug
        console.log(`${filename} has been changed. Reloading access map...`);
        this.accessRouteMapSubject = new BehaviorSubject(
          this.accessControlService.loadAccessRouteMap(
            this.accessRouteFilePath,
          ) || {},
        );
      }
    });
  }
}
