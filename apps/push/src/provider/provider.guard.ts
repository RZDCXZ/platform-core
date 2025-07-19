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

import { Provider } from "./entities/provider.entity";

export enum ProviderGuardModule {
  DELIVERY_RECORD = "DELIVERY_RECORD",
  DEVICE = "DEVICE",
  MESSAGE = "MESSAGE",
  RECIPIENT = "RECIPIENT",
  SMS_TEMPLATE = "SMS_TEMPLATE",
  SMS_SIGNATURE = "SMS_SIGNATURE",
}

type ProviderGuardOptions = {
  module: ProviderGuardModule;
  checkDeleted?: boolean;
};

@Injectable()
export class ProviderGuard implements CanActivate {
  private options: ProviderGuardOptions;
  constructor(options: ProviderGuardOptions) {
    this.options = options;
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const provider: Provider | undefined = lodash.get(
      request,
      "state.provider",
    );

    if (this.options.checkDeleted && provider?.deleteAt) {
      throw new BadRequestException({
        code: errCodes.PROVIDER_DELETED,
        message: `Provider ${provider.id} is deleted`,
        details: [
          {
            field: "providerId",
            message: `Provider ${provider.id} is deleted`,
          },
        ],
      });
    }

    let providerId: string | undefined;
    const errorFields: string[] = [];
    switch (this.options.module) {
      case ProviderGuardModule.SMS_TEMPLATE: {
        const smsTemplate = lodash.get(request, "state.smsTemplate");
        if (!request.body.providerId && request.body.projectId) {
          if (smsTemplate?.provider.project.id !== request.body.projectId) {
            errorFields.push("projectId");
          }
        }

        break;
      }
      case ProviderGuardModule.SMS_SIGNATURE: {
        const smsSignature = lodash.get(request, "state.smsSignature");
        if (!request.body.providerId && request.body.projectId) {
          if (smsSignature?.provider.project.id !== request.body.projectId) {
            errorFields.push("projectId");
          }
        }

        break;
      }

      default:
        break;
    }

    if (errorFields.length > 0) {
      throw new BadRequestException({
        code: errCodes.PROVIDER_NOT_MATCH,
        message: `Provider ${providerId} not match`,
        details: errorFields.map((field) => ({
          field,
          message: `Provider ${providerId} not match`,
        })),
      });
    }
    return true;
  }
}

export function WithProviderGuard({
  module,
  checkDeleted = true,
}: ProviderGuardOptions): MethodDecorator {
  return applyDecorators(
    UseGuards(
      new ProviderGuard({
        module,
        checkDeleted,
      }),
    ),
  );
}
