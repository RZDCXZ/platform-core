import * as crypto from "crypto";

import { Injectable, Logger } from "@nestjs/common";
import dayjs from "dayjs";

import {
  IdentityProvider,
  IdentityVerificationResult,
  VolcConfig,
} from "../entities/identity-verification.entity";

/**
 * 火山云API请求配置接口
 */
interface VolcApiRequestConfig {
  url: string;
  service: string;
  version: string;
  action: string;
  parameters: Record<string, any>;
}

/**
 * 火山云API响应接口
 */
interface VolcApiResponse {
  ResponseMetadata?: {
    RequestId?: string;
    Action?: string;
    Version?: string;
    Service?: string;
    Region?: string;
    Error?: {
      Code?: string;
      Message?: string;
    };
  };
  Result?: {
    RequestId?: string;
    Code?: number;
    Message?: string;
    Data?: any;
  };
}

@Injectable()
export class VolcIdentityProvider implements IdentityProvider {
  private readonly logger = new Logger(VolcIdentityProvider.name);

  // 火山云身份验证API配置
  private readonly API_CONFIG = {
    service: "idcard_two_element_verify",
    version: "2022-04-13",
    action: "ElementVerify",
  };

  constructor(private readonly config: VolcConfig) {}

  async verify(
    name: string,
    identity: string,
  ): Promise<IdentityVerificationResult> {
    try {
      // 输入验证
      if (!name || !identity) {
        return {
          success: false,
          message: "Missing required parameters",
          errorType: "VALIDATION_ERROR" as const,
          field: !name ? "name" : "identity",
        };
      }

      this.logger.debug(
        `Verifying identity for: ${name} with ID: ${identity.substring(0, 6)}****`,
      );

      const response = await this.doRequest({
        url: this.config.endpoint,
        service: this.API_CONFIG.service,
        version: this.API_CONFIG.version,
        action: this.API_CONFIG.action,
        parameters: {
          idcard_name: name,
          idcard_no: identity,
        },
      });

      return this.parseResponse(response);
    } catch (error) {
      this.logger.error("Volc identity verification failed", {
        name,
        identity: identity.substring(0, 6) + "****",
        error: error instanceof Error ? error.message : String(error),
      });

      return {
        success: false,
        message: "Service unavailable",
        errorType: "NETWORK_ERROR",
      };
    }
  } /**
   * 解析火山云API响应
   */
  private parseResponse(response: VolcApiResponse): IdentityVerificationResult {
    // 检查是否有顶级错误
    if (response.ResponseMetadata?.Error) {
      const error = response.ResponseMetadata.Error;
      return {
        success: false,
        code: error.Code,
        message: error.Message || "API Error",
        errorType: "SERVICE_ERROR",
        field: "name",
      };
    }

    // 检查业务逻辑结果
    if (response.Result) {
      const result = response.Result;

      if (result.Code === 0) {
        // 成功情况，检查身份验证结果
        const isMatch = result.Data?.Status === 10001;
        return {
          success: isMatch,
          code: String(result.Code),
          message: isMatch
            ? "Identity verification passed"
            : "Identity information does not match",
        };
      } else {
        // 业务逻辑错误
        if (result.Code === 1001 || result.Code === 1007) {
          this.logger.error(
            `Verification failed with code ${result.Code}: ${result.Message}`,
          );
          return {
            success: false,
            code: String(result.Code),
            message: result.Message || "Verification failed",
            errorType: "VALIDATION_ERROR",
          };
        }
      }
    }

    // 默认返回服务错误
    return {
      success: false,
      message: "Invalid API response format",
      errorType: "SERVICE_ERROR",
    };
  }

  /**
   * 火山云API请求方法
   */
  private async doRequest(
    config: VolcApiRequestConfig,
  ): Promise<VolcApiResponse> {
    const { url, service, action, parameters } = config;

    if (!url || !service || !action || !parameters) {
      throw new Error("Missing required request parameters");
    }

    const timestamp = dayjs().unix();
    parameters.operate_time = timestamp;

    const bodyData = {
      AppId: this.config.appId,
      Service: service,
      Parameters: JSON.stringify(parameters),
    };

    const body = JSON.stringify(bodyData);
    const nonce = crypto.randomBytes(16).toString("hex");
    const signature = this.generateSignature({
      nonce,
      timestamp,
      secretKey: this.config.secretKey,
    });

    const sharkAuth = {
      access_key_id: this.config.accessKeyId,
      nonce,
      signature,
      signature_method: "HMAC-SHA256",
      timestamp,
    };

    const requestHeaders = {
      "Content-Type": "application/json",
      "X-Shark-Auth": JSON.stringify(sharkAuth),
    };

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: requestHeaders,
        body,
      });

      if (!response.ok) {
        const responseText = await response.text();
        this.logger.error(
          `HTTP Error ${response.status}: ${response.statusText}`,
          responseText,
        );
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const responseText = await response.text();
      const parsedResult = JSON.parse(responseText);
      return parsedResult;
    } catch (error) {
      if (error instanceof SyntaxError) {
        this.logger.error("Failed to parse JSON response");
        throw new Error("Invalid JSON response");
      }

      this.logger.error(
        "Request to Volc API failed:",
        error instanceof Error ? error.message : String(error),
      );
      throw error;
    }
  }

  /**
   * 生成API签名
   * @param params 签名参数
   * @returns 签名字符串
   */
  private generateSignature(params: {
    nonce: string;
    timestamp: number;
    secretKey: string;
  }): string {
    const { nonce, timestamp, secretKey } = params;

    // 参数验证
    if (!nonce || !timestamp || !secretKey) {
      throw new Error("Missing required parameters for signature generation");
    }

    try {
      const message = `${nonce}&${timestamp}`;
      const hmac = crypto.createHmac("sha256", secretKey);
      hmac.update(message);
      const digest = hmac.digest("hex");
      const signature = Buffer.from(digest, "hex").toString("base64");
      return signature;
    } catch (error) {
      this.logger.error("Failed to generate signature:", error);
      throw new Error(
        `Signature generation failed: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }
}
