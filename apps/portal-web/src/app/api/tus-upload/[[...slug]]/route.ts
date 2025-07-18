import crypto from "crypto";

import { lodash } from "@repo/ts-utils/lodash";
import { S3Store } from "@tus/s3-store";
import { Server } from "@tus/server";
import { settings } from "src/config";
import {
  getFileNameUUID,
  getFileSuffix,
  getObject,
  setObjectMetadata,
  getObjectMetadata,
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

const tusServer = new Server({
  path: "/api/tus-upload",
  datastore: new S3Store({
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
  }),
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
    if (!lastPath) return undefined;
    return Buffer.from(lastPath, "base64url").toString("utf-8");
  },
  onUploadCreate: (_req, upload) => {
    const metadata = upload.metadata;
    if (!metadata?.filename) {
      // eslint-disable-next-line @typescript-eslint/only-throw-error -- required to throw an object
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
    const url = `${settings.oss.domain}/${settings.oss.bucket}/${upload.id}`;
    const originalname = upload.metadata?.filename ?? "";
    const hashFile = upload.metadata?.hashFile === "true";

    const md5 = hashFile ? await handleHashFile(url, originalname) : undefined;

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
