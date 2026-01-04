import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
} from "@nestjs/common";

import { errCodes } from "src/common";
import { settings } from "src/config";

import { IdentityProvider } from "./entities/identity-verification.entity";
import { IdentityProviderFactory } from "./providers";

@Injectable()
export class VerifyIdentityService {
  private readonly logger = new Logger(VerifyIdentityService.name);
  private readonly identityProvider: IdentityProvider;

  constructor(
    private readonly identityProviderFactory: IdentityProviderFactory,
  ) {
    this.identityProvider = this.identityProviderFactory.createProvider(
      settings.identityVerify,
    );
  }

  async verify(name: string, identity: string): Promise<boolean> {
    try {
      const result = await this.identityProvider.verify(name, identity);

      if (result.success) {
        return true;
      }

      // 处理验证失败的情况 - 现在使用通用的错误类型处理
      if (result.errorType === "VALIDATION_ERROR") {
        const field = result.field || "identity";
        throw new BadRequestException({
          code: errCodes.VALIDATE_FAILED,
          message: result.message || `${field} invalid`,
          details: [
            {
              message: result.message || `${field} invalid`,
              field: field,
            },
          ],
        });
      }

      // 其他类型的错误（SERVICE_ERROR, NETWORK_ERROR）返回 false
      // 让调用方决定如何处理
      return false;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }

      this.logger.error("Identity verification failed", {
        name,
        // identity: identity.substring(0, 6) + "****", // 隐藏部分身份证号
        provider: settings.identityVerify.provider,
        error: error instanceof Error ? error.message : String(error),
      });

      throw new InternalServerErrorException({
        code: errCodes.INTERNAL_ERROR,
        message: "Internal server error",
      });
    }
  }
}
