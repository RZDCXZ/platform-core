import { NextResponse } from "next/server";

import { getObject } from "src/lib/s3";

async function handleDownload(filePath: string, fileName?: string) {
  if (!filePath) {
    return NextResponse.json({ error: "无效的文件地址" }, { status: 400 });
  }

  const sourceFileData = await getObject(filePath);
  if (!sourceFileData) {
    return NextResponse.json({ error: "文件不存在" }, { status: 404 });
  }

  // 构建 Content-Disposition header，处理中文文件名
  let contentDisposition = "attachment";
  if (fileName) {
    // 从原文件路径提取扩展名
    const pathParts = filePath.split(".");
    const originalExtension = pathParts.length > 1 ? pathParts.pop()?.toLowerCase() || "" : "";

    // 检查提供的文件名是否已有扩展名
    const lastDotIndex = fileName.lastIndexOf(".");
    let finalFileName = fileName;

    if (originalExtension) {
      // 源文件有扩展名
      if (lastDotIndex === -1) {
        // 1. 用户文件名没有后缀，添加源文件的扩展名
        finalFileName = `${fileName}.${originalExtension}`;
      } else {
        // 用户文件名有扩展名
        const providedExtension = fileName.substring(lastDotIndex + 1)
                                          .toLowerCase();
        if (providedExtension === originalExtension) {
          // 2. 用户文件名后缀与源文件一致，不添加
          finalFileName = fileName;
        } else {
          // 3. 用户文件名后缀与源文件不一致，直接拼接源文件的后缀
          finalFileName = `${fileName}.${originalExtension}`;
        }
      }
    } else {
      // 4. 源文件没有后缀，直接使用用户的文件名
      finalFileName = fileName;
    }

    // 生成 ASCII 安全的文件名作为 fallback
    const asciiFileName = finalFileName.replace(/[^\x20-\x7E]/g, "_");
    // 对文件名进行 URL 编码
    const encodedFileName = encodeURIComponent(finalFileName);
    // 使用 RFC 5987 格式，支持非 ASCII 字符
    contentDisposition = `attachment; filename="${asciiFileName}"; filename*=UTF-8''${encodedFileName}`;
  }

  const response = new Response(sourceFileData, {
    headers: {
      "Content-Disposition": contentDisposition,
      "Content-Type": "application/octet-stream",
    },
  });
  return response;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const filePath = url.searchParams.get("filePath");
  const fileName = url.searchParams.get("fileName");

  if (!filePath) {
    return NextResponse.json({ error: "无效的文件地址" }, { status: 400 });
  }

  return handleDownload(filePath, fileName || undefined);
}
