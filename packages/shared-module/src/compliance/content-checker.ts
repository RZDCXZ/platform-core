import crypto from "crypto";

import { Logger } from "@nestjs/common";
import dayjs from "dayjs";
import { uniqueId } from "lodash";

import {
  ContentFieldWithValue,
  ContentType,
  ComplianceStatus,
  FieldCheckResult,
  ContentCheckerConfig,
} from "./types";

/**
 * API 请求配置接口
 */
interface ApiRequestConfig {
  url: string;
  service: string;
  parameters: Record<string, any>;
}

/**
 * API 响应接口
 */
interface ApiResponse {
  requestId?: string;
  code?: number;
  message?: string;
  data?: any;
}

/**
 * 重试配置接口
 */
interface RetryConfig {
  maxRetries: number;
  delay: number;
  backoff?: boolean;
}

/**
 * 内容合规检查服务
 * 提供文本和图片内容的合规检查功能
 */
export class ContentChecker {
  private readonly logger: Logger;
  private readonly accessKeyId: string;
  private readonly secretKey: string;
  private readonly appId: string;
  private readonly accountId: string;

  // 重试配置
  private readonly MAX_RETRIES = 3;
  private readonly RETRY_DELAY = 1000; // 1秒
  private readonly REQUEST_TIMEOUT = 30000; // 30秒

  // API 端点配置
  private readonly API_ENDPOINTS = {
    TEXT: "https://shark.bytedance.com/open/api/v3/text_risk_v5",
    IMAGE: "https://shark.bytedance.com/open/api/v4/image_content_risk",
  } as const;

  // Mock 配置
  private readonly useMock: boolean;
  private readonly mockDelay: number;

  constructor(private readonly config: ContentCheckerConfig) {
    this.logger = new Logger(`${config.serviceName} ContentChecker`);
    this.accessKeyId = config.accessKeyId;
    this.secretKey = config.accessSecretKey;
    this.appId = config.appId;
    this.accountId = config.accountId;

    // Mock 配置
    this.useMock = config.useMock ?? false;
    this.mockDelay = config.mockDelay ?? 500; // 默认 500ms 延迟

    if (this.useMock) {
      this.logger.warn("ContentChecker is running in MOCK mode");
    }

    // 验证必要的配置
    this.validateConfig();
  }

  /**
   * 健康检查 - 测试API连接性
   * @returns 是否健康
   */
  async healthCheck(): Promise<boolean> {
    try {
      // 使用最小的测试请求
      const testField: ContentFieldWithValue = {
        fieldName: "health_check",
        contentType: ContentType.TEXT,
        bizType: "test",
        value: "test",
      };

      const result = await this.checkTextContent(testField);
      return result.status !== ComplianceStatus.ERROR;
    } catch (error) {
      this.logger.error("Health check failed:", error);
      return false;
    }
  }

  /**
   * 获取当前是否为 Mock 模式
   * @returns 是否为 Mock 模式
   */
  isMockMode(): boolean {
    return this.useMock;
  }

  /**
   * 获取 Mock 延迟时间
   * @returns Mock 延迟时间(毫秒)
   */
  getMockDelay(): number {
    return this.mockDelay;
  }

  /**
   * 验证配置的完整性
   */
  private validateConfig(): void {
    const requiredFields = ["accessKeyId", "secretKey", "appId", "accountId"];
    const missingFields = requiredFields.filter((field) => !this[field]);

    if (missingFields.length > 0) {
      throw new Error(
        `Missing required config fields: ${missingFields.join(", ")}`,
      );
    }
  }

  /**
   * 检查文本内容
   * @param field 字段信息
   * @returns 检查结果
   */
  async checkTextContent(
    field: ContentFieldWithValue,
  ): Promise<FieldCheckResult> {
    const { fieldName, value, bizType } = field;

    // 输入验证
    if (!value || typeof value !== "string") {
      this.logger.warn(
        `Invalid text content for field ${fieldName}: empty or non-string value`,
      );
      return this.createErrorResult(
        fieldName,
        "Invalid text content: empty or non-string value",
      );
    }

    this.logger.debug(
      `Checking text content for field ${fieldName}: ${value.substring(0, 50)}...`,
    );

    try {
      const res = await this.executeWithRetry(() =>
        this.doTextCheckRequest({ content: value, bizType }),
      );

      return this.createSuccessResult(fieldName, res);
    } catch (error) {
      this.logger.error(
        `Failed to check text content for field ${fieldName}:`,
        error,
      );
      return this.createErrorResult(fieldName, this.getErrorMessage(error));
    }
  }

