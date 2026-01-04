import { Injectable, Logger } from "@nestjs/common";
import axios from "axios";
import { get } from "lodash";

import {
  IdentityProvider,
  IdentityVerificationResult,
  AliyunConfig,
} from "../entities/identity-verification.entity";

@Injectable()
export class AliyunIdentityProvider implements IdentityProvider {
  private readonly logger = new Logger(AliyunIdentityProvider.name);

  constructor(private readonly config: AliyunConfig) {}

  async verify(
    name: string,
    identity: string,
  ): Promise<IdentityVerificationResult> {
    try {
      const params = {
        userName: name,
        identifyNum: identity,
      };

      const response = await axios.get(this.config.endpoint, {
        params,
        headers: {
          Authorization: `APPCODE ${this.config.appCode}`,
        },
      });

      const responseCode = get(response.data, "code");

      if (responseCode === "200") {
        const bizCode = get(response.data, "data.bizCode");
        return {
          success: bizCode === "1",
          code: responseCode,
        };
      }

      if (responseCode === "401") {
        const message = get(response.data, "message", "");
        const field = message.includes("userName") ? "name" : "identity";
        return {
          success: false,
          code: responseCode,
          message: `${field} invalid`,
          errorType: "VALIDATION_ERROR",
          field,
        };
      }

      return {
        success: false,
        code: responseCode,
        message: "Verification failed",
        errorType: "SERVICE_ERROR",
      };
    } catch (error) {
      this.logger.error("Aliyun identity verification failed", {
        name,
        // identity: identity.substring(0, 6) + "****", // 隐藏部分身份证号
        error: error instanceof Error ? error.message : String(error),
      });

      return {
        success: false,
        message: "Service unavailable",
        errorType: "NETWORK_ERROR",
      };
    }
  }
}
