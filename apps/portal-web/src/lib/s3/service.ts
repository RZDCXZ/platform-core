/* eslint-disable @typescript-eslint/no-explicit-any -- 历史遗留问题，暂时忽略  */
"use server";

import {
  type AbortMultipartUploadCommandOutput,
  type CompleteMultipartUploadCommandOutput,
  CopyObjectCommand,
  type CopyObjectCommandInput,
  type CopyObjectCommandOutput,
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  type HeadObjectCommandOutput,
  S3Client,
} from "@aws-sdk/client-s3";
import { Upload as s3Upload } from "@aws-sdk/lib-storage";
import { trim } from "lodash";

import { settings } from "@/config";

import { buildObjectUrl, setContentType } from "./helper";

/** minio配置
 *  [accessKeyId] {String}：通过minio控制台创建的AccessKey。
 *  [accessKeySecret] {String}：通过minio控制台创建的AccessSecret。
 *  [bucket] {String}：通过控制台或PutBucket创建的bucket。
 *  [region] {String}：bucket所在的区域， 默认oss-cn-hangzhou。
 */

const client = new S3Client({
  ...(!settings.oss.virtualHostedStyle ? { forcePathStyle: settings.oss.forcePathStyle } : {}),
  endpoint: settings.oss.endpoint,
  credentials: {
    accessKeyId: settings.oss.accessKeyId,
    secretAccessKey: settings.oss.accessKeySecret,
  },
  region: settings.oss.region,
});

/**
 *  上传文件，大小不能超过10M
 * @param {string} ObjName OSS的储存路径和文件名字
 * @param {string} fileUrl 本地文件
 * @retruns Promise
 */

export interface MutiResult {
  errCode: number;
  s3Result?:
    | AbortMultipartUploadCommandOutput
    | CompleteMultipartUploadCommandOutput;
  url?: string;
  name?: string;
  error?: any;
}

export const mutiload = async ({
  objName,
  file,
  onProgress,
  originalname,
  md5Metadata,
}: {
  objName: string;
  file: any;
  onProgress?: any;
  originalname?: string;
  md5Metadata?: string;
}): Promise<MutiResult> => {
  const prefix = settings.oss.prefix || "";
  const fullObjName = [prefix ? trim(prefix, "/") : null, objName]
    .filter(Boolean)
    .join("/");

  const metaData: Record<string, string> = {
    ...(originalname && { originalname }),
    ...(md5Metadata && { md5: md5Metadata }),
  };
  try {
    const parallelUploads3 = new s3Upload({
      client: client,
      queueSize: 4,
      partSize: 1024 * 1024 * 5,
      leavePartsOnError: false,
      params: {
        Bucket: settings.oss.bucket,
        Key: fullObjName,
        Body: file,
        ChecksumAlgorithm: "CRC32",
        ContentType: setContentType(objName),
        Metadata: metaData,
      },
    });

    parallelUploads3.on("httpUploadProgress", (progress: any) => {
      // 统计上传进度
      onProgress?.({
        percent: Math.round((progress.loaded / progress.total) * 100).toFixed(
          2,
        ),
      });
    });

    const res = await parallelUploads3.done();
    return {
      ...res,
      url: settings.oss.virtualHostedStyle
        ? `${settings.oss.domain}/${fullObjName}`
        : `${settings.oss.domain}/${settings.oss.bucket}/${fullObjName}`,
      name: originalname,
      errCode: 0,
    };
  } catch (error) {
    return {
      errCode: 1,
      error,
    };
  }
};

/**
 * 从文件URL或路径中提取对象Key
 * 处理多种格式：
 * 1. 完整URL - 路径风格: https://domain/bucket/key
 * 2. 完整URL - 虚拟主机风格: https://bucket.domain/key
 * 3. 路径格式: /bucket/key 或 /key 或 key
 */