  /**
   * 检查图片内容
   * @param field 字段信息
   * @returns 检查结果
   */
  async checkImageContent(
    field: ContentFieldWithValue,
  ): Promise<FieldCheckResult> {
    const { fieldName, value, bizType } = field;

    // 输入验证
    if (!value || typeof value !== "string") {
      this.logger.warn(
        `Invalid image content for field ${fieldName}: empty or non-string value`,
      );
      return this.createErrorResult(
        fieldName,
        "Invalid image content: empty or non-string value",
      );
    }

    // URL 格式验证
    if (!this.isValidUrl(value)) {
      this.logger.warn(`Invalid image URL for field ${fieldName}: ${value}`);
      return this.createErrorResult(fieldName, "Invalid image URL format");
    }

    this.logger.debug(
      `Checking image content for field ${fieldName}: ${value}`,
    );

    try {
      const res = await this.executeWithRetry(() =>
        this.doImageCheckRequest({ content: value, bizType }),
      );

      return this.createSuccessResult(fieldName, res);
    } catch (error) {
      this.logger.error(
        `Failed to check image content for field ${fieldName}:`,
        error,
      );
      return this.createErrorResult(fieldName, this.getErrorMessage(error));
    }
  }

  /**
   * 根据内容类型选择检查方法
   * @param field 字段信息
   * @returns 检查结果
   */
  async checkContent(field: ContentFieldWithValue): Promise<FieldCheckResult> {
    const { fieldName, contentType } = field;

    // 输入验证
    if (!fieldName || !contentType) {
      return this.createErrorResult(
        fieldName || "unknown",
        "Missing required field name or content type",
      );
    }

    try {
      switch (contentType) {
        case ContentType.TEXT:
          return await this.checkTextContent(field);
        case ContentType.IMAGE:
          return await this.checkImageContent(field);
        default:
          return this.createErrorResult(
            fieldName,
            `Unsupported content type: ${contentType}`,
          );
      }
    } catch (error) {
      this.logger.error(`Failed to check field ${fieldName}:`, error);
      return this.createErrorResult(fieldName, this.getErrorMessage(error));
    }
  }

  /**
   * 批量检查字段（并发处理以提高性能）
   * @param fields 字段列表
   * @param options 批处理选项
   * @returns 检查结果列表
   */
  async checkFields(
    fields: ContentFieldWithValue[],
    options: { concurrency?: number; stopOnError?: boolean } = {},
  ): Promise<FieldCheckResult[]> {
    const { concurrency = 10, stopOnError = false } = options;

    if (!fields || fields.length === 0) {
      this.logger.debug("No fields provided for checking");
      return [];
    }

    this.logger.debug(
      `Starting batch check for ${fields.length} fields with concurrency: ${concurrency}`,
    );

    const results: FieldCheckResult[] = [];
    const errors: Error[] = [];

    // 分批处理以控制并发
    for (let i = 0; i < fields.length; i += concurrency) {
      const batch = fields.slice(i, i + concurrency);

      try {
        const batchResults = await Promise.allSettled(
          batch.map((field) => this.checkContent(field)),
        );

        for (const result of batchResults) {
          if (result.status === "fulfilled") {
            results.push(result.value);
          } else {
            errors.push(result.reason);
            const errorResult: FieldCheckResult = {
              fieldName: "unknown",
              status: ComplianceStatus.ERROR,
              details: this.getErrorMessage(result.reason),
            };
            results.push(errorResult);

            if (stopOnError) {
              this.logger.error(
                "Stopping batch processing due to error:",
                result.reason,
              );
              break;
            }
          }
        }

        if (stopOnError && errors.length > 0) {
          break;
        }
      } catch (error) {
        this.logger.error("Batch processing error:", error);
        if (stopOnError) {
          throw error;
        }
      }
    }

    this.logger.debug(
      `Batch check completed. Processed: ${results.length}, Errors: ${errors.length}`,
    );

    return results;
  }

  /**
   * 创建成功结果
   * @param fieldName 字段名
   * @param response API响应
   * @returns 检查结果
   */
  private createSuccessResult(
    fieldName: string,
    response: ApiResponse,
  ): FieldCheckResult {
    this.logger.debug(
      `Content check successful for field ${fieldName}:`,
      response,
    );
    const status =
      response.data?.Decision !== "BLOCK"
        ? ComplianceStatus.PASS
        : ComplianceStatus.REJECT;

    return {
      fieldName,
      status,
      details: response,
    };
  }

  /**
   * 创建错误结果
   * @param fieldName 字段名
   * @param errorMessage 错误信息
   * @returns 检查结果
   */
  private createErrorResult(
    fieldName: string,
    errorMessage: string,
  ): FieldCheckResult {
    return {
      fieldName,
      status: ComplianceStatus.ERROR,
      details: errorMessage,
    };
  }

  /**
   * 获取错误信息
   * @param error 错误对象
   * @returns 错误信息字符串
   */
  private getErrorMessage(error: unknown): string {
    if (error instanceof Error) {
      return error.message;
    }
    return String(error);
  }

