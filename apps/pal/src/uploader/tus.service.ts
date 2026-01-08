import { Injectable } from "@nestjs/common";
import { S3Store } from "@tus/s3-store";
import { Server } from "@tus/server";
import { trim } from "lodash";

import { errCodes } from "src/common";
import { settings } from "src/config";
import { getFileNameUUID, getFileSuffix } from "src/lib/s3";

@Injectable()
export class TusService {
  private tusServer: Server;

  constructor() {
    this.initializeTusServer();
  }

  private initializeTusServer() {
    // 使用现有的S3配置
    const datastore = new S3Store({
      partSize: 1024 * 1024 * 5,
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
        ...(!settings.oss.virtualHostedStyle
          ? { forcePathStyle: settings.oss.forcePathStyle } : {}),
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
    });

    this.tusServer = new Server({
      path: `${settings.prefix}/upload-file`,
      datastore,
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
        if (!lastPath) {
          return undefined;
        }
        return Buffer.from(lastPath, "base64url").toString("utf-8");
      },

      onUploadCreate: async (_req, res, upload) => {
        const metadata = upload.metadata;

        if (!metadata.filename) {
          throw {
            status_code: 400,
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              code: errCodes.VALIDATE_FAILED,
              message: "filename is required in metadata",
            }),
          };
        }

        return res;
      },

      onUploadFinish: async (_req, res, upload) => {
        const url = settings.oss.virtualHostedStyle
          ? `${settings.oss.domain}/${upload.id}`
          : `${settings.oss.domain}/${settings.oss.bucket}/${upload.id}`;
        return {
          res,
          status_code: 200,
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: upload.metadata.filename,
            url,
          }),
        };
      },

      onIncomingRequest: async (req, res, uploadId) => {
        if (req.method === "HEAD" && uploadId) {
          const url = `${settings.oss.domain}/${settings.oss.bucket}/${uploadId}`;
          res.setHeader("X-File-URL", url);

          const prev = res.getHeader("Access-Control-Expose-Headers");
          let exposeHeaders = "X-File-URL";
          if (prev) {
            const prevList = prev
              .toString()
              .split(",")
              .map((h) => h.trim());
            if (!prevList.includes("X-File-URL")) {
              exposeHeaders = prevList.concat("X-File-URL").join(", ");
            } else {
              exposeHeaders = prevList.join(", ");
            }
          }
          res.setHeader("Access-Control-Expose-Headers", exposeHeaders);
        }
      },
    });
  }

  getTusServer(): Server {
    return this.tusServer;
  }
}
