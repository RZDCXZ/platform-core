import crypto from "crypto";

import { S3Store } from "@tus/s3-store";
import { Server } from "@tus/server";
import { trim } from "lodash";

import { settings } from "src/config";
import {
  getFileNameUUID,
  getFileSuffix,
  getObject,
  getObjectMetadata,
  setObjectMetadata,
} from "src/lib/s3";

async function handleHashFile(
  url: string,
  originalname?: string,
): Promise<string | undefined> {
  let md5: string | undefined = undefined;
  try {
    const blob = await getObject(url);
    if (blob) {
      const arrayBuffer = await blob.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      md5 = crypto.createHash("md5").update(buffer).digest("hex");
      const metaData: Record<string, string> = {
        ...(originalname && { originalname }),
        ...(md5 && { md5 }),
      };
      await setObjectMetadata(url, metaData);
    }
  } catch (err) {
    console.error("Failed to calculate or set md5:", err);
  }
  return md5;
}

/**
 * TUS S3Store 标签机制说明：
 *
 * 启用 useTags: true 和 expirationPeriodInMilliseconds 后，S3Store 会为 TUS 临时文件添加标签：
 *
 * 1. .info 文件标签：
 *    - 上传开始时：创建 uploadId.info，标签 Tus-Completed="false"
 *    - 上传完成时：更新 uploadId.info，标签 Tus-Completed="true"
 *
 * 2. .part 文件标签：
 *    - 分片上传过程中的临时文件，也会有相应标签
 *
 * 3. 最终上传文件：
 *    - 通过 completeMultipartUpload 生成的最终文件 NO 标签
 *    - 标签只存在于 TUS 的临时管理文件上
 *
 * 建议在 S3/MinIO 中配置生命周期策略来自动清理 TUS 临时文件：
 *
 * 1. 清理已完成上传的 .info 文件 (Tus-Completed = "true")：
 *    - 可以在 1 天后删除，因为已经不需要断点续传信息了
 *
 * 2. 清理未完成上传的临时文件 (Tus-Completed = "false")：
 *    - 可以在 3-7 天后删除，给用户足够时间重新上传
 *
 * 示例生命周期策略（JSON格式）：
 * {
 *   "Rules": [
 *     {
 *       "ID": "CleanupCompletedTusFiles",
 *       "Status": "Enabled",
 *       "Filter": {
 *         "Tag": {
 *           "Key": "Tus-Completed",
 *           "Value": "true"
 *         }
 *       },
 *       "Expiration": {
 *         "Days": 1
 *       }
 *     },
 *     {
 *       "ID": "CleanupIncompleteTusFiles",
 *       "Status": "Enabled",
 *       "Filter": {
 *         "Tag": {
 *           "Key": "Tus-Completed",
 *           "Value": "false"
 *         }
 *       },
 *       "Expiration": {
 *         "Days": 1
 *       }
 *     }
 *   ]
 * }
 */

const tusServer = new Server({
  path: "/api/tus-upload",
  datastore: new S3Store({
    partSize: 1024 * 1024 * 5,
    // 启用标签功能，用于标识上传完成状态和自动清理
    useTags: true,
    // 设置过期时间（1天），这个参数有两个重要作用：
    // 1. 启用标签功能的必要条件（只有 > 0 才会添加 Tus-Completed 等标签）
    // 2. 定义未完成上传的清理策略：
    //    - 用户开始上传后，如果网络中断或其他原因导致上传未完成
    //    - 系统会在 S3 中保留 .part 分片文件和 .info 元数据文件
    //    - 超过 1 天后，这些未完成的上传会被标记为过期
    //    - 可以通过调用 deleteExpired() 或 S3 生命周期策略自动清理
    //    - 避免 S3 存储空间被大量未完成的上传碎片占用
    expirationPeriodInMilliseconds: 1 * 24 * 60 * 60 * 1000, // 1 days
    s3ClientConfig: {
      bucket: settings.oss.bucket,
      region: settings.oss.region,
      endpoint: settings.oss.endpoint,
      forcePathStyle: settings.oss.forcePathStyle,
      credentials: {
        accessKeyId: settings.oss.accessKeyId,
        secretAccessKey: settings.oss.accessKeySecret,
      },
      requestHandler: {
        requestTimeout: settings.oss.requestTimeout,
        httpAgent: { maxSockets: settings.oss.maxSockets },
        httpsAgent: { maxSockets: settings.oss.maxSockets },
      },
    },
  }),
  respectForwardedHeaders: true,
  namingFunction: (_req, metadata) => {
    const originalname = metadata?.filename;
    const dir = metadata?.dir;
    const fileName =
      getFileNameUUID() + (originalname ? getFileSuffix(originalname) : "");
    const prefix = settings.oss.prefix;
    const pathSegments = [
      prefix ? trim(prefix, "/") : null,
      dir ? trim(dir, "/") : null,
      fileName,
    ];
    return pathSegments.filter(Boolean).join("/");
  },
  generateUrl: (_req, { proto, host, path, id }) => {
    const encodedId = Buffer.from(id, "utf-8").toString("base64url");
    return `${settings.tus.proto || proto}://${host}${path}/${encodedId}`;
  },
  getFileIdFromRequest: (_req, lastPath) => {
    if (!lastPath) return undefined;
    return Buffer.from(lastPath, "base64url").toString("utf-8");
  },
  onUploadCreate: (_req, upload) => {
    const metadata = upload.metadata;
    if (!metadata?.filename) {
      throw {
        status_code: 400,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          success: false,
          data: null,
          error: {
            code: "VALIDATE_FAILED",
            message: "filename is required in metadata",
          },
        }),
      };
    }
    return Promise.resolve({ metadata });
  },
  onUploadFinish: async (_req, upload) => {
    try {
      const url = `${settings.oss.domain}/${settings.oss.bucket}/${upload.id}`;
      const originalname = upload.metadata?.filename ?? "";
      const hashFile = upload.metadata?.hashFile === "true";

      const md5 = hashFile
        ? await handleHashFile(url, originalname)
        : undefined;

      // console.warn("Upload finished successfully:", {
      //   uploadId: upload.id,
      //   filename: originalname,
      //   url,
      //   hasHash: !!md5,
      // });

      return {
        status_code: 200,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: originalname,
          url,
          ...(hashFile && { hash: md5 }),
        }),
      };
    } catch (error) {
      console.error("Upload finish failed:", {
        uploadId: upload.id,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  },
});

