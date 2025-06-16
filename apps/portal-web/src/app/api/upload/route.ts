import crypto from "crypto";

import { lodash } from "@repo/ts-utils/lodash";
import { NextResponse } from "next/server";

import { getFileNameUUID, getFileSuffix, mutiload } from "@/lib/s3";

import type { NextRequest } from "next/server";

export const POST = async (req: NextRequest) => {
  const formData = await req.formData();
  const body = Object.fromEntries(formData);

  const rawFile = body.file;
  const dir = (body.dir as string) || "";
  const hashFile = Boolean(body.hashFile || true);
  const shouldDownload = body.download === "true";

  try {
    let fileData: Blob | null = null;
    let name = "";

    if (rawFile instanceof File) {
      // 传统上传
      fileData = rawFile;
      name = rawFile.name;
    } else if (typeof rawFile === "string" && rawFile.startsWith("http")) {
      if (!shouldDownload) {
        // 不下载，只返回链接信息
        return NextResponse.json({
          success: true,
          data: {
            name: rawFile.split("/").pop() || getFileNameUUID(),
            key: rawFile,
            url: rawFile,
          },
        });
      }

      // 远程拉取资源
      const response = await fetch(rawFile);
      if (!response.ok) throw new Error("URL_FETCH_FAILED");

      const arrayBuffer = await response.arrayBuffer();
      const contentType =
        response.headers.get("content-type") || "application/octet-stream";

      fileData = new Blob([arrayBuffer], { type: contentType });
      name = rawFile.split("/").pop() || getFileNameUUID();
    }

    if (!fileData) {
      return NextResponse.json(
        {
          success: false,
          error: "NO_VALID_FILE_OR_URL",
        },
        { status: 400 },
      );
    }

    const fileName = getFileNameUUID() + getFileSuffix(name);
    const objName = dir ? `${lodash.trim(dir, "/")}/${fileName}` : fileName;
    let md5Metadata: string | undefined;
    if (hashFile) {
      const arrayBuffer = await (rawFile as File).arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      md5Metadata = crypto.createHash("md5").update(buffer).digest("hex");
    }

    const res = await mutiload({
      objName,
      file: fileData,
      md5Metadata,
    });

    if (res.errCode === 1) {
      return NextResponse.json({
        success: false,
        data: null,
        error: {
          code: "UPLOAD_FAILED",
          message: "upload failed",
        },
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        name,
        key: objName,
        url: res.url || "",
        hash: md5Metadata || "",
      },
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      {
        success: false,
        data: null,
        error: {
          code: "UPLOAD_FAILED",
          message: "upload failed",
        },
      },
      { status: 500 },
    );
  }
};
