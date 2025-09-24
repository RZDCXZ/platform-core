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
    // 生成 ASCII 安全的文件名作为 fallback
    const asciiFileName = fileName.replace(/[^\x20-\x7E]/g, "_");
    // 对文件名进行 URL 编码
    const encodedFileName = encodeURIComponent(fileName);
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