export async function HEAD(request: Request) {
  const response = await tusServer.handleWeb(request);

  // 只在 offset 和 length 相等时才执行自定义逻辑，否则直接返回原始 response
  const uploadOffset = response.headers.get("Upload-Offset");
  const uploadLength = response.headers.get("Upload-Length");
  if (!uploadOffset || !uploadLength || uploadOffset !== uploadLength) {
    return response;
  }

  // 解析 base64url 编码的 uploadId
  const url = new URL(request.url);
  const encodedId = url.pathname.split("/").pop();
  let decodedId = "";
  if (encodedId) {
    try {
      decodedId = Buffer.from(encodedId, "base64url").toString("utf-8");
    } catch {
      decodedId = "";
    }
  }

  // 合并 headers
  const newHeaders = new Headers(response.headers);

  if (decodedId) {
    const fileUrl = `${settings.oss.domain}/${settings.oss.bucket}/${decodedId}`;
    newHeaders.set("X-File-URL", fileUrl);

    // 合并 expose headers
    const prevExpose = newHeaders.get("Access-Control-Expose-Headers");
    if (prevExpose) {
      if (
        !prevExpose
          .split(",")
          .map((h) => h.trim())
          .includes("X-File-URL")
      ) {
        newHeaders.set(
          "Access-Control-Expose-Headers",
          prevExpose + ", X-File-URL",
        );
      }
    } else {
      newHeaders.set("Access-Control-Expose-Headers", "X-File-URL");
    }

    const uploadMetadataHeader = newHeaders.get("Upload-Metadata");
    const hashFile =
      uploadMetadataHeader?.includes("hashFile dHJ1ZQ==") ?? false;

    if (hashFile) {
      let md5: string | undefined = undefined;
      // 获取 S3 metadata 并设置 X-File-Hash
      try {
        const metaRes = await getObjectMetadata(fileUrl);
        if (metaRes?.Metadata?.md5) {
          md5 = metaRes.Metadata.md5;
        }
      } catch (err) {
        // 获取失败不影响主流程
        console.error("Failed to get S3 metadata:", err);
      }

      if (!md5) {
        md5 = await handleHashFile(fileUrl);
      }

      if (md5) {
        newHeaders.set("X-File-Hash", md5);
        // 让前端能访问 X-File-Hash
        const expose = newHeaders.get("Access-Control-Expose-Headers") || "";
        if (
          !expose
            .split(",")
            .map((h) => h.trim())
            .includes("X-File-Hash")
        ) {
          newHeaders.set(
            "Access-Control-Expose-Headers",
            expose ? expose + ", X-File-Hash" : "X-File-Hash",
          );
        }
      }
    }
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: newHeaders,
  });
}

export const GET = (req: Request) => tusServer.handleWeb(req);
export const POST = (req: Request) => tusServer.handleWeb(req);
export const PATCH = (req: Request) => tusServer.handleWeb(req);
export const DELETE = (req: Request) => tusServer.handleWeb(req);
export const OPTIONS = (req: Request) => tusServer.handleWeb(req);
