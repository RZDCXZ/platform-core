import { NextResponse } from "next/server";

import { getObject } from "src/lib/s3";

export async function POST(request: Request) {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- ignore
  const { fileName, filePath } = await request.json();
  if (!filePath) {
    return NextResponse.json({ error: "无效的文件地址" }, { status: 400 });
  }

  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument -- ignore
  const sourceFileData = await getObject(filePath);
  if (!sourceFileData) {
    return NextResponse.json({ error: "文件不存在" }, { status: 404 });
  }
  const response = new Response(sourceFileData, {
    headers: {
      "Content-Disposition": `attachment;${fileName ? `filename=${fileName}` : ""}`,
      "Content-Type": "application/octet-stream",
    },
  });
  return response;
}
