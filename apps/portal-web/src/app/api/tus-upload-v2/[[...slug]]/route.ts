import { S3Store } from "@tus/s3-store";
import { Server } from "@tus/server";

import { settings } from "src/config";
import {
  generateUniqueFileName,
  buildObjectPath,
  buildObjectUrl,
  migrateObjectWithFallback,
  deleteObject,
} from "src/lib/s3";

/**
 * TUS 服务器配置选项
 */
interface TusServerConfigOptions {
  /** API 路径前缀 */
  path?: string;
  /** S3 分片大小（字节） */
  partSize?: number;
  /** 过期时间（毫秒） */
  expirationPeriodInMilliseconds?: number;
  /** 是否启用标签功能 */
  useTags?: boolean;
  /** 是否尊重转发的 headers */
  respectForwardedHeaders?: boolean;
  /** 自定义请求超时时间 */
  requestTimeout?: number;
  /** 最大并发连接数 */
  maxSockets?: number;
}

/**
 * 创建优化的 TUS 服务器实例
 */
function createTusServer(options: TusServerConfigOptions = {}): Server {
  const {
    path = "/api/tus-upload-v2",
    partSize = 1024 * 1024 * 5, // 5MB
    expirationPeriodInMilliseconds = 1 * 24 * 60 * 60 * 1000, // 1 day
    useTags = true,
    respectForwardedHeaders = true,
    requestTimeout = settings.oss.requestTimeout,
    maxSockets = settings.oss.maxSockets,
  } = options;

  try {
    const s3Store = createS3Store({
      partSize,
      expirationPeriodInMilliseconds,
      useTags,
      requestTimeout,
      maxSockets,
    });

    const server = new Server({
      path,
      datastore: s3Store,
      respectForwardedHeaders,
      onUploadFinish: handleUploadFinish,
      generateUrl: (req, upload) => {
        // 构建完整的上传 URL
        return `${settings.tus.proto || upload.proto}://${upload.host}${upload.path}/${upload.id}`;
      },
    });
    return server;
  } catch (error) {
    console.error("Failed to create TUS server:", error);
    throw error;
  }
}

/**
 * 创建 S3Store 实例
 */
function createS3Store(options: {
  partSize: number;
  expirationPeriodInMilliseconds: number;
  useTags: boolean;
  requestTimeout?: number;
  maxSockets?: number;
}): S3Store {
  const {
    partSize,
    expirationPeriodInMilliseconds,
    useTags,
    requestTimeout,
    maxSockets,
  } = options;

  return new S3Store({
    partSize,
    useTags,
    expirationPeriodInMilliseconds,
    s3ClientConfig: {
      bucket: settings.oss.bucket,
      region: settings.oss.region,
      endpoint: settings.oss.endpoint,
      ...(!settings.oss.virtualHostedStyle ? { forcePathStyle: settings.oss.forcePathStyle } : {}),
      credentials: {
        accessKeyId: settings.oss.accessKeyId,
        secretAccessKey: settings.oss.accessKeySecret,
      },
      requestHandler: {
        requestTimeout: requestTimeout || settings.oss.requestTimeout,
        httpAgent: { maxSockets: maxSockets || settings.oss.maxSockets },
        httpsAgent: { maxSockets: maxSockets || settings.oss.maxSockets },
      },
    },
  });
}

/**
 * 处理 TUS 上传完成后的文件迁移
 * @param uploadId TUS 上传 ID
 * @param metadata 上传元数据
 * @returns 迁移结果
 */
async function handleTusUploadMigration(
  uploadId: string,
  metadata?: Record<string, string | null>,
): Promise<{
  success: boolean;
  finalUrl: string;
  finalKey: string;
  migrated: boolean;
  error?: string;
}> {
  const originalName = metadata?.filename
    ? decodeURIComponent(metadata.filename)
    : "";
  const dir = metadata?.dir;
  const originalUrl = buildObjectUrl(uploadId, {
    domain: settings.oss.domain,
    bucket: settings.oss.bucket,
    virtualHostedStyle: settings.oss.virtualHostedStyle,
  });
  // 只要有 dir 或 originalName 其中之一，就执行迁移
  if (dir || originalName) {
    // 构建目标路径
    const targetFileName = generateUniqueFileName(originalName);
    const targetKey = buildObjectPath(settings.oss.prefix, dir, targetFileName);
    // 删除临时文件 *.info
    const originalUrlForDelete = buildObjectUrl(uploadId + ".info", {
      domain: settings.oss.endpoint,
      bucket: settings.oss.bucket,
      virtualHostedStyle: false,
    });
    await deleteObject(originalUrlForDelete);
    // 执行文件迁移
    return await migrateObjectWithFallback(uploadId, targetKey, {
      virtualHostedStyle: settings.oss.virtualHostedStyle,
    });
  } else {
    // 没有指定目录或文件名，使用原始位置
    return {
      success: true,
      finalUrl: originalUrl,
      finalKey: uploadId,
      migrated: false,
    };
  }
}

/**
 * 处理上传完成事件，包含文件迁移逻辑
 */
