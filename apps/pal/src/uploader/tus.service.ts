import { Injectable } from "@nestjs/common";
import { lodash } from "@repo/ts-utils/lodash";
import { S3Store } from "@tus/s3-store";
import { Server } from "@tus/server";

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
          prefix ? lodash.trim(prefix, "/") : null,
          dir ? lodash.trim(dir, "/") : null,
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
        const url = `${settings.oss.domain}/${settings.oss.bucket}/${upload.id}`;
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