const extractKeyFromUrl = (fileUrl: string): string | null => {
  try {
    const bucket = settings.oss.bucket;

    // 检查是否是完整的URL
    let pathname: string;
    if (fileUrl.startsWith("http://") || fileUrl.startsWith("https://")) {
      const url = new URL(fileUrl);
      pathname = url.pathname;
    } else {
      // 如果不是完整URL，直接作为路径处理
      pathname = fileUrl.startsWith("/") ? fileUrl : `/${fileUrl}`;
    }

    if (settings.oss.virtualHostedStyle) {
      // 虚拟主机风格: https://bucket.domain/key 或 /key
      // 直接使用pathname（去掉前导斜杠）
      return pathname.substring(1);
    } else {
      // 路径风格: https://domain/bucket/key 或 /bucket/key
      const pathParts = pathname.split("/").filter(Boolean); // 过滤空字符串
      const bucketIndex = pathParts.indexOf(bucket);

      if (bucketIndex !== -1) {
        // 找到bucket，返回bucket后面的部分作为key
        return pathParts.slice(bucketIndex + 1).join("/");
      } else {
        // 没有找到bucket，可能传入的路径就是key本身
        return pathParts.join("/");
      }
    }
  } catch (error) {
    console.error("Failed to parse URL:", fileUrl, error);
    return null;
  }
};

/**
 * 删除文件
 * @param fileUrl 文件url
 */
export const deleteObject = async (fileUrl: string) => {
  const bucket = settings.oss.bucket;
  const key = extractKeyFromUrl(fileUrl);
  if (!key) {
    console.error("Cannot extract key from URL:", fileUrl);
    return;
  }
  try {
    await client.send(
      new DeleteObjectCommand({
        Bucket: bucket,
        Key: key,
      }),
    );
  } catch (err) {
    console.error("Error deleting object:", {
      fileUrl,
      key,
      error: err instanceof Error ? err.message : String(err),
    });
  }
};

/**
 * 获取文件元信息
 * @param fileUrl 文件url
 */
export const getObjectMetadata = async (
  fileUrl: string,
): Promise<HeadObjectCommandOutput | undefined> => {
  const bucket = settings.oss.bucket;
  const key = extractKeyFromUrl(fileUrl);
  if (!key) {
    console.error("Cannot extract key from URL:", fileUrl);
    return;
  }
  try {
    const result = await client.send(
      new HeadObjectCommand({
        Bucket: bucket,
        Key: key,
      }),
    );
    return result;
  } catch (err) {
    console.error("Error getting object metadata:", {
      fileUrl,
      key,
      error: err instanceof Error ? err.message : String(err),
    });
    return undefined;
  }
};

/**
 * 设置对象的元数据（会通过覆盖方式实现）
 * @param fileUrl 文件 URL
 * @param metadata 要设置的元数据键值对
 */
export const setObjectMetadata = async (
  fileUrl: string,
  metadata: Record<string, string>,
): Promise<CopyObjectCommandOutput | undefined> => {
  const bucket = settings.oss.bucket;
  const key = extractKeyFromUrl(fileUrl);
  if (!key) {
    console.error("Cannot extract key from URL:", fileUrl);
    return;
  }
  const input: CopyObjectCommandInput = {
    Bucket: bucket,
    Key: key,
    CopySource: `/${bucket}/${key}`,
    Metadata: metadata,
    MetadataDirective: "REPLACE", // 必须设置为 REPLACE，才会更新 metadata
  };

  try {
    const result = await client.send(new CopyObjectCommand(input));
    return result;
  } catch (err) {
    console.error("Error setting object metadata:", {
      fileUrl,
      key,
      error: err instanceof Error ? err.message : String(err),
    });
    return undefined;
  }
};

/**
 * 迁移对象到新的位置（复制并删除原对象）
 * @param sourceKey 源对象的 key
 * @param targetKey 目标对象的 key
 * @returns 迁移结果
 */
