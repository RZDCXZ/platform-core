import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { PassportAuth } from "@repo/shared-module/auth/dto/passport-request.dto";
import { lodash } from "@repo/ts-utils/lodash";
import { validateOrReject } from "class-validator";
import { Request } from "express";
import { Strategy } from "passport-local";

import { errCodes } from "src/common";
import { settings } from "src/config";
import { LoginSessionByPhoneDto } from "src/session/dto/login-session.dto";
import { UserService } from "src/user";

@Injectable()
export class PhoneStrategy extends PassportStrategy(Strategy, "phone") {
  constructor(private userService: UserService) {
    super({
      usernameField: "phone",
      passwordField: "code",
      passReqToCallback: true,
    });
  }

  async validate(
    request: Request,
    phone: string,
    code: string,
  ): Promise<PassportAuth> {
    const dto = new LoginSessionByPhoneDto();
    dto.phone = phone;
    dto.code = code;
    dto.scope = request.body.scope;
    dto.dialingPrefix = request.body.dialingPrefix;

    const clientIp = lodash.get(request, "headers.x-client-ip", "") as string;

    try {
      await validateOrReject(dto);
    } catch (errors) {
      let message = [];
      // @ts-expect-error 历史遗留问题，暂时忽略
      for (const error of errors) {
        message = message.concat(Object.values(error.constraints || {}));
      }
      throw new BadRequestException({
        message,
        code: errCodes.VALIDATION_FAILED,
      });
    }

    const user = await this.userService.findByLoginWithPhone(
      phone,
      request.body.dialingPrefix,
      request.body.scope,
    );
    if (!user) {
      if (settings.registerOnLogin) {
        return { clientIp } as PassportAuth;
      }

      throw new UnauthorizedException({
        message: "User phone wrong",
        code: "USER_PHONE_WRONG",
      });
    }

    return {
      subject: user.id,
      ns: user.ns,
      roles: user.roles,
      clientIp,
    };
  }
}
