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

import { Gear } from "src/gear";

import { Project } from "./entities/project.entity";

type ProjectGuardOptions = {
  checkGear?: boolean;
};

@Injectable()
export class ProjectGuard implements CanActivate {
  private options: ProjectGuardOptions;

  constructor(options?: ProjectGuardOptions) {
    this.options = options;
  }

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();

    const userInfo: PassportAuth = request.user;
    const project: Project = lodash.get(request, "state.project");

    // 超级管理员
    if (userInfo.super) return true;

    if (
      project &&
      project.owner !== userInfo.subject &&
      !project.collaborators.includes(userInfo.subject)
    ) {
      throw new ForbiddenException(`no permission with project ${project.id}`);
    }

    const gear: Gear = lodash.get(request, "state.gear");
    if (this.options?.checkGear) {
      if (project && gear && project.id !== gear.projectId) {
        throw new ForbiddenException(`no permission with gear ${gear.id}`);
      }
    }

    return true;
  }
}

export function WithProjectGuard(
  options?: ProjectGuardOptions,
): MethodDecorator {
  return applyDecorators(UseGuards(new ProjectGuard(options)));
}