  /**
   * 验证URL格式
   * @param url URL字符串
   * @returns 是否为有效URL
   */
  private isValidUrl(url: string): boolean {
    try {
      const parsedUrl = new URL(url);
      return ["http:", "https:"].includes(parsedUrl.protocol);
    } catch {
      return false;
    }
  }

  /**
   * 带重试的执行方法
   * @param operation 要执行的操作
   * @param retryConfig 重试配置
   * @returns 执行结果
   */
  private async executeWithRetry<T>(
    operation: () => Promise<T>,
    retryConfig?: RetryConfig,
  ): Promise<T> {
    const config = {
      maxRetries: this.MAX_RETRIES,
      delay: this.RETRY_DELAY,
      backoff: true,
      ...retryConfig,
    };

    let lastError: Error;

    for (let attempt = 0; attempt <= config.maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));

        if (attempt === config.maxRetries) {
          this.logger.error(
            `Operation failed after ${config.maxRetries + 1} attempts:`,
            lastError,
          );
          throw lastError;
        }

        const delay = config.backoff
          ? config.delay * Math.pow(2, attempt)
          : config.delay;
        this.logger.warn(
          `Operation failed (attempt ${attempt + 1}/${config.maxRetries + 1}), retrying in ${delay}ms:`,
          lastError.message,
        );

