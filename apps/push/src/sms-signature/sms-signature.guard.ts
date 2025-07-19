import {
  applyDecorators,
  BadRequestException,
  CanActivate,
  ExecutionContext,
  Injectable,
  UseGuards,
} from "@nestjs/common";
import { lodash } from "@repo/ts-utils/lodash";

import { errCodes } from "src/common";

import { SMSSignature } from "./entities/sms-signature.entity";

type SMSSignatureGuardOptions = {
  checkDeleted?: boolean;
};

@Injectable()
export class SMSSignatureGuard implements CanActivate {
  constructor(private options: SMSSignatureGuardOptions = {}) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const smsSignature: SMSSignature | undefined = lodash.get(
      request,
      "state.smsSignature",
    );

    if (this.options.checkDeleted && smsSignature?.deleteAt) {
      throw new BadRequestException({
        code: errCodes.SMS_SIGNATURE_DELETED,
        message: `SMSSignature ${smsSignature.id} is deleted`,
        details: [
          {
            field: "smsSignatureId",
            message: `SMSSignature ${smsSignature.id} is deleted`,
          },
        ],
      });
    }
    return true;
  }
}

export function WithSMSSignatureGuard(checkDeleted = true): MethodDecorator {
  return applyDecorators(UseGuards(new SMSSignatureGuard({ checkDeleted })));
}