async function handleUploadFinish(
  _req: Request,
  upload: {
    id: string;
    metadata?: Record<string, string | null>;
    size?: number;
  },
) {
  try {
    // 使用封装的迁移函数处理文件迁移
    const migrationResult = await handleTusUploadMigration(
      upload.id,
      upload.metadata,
    );

    // 如果迁移失败，记录警告
    if (!migrationResult.migrated && migrationResult.error) {
      console.warn("File migration failed, using original location:", {
        uploadId: upload.id,
        error: migrationResult.error,
      });
    }

    // 构建响应数据
    const responseData: Record<string, unknown> = {
      name: upload.metadata?.filename
        ? decodeURIComponent(upload.metadata.filename)
        : "",
      url: migrationResult.finalUrl,
    };

    return {
      status_code: 200,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(responseData),
    };
  } catch (error) {
    console.error("Upload finish failed:", {
      uploadId: upload.id,
      error: error instanceof Error ? error.message : String(error),
    });

    // 返回符合TUS协议的错误响应，而不是throw
    return {
      status_code: 500,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        success: false,
        data: null,
        error: {
          code: "SERVER_ERROR",
          message: `Upload finish failed: ${error instanceof Error ? error.message : String(error)}`,
        },
      }),
    };
  }
}
/**
 * TUS 上传服务器 v2 - 优化版本
 */

// 创建 TUS 服务器实例，使用优化的配置
let tusServer: Server | null = null;
let serverError: Error | null = null;

try {
  tusServer = createTusServer({
    path: "/api/tus-upload-v2",
    partSize: 1024 * 1024 * 8, // 8MB (比 v1 更大的分片，提高性能)
    expirationPeriodInMilliseconds: 1 * 24 * 60 * 60 * 1000, // 1 day
    useTags: true,
    respectForwardedHeaders: true,
    requestTimeout: settings.oss.requestTimeout,
    maxSockets: settings.oss.maxSockets,
  });
} catch (error) {
  serverError = error instanceof Error ? error : new Error(String(error));
  console.error("Failed to initialize TUS server:", serverError);
}

/**
 * 获取TUS服务器实例或返回错误响应
 */
function getTusServerOrError(): Server | Response {
  if (!tusServer) {
    const errorMessage = serverError ? serverError.message : "TUS server not initialized";
    return new Response(
      JSON.stringify({
        error: {
          code: "SERVER_INIT_FAILED",
          message: `TUS server initialization failed: ${errorMessage}`,
        },
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
  return tusServer;
}

/**
 * 处理 HEAD 请求
 * 直接委托给 TUS 服务器处理
 */
export const HEAD = (req: Request) => {
  const serverOrError = getTusServerOrError();
  if (serverOrError instanceof Response) {
    return serverOrError;
  }

  try {
    return serverOrError.handleWeb(req);
  } catch (error) {
    console.error("HEAD request failed:", {
      url: req.url,
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    });
    return new Response(
      JSON.stringify({
        error: {
          code: "SERVER_ERROR",
          message: error instanceof Error ? error.message : String(error),
        },
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
};

/**
 * 其他 HTTP 方法的处理器
 * 直接委托给 TUS 服务器处理
 */
export const GET = (req: Request) => {
  const serverOrError = getTusServerOrError();
  if (serverOrError instanceof Response) {
    return serverOrError;
  }

  try {
    return serverOrError.handleWeb(req);
  } catch (error) {
    console.error("GET request failed:", {
      url: req.url,
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    });
    return new Response(
      JSON.stringify({
        error: {
          code: "SERVER_ERROR",
          message: error instanceof Error ? error.message : String(error),
        },
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
};

export const POST = (req: Request) => {
  const serverOrError = getTusServerOrError();
  if (serverOrError instanceof Response) {
    return serverOrError;
  }

  try {
    return serverOrError.handleWeb(req);
  } catch (error) {
    console.error("POST request failed:", {
      url: req.url,
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    });
    return new Response(
      JSON.stringify({
        error: {
          code: "SERVER_ERROR",
          message: error instanceof Error ? error.message : String(error),
        },
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
};

export const PATCH = (req: Request) => {
  const serverOrError = getTusServerOrError();
  if (serverOrError instanceof Response) {
    return serverOrError;
  }

  try {
    return serverOrError.handleWeb(req);
  } catch (error) {
    console.error("PATCH request failed:", {
      url: req.url,
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    });
    return new Response(
      JSON.stringify({
        error: {
          code: "SERVER_ERROR",
          message: error instanceof Error ? error.message : String(error),
        },
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
};

export const DELETE = (req: Request) => {
  const serverOrError = getTusServerOrError();
  if (serverOrError instanceof Response) {
    return serverOrError;
  }

  try {
    return serverOrError.handleWeb(req);
  } catch (error) {
    console.error("DELETE request failed:", {
      url: req.url,
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    });
    return new Response(
      JSON.stringify({
        error: {
          code: "SERVER_ERROR",
          message: error instanceof Error ? error.message : String(error),
        },
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
};

export const OPTIONS = (req: Request) => {
  const serverOrError = getTusServerOrError();
  if (serverOrError instanceof Response) {
    return serverOrError;
  }

  try {
    return serverOrError.handleWeb(req);
  } catch (error) {
    console.error("OPTIONS request failed:", {
      url: req.url,
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    });
    return new Response(
      JSON.stringify({
        error: {
          code: "SERVER_ERROR",
          message: error instanceof Error ? error.message : String(error),
        },
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
};
