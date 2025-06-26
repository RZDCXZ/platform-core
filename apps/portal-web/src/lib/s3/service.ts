/* eslint-disable @typescript-eslint/no-unsafe-argument -- 历史遗留问题，暂时忽略 */
/* eslint-disable @typescript-eslint/no-unsafe-member-access -- 历史遗留问题，暂时忽略  */
/* eslint-disable @typescript-eslint/no-unsafe-call -- 历史遗留问题，暂时忽略 */
/* eslint-disable @typescript-eslint/no-unsafe-assignment -- 历史遗留问题，暂时忽略 */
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
import { lodash } from "@repo/ts-utils/lodash";

import { settings } from "@/config";

import { setContentType } from "./helper";

/** minio配置
 *  [accessKeyId] {String}：通过minio控制台创建的AccessKey。
 *  [accessKeySecret] {String}：通过minio控制台创建的AccessSecret。
 *  [bucket] {String}：通过控制台或PutBucket创建的bucket。
 *  [region] {String}：bucket所在的区域， 默认oss-cn-hangzhou。
 */

const client = new S3Client({
  forcePathStyle: settings.oss.forcePathStyle,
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
  const fullObjName = [prefix ? lodash.trim(prefix, "/") : null, objName]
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
      url: `${settings.oss.domain}/${settings.oss.bucket}/${fullObjName}`,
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
 * 删除文件
 * @param fileUrl 文件url
 */
export const deleteObject = async (fileUrl: string) => {
  const bucket = settings.oss.bucket;
  const [, key] = fileUrl.split(bucket);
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
  const [, key] = fileUrl.split(bucket);
  try {
    return await client.send(
      new HeadObjectCommand({
        Bucket: bucket,
        Key: key,
      }),
    );
  } catch (err) {
    console.error("Error deleting object:", err);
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
  const [, key] = fileUrl.split(bucket);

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
    console.error("Error setting object metadata:", err);
    return undefined;
  }
};

/**
 * 获取文件
 * @param fileUrl 文件url
 */
export const getObject = async (fileUrl: string): Promise<Blob | undefined> => {
  const bucket = settings.oss.bucket;
  const [, key] = fileUrl.split(bucket);

  try {
    const command = new GetObjectCommand({
      Bucket: bucket,
      Key: key,
    });

    const response = await client.send(command);

    // 检查是否有文件数据流
    if (!response.Body) {
      console.error("Error: No file data received");
      return undefined;
    }

    // 将文件数据流读取为 Blob
    const dataChunks: Uint8Array[] = [];
    for await (const chunk of response.Body as any) {
      dataChunks.push(chunk);
    }
    const blob = new Blob(dataChunks, {
      type: response.ContentType ?? "application/octet-stream",
    });

    return blob;
  } catch (err) {
    console.error("Error downloading file:", err);
    return undefined;
  }
};
