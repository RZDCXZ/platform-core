import { Readable } from "stream";

import {
  AbortMultipartUploadCommandOutput,
  CompleteMultipartUploadCommandOutput,
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  HeadObjectCommandOutput,
  S3Client,
} from "@aws-sdk/client-s3";
import { Upload as s3Upload } from "@aws-sdk/lib-storage";
import { trim } from "lodash";

import { settings } from "src/config";

/** minio配置
 *  [accessKeyId] {String}：通过minio控制台创建的AccessKey。
 *  [accessKeySecret] {String}：通过minio控制台创建的AccessSecret。
 *  [bucket] {String}：通过控制台或PutBucket创建的bucket。
 *  [region] {String}：bucket所在的区域， 默认oss-cn-hangzhou。
 */

const client = new S3Client({
  ...(!settings.oss.virtualHostedStyle ? { forcePathStyle: settings.oss.forcePathStyle } : {}), // 当为 false 时，使用虚拟主机风格访问
  endpoint: settings.oss.endpoint,
  requestHandler: {
    requestTimeout: settings.oss.requestTimeout,
    httpAgent: { maxSockets: settings.oss.maxSockets },
    httpsAgent: { maxSockets: settings.oss.maxSockets },
  },
  credentials: {
    accessKeyId: settings.oss.accessKeyId,
    secretAccessKey: settings.oss.accessKeySecret,
  },
  region: settings.oss.region,
});

const setContentType = (type: string) => {
  if (type.indexOf(".bmp") !== -1) {
    return "image/bmp";
  } else if (type.indexOf(".gif") !== -1) {
    return "image/gif";
  } else if (
    type.indexOf(".jpeg") !== -1 ||
    type.indexOf(".jpg") !== -1 ||
    type.indexOf(".png") !== -1
  ) {
    return "image/jpg";
  }
  return "application/octet-stream";
};

/**
 * 从文件URL中提取对象Key
 * 处理两种URL格式：
 * 1. 路径风格: https://domain/bucket/key
 * 2. 虚拟主机风格: https://bucket.domain/key
 */
const extractKeyFromUrl = (fileUrl: string): string | null => {
  try {
    const url = new URL(fileUrl);
    const bucket = settings.oss.bucket;

    if (settings.oss.virtualHostedStyle) {
      // 虚拟主机风格: https://bucket.domain/key
      // 直接使用pathname（去掉前导斜杠）
      return url.pathname.substring(1);
    } else {
      // 路径风格: https://domain/bucket/key
      const pathParts = url.pathname.split("/");
      const bucketIndex = pathParts.indexOf(bucket);

      if (bucketIndex === -1) {
        return null;
      }

      return pathParts.slice(bucketIndex + 1).join("/");
    }
  } catch (error) {
    console.error("Failed to parse URL:", fileUrl, error);
    return null;
  }
};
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
  md5,
}: {
  objName: string;
  file: any;
  onProgress?: any;
  originalname?: string;
  md5?: string;
}): Promise<MutiResult> => {
  const prefix = settings.oss.prefix || "";
  const fullObjName = [prefix ? trim(prefix, "/") : null, objName]
    .filter(Boolean)
    .join("/");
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
        ContentType: setContentType(objName),
        ...(originalname && { Metadata: { originalname } }),
        ...(md5 && { ContentMD5: md5 }),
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
 * 生成随机文件名称
 * 规则八位随机字符，加下划线连接时间戳
 */
export const getFileNameUUID = () => {
  function rx() {
    return (((1 + Math.random()) * 0x10000) | 0).toString(16).substring(1);
  }
  return `${+new Date()}_${rx()}${rx()}`;
};

/**
 * 获取文件的后缀名
 */

export const getFileSuffix = (fileName: string) => {
  const obj = fileName;
  const index = obj.lastIndexOf(".");
  return obj.substring(index, obj.length);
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
    console.error("Error deleting object:", err);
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
    return undefined;
  }

  try {
    return await client.send(
      new HeadObjectCommand({
        Bucket: bucket,
        Key: key,
      }),
    );
  } catch (err) {
    console.error("Error getting object metadata:", err);
    return undefined;
  }
};

/**
 * 获取文件
 * @param fileUrl 文件url
 */
export const getObject = async (fileUrl: string): Promise<Buffer | undefined> => {
  const bucket = settings.oss.bucket;
  const key = extractKeyFromUrl(fileUrl);

  if (!key) {
    console.error("Cannot extract key from URL:", fileUrl);
    return undefined;
  }

  try {
    const command = new GetObjectCommand({
      Bucket: bucket,
      Key: key,
    });

    const response = await client.send(command);
    const stream = response.Body;
    if (!stream) {
      throw new Error("Response body is empty");
    }

    const chucks: Uint8Array[] = [];
    for await (const chuck of stream as Readable) {
      chucks.push(chuck);
    }

    return Buffer.concat(chucks);
  } catch (err) {
    console.error("Error get file:", err);
    return undefined;
  }
};

export const headObject = async (
  fileUrl: string,
): Promise<HeadObjectCommandOutput | null> => {
  const bucket = settings.oss.bucket;
  const key = extractKeyFromUrl(fileUrl);

  if (!key) {
    console.error("Cannot extract key from URL:", fileUrl);
    return null;
  }

  try {
    const command = new HeadObjectCommand({
      Bucket: bucket,
      Key: key,
    });

    const response = await client.send(command);
    return response;
  } catch (err) {
    console.error("Error head file:", err);
    return null;
  }
};

/**
 * 获取文件流
 * @param fileUrl 文件地址
 * @returns
 */
export const getObjectStream = async (fileUrl: string) => {
  const bucket = settings.oss.bucket;
  // 使用统一的URL解析函数
  const key = extractKeyFromUrl(fileUrl);

  if (!key) {
    console.error("Cannot extract key from URL:", fileUrl);
    return undefined;
  }

  const command = new GetObjectCommand({
    Bucket: bucket,
    Key: key,
  });

  const response = await client.send(command);
  return response.Body;
};
