import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { lodash } from "@repo/ts-utils/lodash";

import { RequestWithPassport } from "@repo/shared-module/auth/dto/passport-request.dto";
import { errCodes } from "../common/err-code";

import { VirtualDevice } from "@haivivi/pal-sdk-ts-fetch";

@Injectable()
export class PodOwnershipGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<RequestWithPassport>();
    const virtualDevice: VirtualDevice = lodash.get(
      request,
      "state.virtualDevice",
    );

    if (!virtualDevice) {
      return true;
    }

    if (virtualDevice.uid !== request.user.subject) {
      throw new UnauthorizedException({
        code: errCodes.NOT_POD_OWNER,
        message: `Virtual device ${virtualDevice.id} does not belong to current user.`,
        details: [
          {
            field: "virtualDeviceId",
            message: `Virtual device ${virtualDevice.id} does not belong to current user.`,
          },
        ],
      });
    }

    return true;
  }
}