export const migrateObject = async (
  sourceKey: string,
  targetKey: string,
  virtualHostedStyle?: boolean,
): Promise<{ success: boolean; error?: string; targetUrl?: string }> => {
  const bucket = settings.oss.bucket;

  try {
    // 1. 复制对象到目标位置
    await client.send(
      new CopyObjectCommand({
        Bucket: bucket,
        Key: targetKey,
        CopySource: `/${bucket}/${sourceKey}`,
      }),
    );

    // 2. 删除原始对象
    await client.send(
      new DeleteObjectCommand({
        Bucket: bucket,
        Key: sourceKey,
      }),
    );

    // 3. 构建目标 URL
    const targetUrl = virtualHostedStyle
      ? `${settings.oss.domain}/${targetKey}`
      : `${settings.oss.domain}/${bucket}/${targetKey}`;
    return {
      success: true,
      targetUrl,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("Object migration failed:", {
      sourceKey,
      targetKey,
      error: errorMessage,
    });
    return {
      success: false,
      error: errorMessage,
    };
  }
};

/**
 * 复制对象到新位置（保留原对象）
 * @param sourceKey 源对象的 key
 * @param targetKey 目标对象的 key
 * @returns 复制结果
 */
export const copyObject = async (
  sourceKey: string,
  targetKey: string,
): Promise<{ success: boolean; error?: string; targetUrl?: string }> => {
  const bucket = settings.oss.bucket;

  try {
    await client.send(
      new CopyObjectCommand({
        Bucket: bucket,
        Key: targetKey,
        CopySource: `/${bucket}/${sourceKey}`,
      }),
    );

    const targetUrl = settings.oss.virtualHostedStyle
      ? `${settings.oss.domain}/${targetKey}`
      : `${settings.oss.domain}/${bucket}/${targetKey}`;

    return {
      success: true,
      targetUrl,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("Object copy failed:", {
      sourceKey,
      targetKey,
      error: errorMessage,
    });
    return {
      success: false,
      error: errorMessage,
    };
  }
};

/**
 * 智能迁移对象（带回退机制）
 * @param sourceKey 源对象 key
 * @param targetKey 目标对象 key
 * @param options 配置选项
 * @returns 迁移结果，包含最终使用的 URL 和 key
 */
export const migrateObjectWithFallback = async (
  sourceKey: string,
  targetKey: string,
  options?: {
    domain?: string;
    bucket?: string;
    virtualHostedStyle?: boolean;
  }
): Promise<{
  success: boolean;
  finalUrl: string;
  finalKey: string;
  migrated: boolean;
  error?: string;
}> => {
  const { domain, bucket, virtualHostedStyle } = {
    domain: settings.oss.domain,
    bucket: settings.oss.bucket,
    virtualHostedStyle: settings.oss.virtualHostedStyle,
    ...options,
  };

  try {
    // 尝试迁移对象
    const migrationResult = await migrateObject(sourceKey, targetKey, virtualHostedStyle);

    if (migrationResult.success && migrationResult.targetUrl) {
      return {
        success: true,
        finalUrl: migrationResult.targetUrl,
        finalKey: targetKey,
        migrated: true,
      };
    } else {
      // 迁移失败，使用原始位置
      const fallbackUrl = buildObjectUrl(sourceKey, { domain, bucket, virtualHostedStyle });
      return {
        success: true,
        finalUrl: fallbackUrl,
        finalKey: sourceKey,
        migrated: false,
        error: migrationResult.error,
      };
    }
  } catch (error) {
    // 迁移过程出错，使用原始位置
    const fallbackUrl = buildObjectUrl(sourceKey, { domain, bucket, virtualHostedStyle });
    const errorMessage = error instanceof Error ? error.message : String(error);

    return {
      success: true,
      finalUrl: fallbackUrl,
      finalKey: sourceKey,
      migrated: false,
      error: errorMessage,
    };
  }
};

/**
 * 获取文件
 * @param fileUrl 文件url
 */
export const getObject = async (fileUrl: string): Promise<Blob | undefined> => {
  const bucket = settings.oss.bucket;
  const key = extractKeyFromUrl(fileUrl);
  if (!key) {
    console.error("Cannot extract key from URL:", fileUrl);
    return;
  }
  try {
    const command = new GetObjectCommand({
      Bucket: bucket,
      Key: key,
    });

    const response = await client.send(command);

    // 检查是否有文件数据流
    if (!response.Body) {
      console.error("Error: No file data received", { fileUrl, key });
      return undefined;
    }

    // 将文件数据流读取为 Blob
    const dataChunks: Uint8Array[] = [];
    for await (const chunk of response.Body as any) {
      dataChunks.push(chunk);
    }
    const blob = new Blob(dataChunks as any, {
      type: response.ContentType ?? "application/octet-stream",
    });

    return blob;
  } catch (err) {
    console.error("Error downloading file:", {
      fileUrl,
      key,
      error: err instanceof Error ? err.message : String(err),
    });
    return undefined;
  }
};
