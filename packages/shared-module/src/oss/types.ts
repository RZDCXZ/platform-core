/**
 * MinIO 配置接口
 */
export interface MinioConfig {
  endpoint: string;
  accessKeyId: string;
  accessKeySecret: string;
  bucket: string;
  region: string;
  forcePathStyle?: boolean;
  requestTimeout?: number;
  maxSockets?: number;
  domain?: string;
  prefix?: string;
}

/**
 * MinIO 上传选项
 */
export interface MinioUploadOptions {
  contentType?: string;
  metadata?: Record<string, string>;
}
