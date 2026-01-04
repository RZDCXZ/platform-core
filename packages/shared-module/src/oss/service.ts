import { Logger } from "@nestjs/common";
import * as Minio from "minio";

import { MinioConfig, MinioUploadOptions } from "./types";

/**
 * MinIO 工具类
 * 提供文件上传、下载、删除等功能
 */
export class MinioService {
  private readonly client: Minio.Client;
  private readonly logger = new Logger(MinioService.name);
  private readonly config: MinioConfig;

  constructor(config: MinioConfig) {
    this.config = config;

    // 创建 MinIO 客户端
    this.client = new Minio.Client({
      endPoint: this.extractEndpoint(config.endpoint),
      port: this.extractPort(config.endpoint),
      useSSL: config.endpoint.startsWith("https://"),
      accessKey: config.accessKeyId,
      secretKey: config.accessKeySecret,
      region: config.region,
    });

    this.logger.log(
      `MinIO client initialized for endpoint: ${config.endpoint}`,
    );
  }

  /**
   * 从完整的 endpoint URL 中提取主机名
   */
  private extractEndpoint(endpoint: string): string {
    const url = new URL(endpoint);
    return url.hostname;
  }

  /**
   * 从完整的 endpoint URL 中提取端口号
   */
  private extractPort(endpoint: string): number | undefined {
    const url = new URL(endpoint);
    if (url.port) {
      return parseInt(url.port, 10);
    }
    // 如果没有显式端口，根据协议返回默认端口
    return url.protocol === "https:" ? 443 : 80;
  }

  /**
   * 上传文件到 MinIO
   * @param objectName 对象名称（文件路径）
   * @param data 文件数据（字符串或 Buffer）
   * @param options 上传选项
   */
  async uploadObject(
    objectName: string,
    data: string | Buffer,
    options: MinioUploadOptions = {},
  ): Promise<string> {
    try {
      // 添加前缀
      const fullObjectName = this.config.prefix
        ? `${this.config.prefix}/${objectName}`.replace(/\/+/g, "/")
        : objectName;

      // 准备上传数据
      const buffer =
        typeof data === "string" ? Buffer.from(data, "utf-8") : data;

      // 设置元数据
      const metaData: Record<string, string> = {
        "Content-Type": options.contentType || "application/json",
        ...options.metadata,
      };

      // 执行上传
      await this.client.putObject(
        this.config.bucket,
        fullObjectName,
        buffer,
        buffer.length,
        metaData,
      );

      this.logger.log(`Successfully uploaded object: ${fullObjectName}`);

      // 返回访问 URL
      const url = this.getObjectUrl(fullObjectName);
      return url;
    } catch (error) {
      this.logger.error(`Failed to upload object ${objectName}:`, error);
      throw error;
    }
  }

  /**
   * 获取对象的访问 URL
   * @param objectName 对象名称
   */
  private getObjectUrl(objectName: string): string {
    if (this.config.domain) {
      return `${this.config.domain}/${this.config.bucket}/${objectName}`;
    }

    // 构建默认 URL
    const protocol = this.config.endpoint.startsWith("https://")
      ? "https"
      : "http";
    const endpoint = this.extractEndpoint(this.config.endpoint);
    const port = this.extractPort(this.config.endpoint);

    let url = `${protocol}://${endpoint}`;
    if (port && port !== 80 && port !== 443) {
      url += `:${port}`;
    }

    return `${url}/${this.config.bucket}/${objectName}`;
  }

  /**
   * 下载文件从 MinIO
   * @param objectName 对象名称
   */
  async downloadObject(objectName: string): Promise<Buffer> {
    try {
      const fullObjectName = this.config.prefix
        ? `${this.config.prefix}/${objectName}`.replace(/\/+/g, "/")
        : objectName;

      const dataStream = await this.client.getObject(
        this.config.bucket,
        fullObjectName,
      );

      // 将流转换为 Buffer
      const chunks: Buffer[] = [];
      return new Promise((resolve, reject) => {
        dataStream.on("data", (chunk) => chunks.push(chunk));
        dataStream.on("end", () => resolve(Buffer.concat(chunks)));
        dataStream.on("error", reject);
      });
    } catch (error) {
      this.logger.error(`Failed to download object ${objectName}:`, error);
      throw error;
    }
  }

  /**
   * 删除文件从 MinIO
   * @param objectName 对象名称
   */
  async deleteObject(objectName: string): Promise<void> {
    try {
      const fullObjectName = this.config.prefix
        ? `${this.config.prefix}/${objectName}`.replace(/\/+/g, "/")
        : objectName;

      await this.client.removeObject(this.config.bucket, fullObjectName);
      this.logger.log(`Successfully deleted object: ${fullObjectName}`);
    } catch (error) {
      this.logger.error(`Failed to delete object ${objectName}:`, error);
      throw error;
    }
  }

  /**
   * 检查对象是否存在
   * @param objectName 对象名称
   */
  async objectExists(objectName: string): Promise<boolean> {
    try {
      const fullObjectName = this.config.prefix
        ? `${this.config.prefix}/${objectName}`.replace(/\/+/g, "/")
        : objectName;

      await this.client.statObject(this.config.bucket, fullObjectName);
      return true;
    } catch (error) {
      if (
        error &&
        typeof error === "object" &&
        "code" in error &&
        error.code === "NotFound"
      ) {
        return false;
      }
      this.logger.error(
        `Failed to check object existence ${objectName}:`,
        error,
      );
      throw error;
    }
  }

  /**
   * 获取对象信息
   * @param objectName 对象名称
   */
  async getObjectInfo(objectName: string): Promise<Minio.BucketItemStat> {
    try {
      const fullObjectName = this.config.prefix
        ? `${this.config.prefix}/${objectName}`.replace(/\/+/g, "/")
        : objectName;

      const stat = await this.client.statObject(
        this.config.bucket,
        fullObjectName,
      );
      return stat;
    } catch (error) {
      this.logger.error(`Failed to get object info ${objectName}:`, error);
      throw error;
    }
  }
}
