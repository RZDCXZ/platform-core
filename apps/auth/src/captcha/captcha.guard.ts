import {
  applyDecorators,
  BadRequestException,
  CanActivate,
  ExecutionContext,
  Injectable,
  SetMetadata,
  UseGuards,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { PassportAuth } from "@repo/shared-module/auth/dto/passport-request.dto";
import { getScope } from "@repo/ts-utils/helpers";
import { lodash } from "@repo/ts-utils/lodash";

import { errCodes } from "src/common";

import { CaptchaService } from "./captcha.service";
import { CaptchaPurpose, CaptchaScopeSource } from "./entities/captcha.entity";

export const CAPTCHA_GUARD_KEY = "CaptchaGuardKey";
const CAPTCHA_GUARD_SCOPE_SOURCE = "CaptchaGuardScopeSource";

@Injectable()
export class CaptchaGuard implements CanActivate {
  constructor(
    private readonly captchaService: CaptchaService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const purpose = this.reflector.get<CaptchaPurpose>(
      CAPTCHA_GUARD_KEY,
      context.getHandler(),
    );
    const scopeSource = this.reflector.get<CaptchaScopeSource>(
      CAPTCHA_GUARD_SCOPE_SOURCE,
      context.getHandler(),
    );

    const request = context.switchToHttp().getRequest();
    const code = lodash.get(request, "body.code");
    const scope =
      scopeSource === CaptchaScopeSource.BODY
        ? lodash.get(request, "body.scope")
        : getScope((request.user as PassportAuth).ns);

    let key: string;

    // 如果是用手机号，则需要补齐区号
    if (lodash.get(request, "body.phone")) {
      const dialingPrefix = lodash.get(request, "body.dialingPrefix");

      if (!dialingPrefix) {
        throw new BadRequestException({
          code: errCodes.CAPTCHA_NEED_DIALING_PREFIX,
          message: "Need dialing prefix.",
        });
      }

      key = `${dialingPrefix}${lodash.get(request, "body.phone")}`;
    } else {
      key =
        lodash.get(request, "body.email") || lodash.get(request, "body.key");
    }

    if (!code || !key) {
      throw new BadRequestException({
        code: errCodes.CAPTCHA_NOT_FOUND,
        message: "Need Captcha.",
      });
    } else {
      // if (settings.captcha.fake && code === settings.captcha.fake_code) {
      //   return true;
      // }

      const captcha = await this.captchaService.getByKey(key, scope, {
        code,
        purpose,
      });
      if (!captcha) {
        throw new BadRequestException({
          code: errCodes.CAPTCHA_CODE_WRONG,
          message: `Captcha ${code} wrong.`,
        });
      } else {
        await this.captchaService.delete(captcha.id);
      }
    }
    return true;
  }
}

export function WithCaptchaGuard(
  purpose: CaptchaPurpose,
  scopeSource = CaptchaScopeSource.BODY,
  ...otherGuards: any[]
): MethodDecorator {
  return applyDecorators(
    SetMetadata(CAPTCHA_GUARD_KEY, purpose),
    SetMetadata(CAPTCHA_GUARD_SCOPE_SOURCE, scopeSource),
    UseGuards(CaptchaGuard),
    UseGuards(...otherGuards),
  );
}