        await this.sleep(delay);
      }
    }

    throw lastError!;
  }

  /**
   * 休眠方法
   * @param ms 毫秒数
   */
  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Mock API 请求方法 (用于测试和开发)
   * @param config 请求配置
   * @returns 模拟的请求结果
   */
  private async doMockRequest(config: ApiRequestConfig): Promise<ApiResponse> {
    const { service, parameters } = config;

    this.logger.debug(`Mock request for service: ${service}`, parameters);

    // 模拟网络延迟
    await this.sleep(this.mockDelay);

    // 根据服务类型返回不同的模拟响应
    if (service === "text_risk") {
      return this.generateMockTextResponse(parameters);
    } else if (service === "image_content_risk") {
      return this.generateMockImageResponse(parameters);
    }

    // 默认成功响应
    return {
      requestId: `mock_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      code: 20000,
      message: "Success",
      data: {
        Decision: "PASS",
        DetailResult: "Mock response - content passed",
      },
    };
  }

  /**
   * 生成模拟文本检查响应
   */
  private generateMockTextResponse(
    parameters: Record<string, any>,
  ): ApiResponse {
    const text = parameters.text || "";
    const bizType = parameters.biztype || "unknown";

    // 模拟一些简单的规则来决定通过或拒绝
    const shouldReject = this.shouldMockReject(text);

    return {
      requestId: `mock_text_${Date.now()}`,
      code: 20000,
      message: "Success",
      data: {
        Decision: shouldReject ? "BLOCK" : "PASS",
        DetailResult: shouldReject
          ? "Mock response - content contains sensitive keywords"
          : "Mock response - content passed",
        BizType: bizType,
        RiskLevel: shouldReject ? "HIGH" : "PASS",
        RiskDetail: shouldReject
          ? [{ Label: "sensitive_content", Confidence: 0.95 }]
          : [],
      },
    };
  }

  /**
   * 生成模拟图片检查响应
   */
  private generateMockImageResponse(
    parameters: Record<string, any>,
  ): ApiResponse {
    const url = parameters.url || "";
    const bizType = parameters.biztype || "unknown";

    // 模拟一些简单的规则
    // const shouldReject = url.includes("sensitive") || url.includes("block");
    const shouldReject = this.shouldMockReject(url);

    return {
      requestId: `mock_image_${Date.now()}`,
      code: 20000,
      message: "Success",
      data: {
        Decision: shouldReject ? "BLOCK" : "PASS",
        DetailResult: shouldReject
          ? "Mock response - image contains sensitive content"
          : "Mock response - image passed",
        BizType: bizType,
        RiskLevel: shouldReject ? "HIGH" : "PASS",
        RiskDetail: shouldReject
          ? [{ Label: "sensitive_image", Confidence: 0.88 }]
          : [],
      },
    };
  }

  /**
   * 判断是否应该模拟拒绝
   * 基于一些简单的关键词规则
   */
  private shouldMockReject(text: string): boolean {
    if (!text) return false;

    // 随机返回拒绝
    if (Math.random() < 0.5) {
      return true;
    }
    return false;
    // const sensitiveKeywords = [
    //   "暴力", "色情", "政治", "敏感", "违规", "block", "reject",
    //   "sensitive", "violent", "porn", "政府", "反动"
    // ];

    // const lowerText = text.toLowerCase();
    // return sensitiveKeywords.some(keyword =>
    //   lowerText.includes(keyword) || text.includes(keyword)
    // );
  }

  /**
   * 通用的 ByteDance API 请求方法
   * @param config 请求配置
   * @returns 请求结果
   */
  private async doRequest(config: ApiRequestConfig): Promise<ApiResponse> {
    // 如果启用了 Mock 模式，返回模拟响应
    if (this.useMock) {
      return this.doMockRequest(config);
    }
    const { url, service, parameters } = config;

    // 参数验证
    if (!url || !service || !parameters) {
      throw new Error("Missing required request parameters");
    }

    const timestamp = dayjs().unix();
    const bodyData = {
      AppId: this.appId,
      Service: service,
      Parameters: JSON.stringify(parameters),
    };

    const body = JSON.stringify(bodyData);
    const nonce = crypto.randomBytes(16).toString("hex");
    const signature = this.generateSignature({
      secretKey: this.secretKey,
      timestamp,
      nonce,
    });

    const sharkAuth = {
      access_key_id: this.accessKeyId,
      nonce,
      signature,
      signature_method: "HMAC-SHA256",
      timestamp,
    };

    const controller = new AbortController();
    const timeoutId = setTimeout(
      () => controller.abort(),
      this.REQUEST_TIMEOUT,
    );

    try {
      this.logger.debug(`Making request to ${url} with service ${service}`);

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Shark-Auth": JSON.stringify(sharkAuth),
        },
        body,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorText = await response
          .text()
          .catch(() => "Failed to read error response");
        this.logger.error(
          `HTTP Error ${response.status}: ${response.statusText}`,
          errorText,
        );
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const responseText = await response.text();
      let parsedResult: any;

      try {
        const parsedResponse = JSON.parse(responseText);
        parsedResult = parsedResponse.Result;
      } catch (jsonError) {
        this.logger.error("Failed to parse JSON response:", responseText);
        throw new Error(
          `Invalid JSON response: ${this.getErrorMessage(jsonError)}`,
        );
      }

      // 检查API层面的错误
      if (parsedResult.Code) {
        const apiError = `API Error ${parsedResult.Code}: ${parsedResult.Message || "Unknown error"}`;
        this.logger.error(apiError);
        throw new Error(apiError);
      }

      return {
        requestId: parsedResult?.RequestId,
        code: parsedResult?.Code,
        data: parsedResult?.Data,
        message: parsedResult?.Message,
      };
    } catch (error) {
      clearTimeout(timeoutId);

      if (error instanceof Error && error.name === "AbortError") {
        const timeoutError = `Request timeout after ${this.REQUEST_TIMEOUT}ms`;
        this.logger.error(timeoutError);
        throw new Error(timeoutError);
      }

      const errorMessage = this.getErrorMessage(error);
      this.logger.error(`Request to ${url} failed:`, errorMessage);
      throw error;
    }
  }

  /**
   * 文本内容检查请求
   * https://bytedance.larkoffice.com/docx/RyQEdVAQTou1GJxG1Qhc48EznBg
   * @param params 请求参数
   * @returns 请求结果
   */
  private async doTextCheckRequest(params: {
    content: string;
    bizType: string;
  }): Promise<ApiResponse> {
    const { content, bizType } = params;

    // 参数验证
    if (!content || !bizType) {
      throw new Error("Missing required parameters for text check");
    }

    // 内容长度限制检查
    if (content.length > 6000) {
      // 假设6000字符为限制
      throw new Error("Text content exceeds maximum length limit");
    }

    return this.doRequest({
      url: this.API_ENDPOINTS.TEXT,
      service: "text_risk",
      parameters: {
        biztype: bizType,
        text: content,
        account_id: String(this.accountId),
        operate_time: dayjs().unix(),
      },
    });
  }

  /**
   * 图片内容检查请求
   * https://bytedance.larkoffice.com/docx/doxcnwWFcjkpK97WLpgkCbO5Vle
   * @param params 请求参数
   * @returns 请求结果
   */
  private async doImageCheckRequest(params: {
    content: string;
    bizType: string;
  }): Promise<ApiResponse> {
    const { content, bizType } = params;

    // 参数验证
    if (!content || !bizType) {
      throw new Error("Missing required parameters for image check");
    }

    // URL有效性验证
    if (!this.isValidUrl(content)) {
      throw new Error("Invalid image URL format");
    }

    return this.doRequest({
      url: this.API_ENDPOINTS.IMAGE,
      service: "image_content_risk",
      parameters: {
        biztype: bizType,
        data_id: dayjs().unix() + uniqueId(),
        url: content,
        account_id: String(this.accountId),
        operate_time: dayjs().unix(),
      },
    });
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
        `Signature generation failed: ${this.getErrorMessage(error)}`,
      );
    }
  }
}
