import {
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { AccessControlGuard } from "@repo/shared-module/access-control/access-control.guard";
import { AccessControlService } from "@repo/shared-module/access-control/access-control.service";
import { IS_PUBLIC_KEY } from "@repo/shared-module/common/metadata";
import { Observable } from "rxjs";

import { settings } from "src/config";

const rootDir = __dirname + "/../../";

@Injectable()
export class PalGearAccessControlGuard extends AccessControlGuard {
  constructor(
    reflector: Reflector,
    accessControlService: AccessControlService,
  ) {
    const { watch, file } = settings.access.control;
    super(reflector, accessControlService, rootDir, IS_PUBLIC_KEY, {
      watch,
      file,
    });
  }
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    try {
      return super.canActivate(context);
    } catch (error) {
      throw new ForbiddenException(error);
    }
  }
}
